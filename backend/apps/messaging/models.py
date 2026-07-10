import uuid
from django.db import models
from apps.accounts.models import User
from apps.organizations.models import Organization

# Flags against a single student before their account is auto-blocked
# (see views.FlagMessageView). Kept here rather than in settings so the
# threshold and the code that enforces it stay next to each other.
BLOCK_THRESHOLD = 3


class Message(models.Model):
    """
    A single message between a student and a staff member (admin/faculty).
    There's no explicit thread/parent field — a "conversation" is just
    every Message where the two users are sender/recipient in either
    direction, queried on demand (see views.ConversationView). A reply is
    just a new Message with sender/recipient swapped.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    body = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'messages'
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender} -> {self.recipient}: {self.body[:30]}"


class MessageFlag(models.Model):
    """A staff member reporting one of a student's messages as inappropriate."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='flags')
    flagged_by = models.ForeignKey(User, on_delete=models.CASCADE)
    reason = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'message_flags'
        unique_together = ('message', 'flagged_by')

    def __str__(self):
        return f"Flag on {self.message_id} by {self.flagged_by}"
