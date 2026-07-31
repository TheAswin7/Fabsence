from django.contrib import admin
from .models import AttendanceSession, AttendanceRecord, StudentFaceProfile

class AttendanceRecordInline(admin.TabularInline):
    model = AttendanceRecord
    extra = 0

@admin.register(AttendanceSession)
class AttendanceSessionAdmin(admin.ModelAdmin):
    list_display = ('subject', 'session_date', 'session_number', 'faculty', 'created_at')
    list_filter = ('session_date', 'subject', 'faculty')
    inlines = [AttendanceRecordInline]

@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ('student', 'attendance_session', 'status', 'marked_at')
    list_filter = ('status', 'marked_at')


@admin.register(StudentFaceProfile)
class StudentFaceProfileAdmin(admin.ModelAdmin):
    list_display = ('student', 'organization', 'consented_at', 'updated_at')
    readonly_fields = ('descriptor', 'consented_at', 'created_at', 'updated_at')
