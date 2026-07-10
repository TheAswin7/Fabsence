from rest_framework import serializers
from .models import AttendanceSession, AttendanceRecord
from apps.academics.serializers import (
    SubjectSerializer, CourseSerializer, StudentSummarySerializer, FacultySummarySerializer,
)

class AttendanceRecordSerializer(serializers.ModelSerializer):
    student_details = StudentSummarySerializer(source='student', read_only=True)
    class Meta:
        model = AttendanceRecord
        fields = '__all__'
        read_only_fields = ('organization',)

class AttendanceSessionSerializer(serializers.ModelSerializer):
    records = serializers.SerializerMethodField()
    subject_details = SubjectSerializer(source='subject', read_only=True)
    course_details = CourseSerializer(source='course', read_only=True)
    faculty_details = FacultySummarySerializer(source='faculty', read_only=True)

    class Meta:
        model = AttendanceSession
        fields = '__all__'
        read_only_fields = ('organization',)

    def get_records(self, obj):
        # A student must only ever see their own record on a session, never
        # a classmate's present/absent status — everyone else (admin,
        # faculty) gets the full roster.
        request = self.context.get('request')
        records = obj.records.all()
        if request is not None and getattr(request.user, 'is_student', False):
            records = [r for r in records if r.student.user_id == request.user.id]
        return AttendanceRecordSerializer(records, many=True).data
