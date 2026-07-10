from rest_framework.decorators import action
from common.utils import success_response
from common.mixins import TenantScopedViewSet
from .models import Notification
from .serializers import NotificationSerializer

class NotificationViewSet(TenantScopedViewSet):
    serializer_class = NotificationSerializer
    queryset = Notification.objects.all()

    def get_queryset(self):
        # Tenant-scoped by the parent, further narrowed to the caller's own notifications
        return super().get_queryset().filter(user=self.request.user).order_by('-created_at')

    @action(detail=True, methods=['put'])
    def read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return success_response(data=NotificationSerializer(notification).data, message="Notification marked as read")
