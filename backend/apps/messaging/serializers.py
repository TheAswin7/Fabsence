from rest_framework import serializers
from .models import Message, MessageFlag


class MessageUserSerializer(serializers.Serializer):
    """Lightweight sender/recipient snapshot — avoids pulling in the full
    UserSerializer (org branding, profile ids, etc.) for a chat bubble."""
    id = serializers.UUIDField()
    name = serializers.CharField()
    role = serializers.CharField()


class MessageSerializer(serializers.ModelSerializer):
    sender_details = MessageUserSerializer(source='sender', read_only=True)
    recipient_details = MessageUserSerializer(source='recipient', read_only=True)
    flag_count = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            'id', 'organization', 'sender', 'recipient', 'body', 'is_read', 'created_at',
            'sender_details', 'recipient_details', 'flag_count',
        ]
        read_only_fields = ('organization', 'sender', 'is_read')

    def get_flag_count(self, obj):
        # Only meaningful (and only ever looked at) for student-sent
        # messages — avoids an extra query for the common staff-reply case.
        if obj.sender.role != 'STUDENT':
            return 0
        return MessageFlag.objects.filter(message__sender=obj.sender).count()


class MessageFlagSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageFlag
        fields = ['id', 'organization', 'message', 'flagged_by', 'reason', 'created_at']
        read_only_fields = ('organization', 'flagged_by')
