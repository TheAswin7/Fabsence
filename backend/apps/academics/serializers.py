from rest_framework import serializers
from common.serializers import OrgScopedFKValidationMixin
from .models import Department, Course, Student, Faculty, Subject, FacultySubject
from apps.accounts.serializers import UserSummarySerializer

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'
        read_only_fields = ('organization',)

class CourseSerializer(OrgScopedFKValidationMixin, serializers.ModelSerializer):
    department_details = DepartmentSerializer(source='department', read_only=True)
    org_scoped_fk_fields = ('department',)

    class Meta:
        model = Course
        fields = '__all__'
        read_only_fields = ('organization',)

class SubjectSerializer(OrgScopedFKValidationMixin, serializers.ModelSerializer):
    course_details = CourseSerializer(source='course', read_only=True)
    org_scoped_fk_fields = ('department', 'course')

    class Meta:
        model = Subject
        fields = '__all__'
        read_only_fields = ('organization',)

class StudentSerializer(OrgScopedFKValidationMixin, serializers.ModelSerializer):
    user_details = UserSummarySerializer(source='user', read_only=True)
    department_details = DepartmentSerializer(source='department', read_only=True)
    course_details = CourseSerializer(source='course', read_only=True)
    has_face_profile = serializers.SerializerMethodField()
    org_scoped_fk_fields = ('department', 'course')

    class Meta:
        model = Student
        fields = '__all__'
        read_only_fields = ('organization', 'user')

    def get_has_face_profile(self, obj):
        return getattr(obj, 'face_profile', None) is not None

class FacultySubjectSerializer(serializers.ModelSerializer):
    subject_details = SubjectSerializer(source='subject', read_only=True)
    class Meta:
        model = FacultySubject
        fields = '__all__'
        read_only_fields = ('organization',)

class FacultySerializer(OrgScopedFKValidationMixin, serializers.ModelSerializer):
    user_details = UserSummarySerializer(source='user', read_only=True)
    department_details = DepartmentSerializer(source='department', read_only=True)
    assigned_subjects_details = FacultySubjectSerializer(source='assigned_subjects', many=True, read_only=True)
    org_scoped_fk_fields = ('department',)

    class Meta:
        model = Faculty
        fields = '__all__'
        read_only_fields = ('organization', 'user')


class StudentSummarySerializer(serializers.ModelSerializer):
    """For nesting inside AttendanceRecordSerializer — one of these per
    roster row, so no department_details/course_details (full
    StudentSerializer used to be nested here; the frontend only ever reads
    roll_number and user_details.name off it, see Attendance/index.jsx)."""
    user_details = UserSummarySerializer(source='user', read_only=True)

    class Meta:
        model = Student
        fields = ['id', 'roll_number', 'semester', 'section', 'user_details']


class FacultySummarySerializer(serializers.ModelSerializer):
    """For nesting inside AttendanceSessionSerializer — no
    assigned_subjects_details (that field alone was a 3-level-deep nested
    prefetch — subject->course->department — for data the frontend never
    reads off a session's faculty_details)."""
    user_details = UserSummarySerializer(source='user', read_only=True)

    class Meta:
        model = Faculty
        fields = ['id', 'employee_code', 'designation', 'user_details']
