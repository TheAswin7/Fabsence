from django.db.models import Q
from django.utils import timezone
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from common.mixins import TenantScopedViewSet
from common.utils import success_response
from apps.accounts.models import User
from .models import Message, MessageFlag, BLOCK_THRESHOLD
from .serializers import MessageSerializer
from .emails import send_message_notification_email


class RecipientListView(APIView):
    """The admins + faculty a student (or anyone) can start a conversation
    with. Deliberately not restricted to students only — there's no harm
    in staff seeing the same directory."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        org = request.user.organization
        staff = (
            User.objects.filter(
                organization=org, role__in=[User.Role.ADMIN, User.Role.FACULTY], is_active=True,
            )
            .select_related('faculty_profile__department')
            .order_by('role', 'name')
        )
        data = []
        for u in staff:
            faculty_profile = getattr(u, 'faculty_profile', None)
            department = faculty_profile.department.name if faculty_profile else None
            data.append({'id': u.id, 'name': u.name, 'role': u.role, 'department': department})
        return success_response(data=data)


class MessageViewSet(TenantScopedViewSet):
    """
    No thread/parent modeling — get_queryset() returns every message the
    caller sent or received (flat list); the frontend groups it into
    conversations by "other party" client-side. A reply is just a new
    Message with sender/recipient swapped.
    """
    queryset = Message.objects.select_related('sender', 'recipient', 'sender__student_profile__department')
    serializer_class = MessageSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(Q(sender=self.request.user) | Q(recipient=self.request.user))

    def perform_create(self, serializer):
        message = serializer.save(organization=self.request.user.organization, sender=self.request.user)
        # Only notify by email when a student is messaging staff — a
        # staff reply back to the student stays in-app only for now.
        if message.sender.role == User.Role.STUDENT:
            send_message_notification_email(message)

    @action(detail=True, methods=['put'])
    def read(self, request, pk=None):
        message = self.get_object()
        if message.recipient != request.user:
            return success_response(message="You can only mark your own messages as read.", status=403)
        message.is_read = True
        message.save(update_fields=['is_read'])
        return success_response(data=MessageSerializer(message).data)

    @action(detail=True, methods=['post'])
    def flag(self, request, pk=None):
        message = self.get_object()
        if message.recipient != request.user:
            return success_response(message="You can only flag messages sent to you.", status=403)
        if message.sender.role != User.Role.STUDENT:
            return success_response(message="Only a student's messages can be flagged.", status=400)

        student = getattr(message.sender, 'student_profile', None)
        if student is None:
            return success_response(message="Sender has no student profile.", status=400)

        _flag, created = MessageFlag.objects.get_or_create(
            message=message, flagged_by=request.user,
            defaults={'organization': request.user.organization, 'reason': request.data.get('reason', '')},
        )
        if not created:
            return success_response(message="You already flagged this message.", status=409)

        flag_count = MessageFlag.objects.filter(message__sender=message.sender).count()
        blocked = False
        if flag_count >= BLOCK_THRESHOLD and not student.is_blocked:
            student.is_blocked = True
            student.blocked_at = timezone.now()
            student.save(update_fields=['is_blocked', 'blocked_at'])
            student.user.is_active = False
            student.user.save(update_fields=['is_active'])
            blocked = True

        message_text = "Message flagged."
        if blocked:
            message_text += " This student has reached 3 flags and has been blocked."
        return success_response(data={'flagCount': flag_count, 'blocked': blocked}, message=message_text)
