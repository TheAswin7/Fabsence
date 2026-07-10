from django.contrib import admin
from .models import Message, MessageFlag

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'recipient', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('sender__email', 'recipient__email', 'body')

@admin.register(MessageFlag)
class MessageFlagAdmin(admin.ModelAdmin):
    list_display = ('message', 'flagged_by', 'created_at')
