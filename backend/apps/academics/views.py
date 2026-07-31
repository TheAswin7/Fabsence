from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import transaction
from django.db.models import Q
from common.permissions import IsAdmin, IsFacultyOrAdmin, IsOwnerOrAdmin
from common.utils import success_response
from common.mixins import TenantScopedViewSet
from apps.billing.permissions import UnderStudentLimit
from apps.accounts.models import User
from .models import Department, Course, Student, Faculty, Subject, FacultySubject
from .serializers import (
    DepartmentSerializer, CourseSerializer, StudentSerializer,
    FacultySerializer, SubjectSerializer, FacultySubjectSerializer
)


def _create_org_user(organization, name, email, password, role):
    if User.objects.filter(email__iexact=email).exists():
        return None
    return User.objects.create_user(
        email=email, password=password, name=name, role=role, organization=organization,
    )


def _update_linked_user(user, data):
    name = data.get('name')
    email = data.get('email')
    if name:
        user.name = name
    if email and email.lower() != user.email.lower():
        if User.objects.filter(email__iexact=email).exclude(id=user.id).exists():
            return "A user with this email already exists."
        user.email = email
    user.save()
    return None

class DepartmentViewSet(TenantScopedViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]  # Any authenticated user can view
        return [IsAdmin()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.courses.exists() or instance.student_set.exists() or instance.faculty_set.exists():
            return success_response(message="Cannot delete department with linked entities.", status=400)
        return super().destroy(request, *args, **kwargs)

class CourseViewSet(TenantScopedViewSet):
    queryset = Course.objects.select_related('department')
    serializer_class = CourseSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAdmin()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.student_set.filter(is_active=True).exists():
            return success_response(message="Cannot delete course with active students.", status=400)
        return super().destroy(request, *args, **kwargs)

class SubjectViewSet(TenantScopedViewSet):
    queryset = Subject.objects.select_related('department', 'course__department')
    serializer_class = SubjectSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAdmin()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.attendancesession_set.exists():
            return success_response(message="Cannot delete subject with recorded attendance sessions.", status=400)
        return super().destroy(request, *args, **kwargs)

class StudentViewSet(TenantScopedViewSet):
    # course__department: CourseSerializer (nested as course_details) also
    # nests department_details off the *course's* department — a separate
    # FK path from the student's own department above, and one that was
    # missing here, so it fired a fresh query per row.
    queryset = Student.objects.select_related('user', 'department', 'course__department', 'face_profile').order_by('roll_number')
    serializer_class = StudentSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [IsAdmin(), UnderStudentLimit()]
        elif self.action in ['update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        elif self.action == 'retrieve':
            return [IsOwnerOrAdmin()]
        return [IsFacultyOrAdmin()]

    def get_queryset(self):
        queryset = super().get_queryset()
        department = self.request.query_params.get('department')
        course = self.request.query_params.get('course')
        semester = self.request.query_params.get('semester')
        section = self.request.query_params.get('section')
        search = self.request.query_params.get('search')
        
        if department: queryset = queryset.filter(department_id=department)
        if course: queryset = queryset.filter(course_id=course)
        if semester: queryset = queryset.filter(semester=semester)
        if section: queryset = queryset.filter(section=section)
        if search:
            queryset = queryset.filter(Q(user__name__icontains=search) | Q(roll_number__icontains=search))

        return queryset

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        data = request.data
        org = request.user.organization
        required = ['name', 'email', 'password', 'roll_number', 'department', 'course', 'semester', 'section', 'admission_year']
        missing = [f for f in required if not data.get(f)]
        if missing:
            return success_response(message=f"Missing required fields: {', '.join(missing)}", status=400)

        try:
            department = Department.objects.get(id=data['department'], organization=org)
        except Department.DoesNotExist:
            return success_response(message="Department not found.", status=404)

        try:
            course = Course.objects.get(id=data['course'], organization=org)
        except Course.DoesNotExist:
            return success_response(message="Course not found.", status=404)

        user = _create_org_user(org, data['name'], data['email'], data['password'], User.Role.STUDENT)
        if user is None:
            return success_response(message="A user with this email already exists.", status=400)

        student = Student.objects.create(
            organization=org, user=user, department=department, course=course,
            roll_number=data['roll_number'], semester=data['semester'], section=data['section'],
            phone=data.get('phone', ''), admission_year=data['admission_year'],
        )
        return success_response(
            data=self.get_serializer(student).data, message="Student added successfully.", status=201
        )

    @transaction.atomic
    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        error = _update_linked_user(instance.user, request.data)
        if error:
            return success_response(message=error, status=400)

        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message="Student updated successfully.")

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return success_response(message="Student deactivated successfully.")

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def unblock(self, request, pk=None):
        student = self.get_object()
        student.is_blocked = False
        student.blocked_at = None
        student.save(update_fields=['is_blocked', 'blocked_at'])
        student.user.is_active = True
        student.user.save(update_fields=['is_active'])
        return success_response(data=self.get_serializer(student).data, message="Student access restored.")

class FacultyViewSet(TenantScopedViewSet):
    # ...subject__course__department: CourseSerializer (nested under
    # FacultySubjectSerializer.subject_details.course_details) also nests
    # department_details, one hop further than the prefetch previously went.
    queryset = Faculty.objects.select_related('user', 'department').prefetch_related(
        'assigned_subjects__subject__course__department'
    )
    serializer_class = FacultySerializer

    def get_permissions(self):
        if self.action == 'retrieve':
            return [IsOwnerOrAdmin()]
        return [IsAdmin()]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        data = request.data
        org = request.user.organization
        required = ['name', 'email', 'password', 'employee_code', 'department']
        missing = [f for f in required if not data.get(f)]
        if missing:
            return success_response(message=f"Missing required fields: {', '.join(missing)}", status=400)

        try:
            department = Department.objects.get(id=data['department'], organization=org)
        except Department.DoesNotExist:
            return success_response(message="Department not found.", status=404)

        user = _create_org_user(org, data['name'], data['email'], data['password'], User.Role.FACULTY)
        if user is None:
            return success_response(message="A user with this email already exists.", status=400)

        faculty = Faculty.objects.create(
            organization=org, user=user, department=department,
            employee_code=data['employee_code'], designation=data.get('designation', ''),
            phone=data.get('phone', ''),
        )
        return success_response(
            data=self.get_serializer(faculty).data, message="Faculty added successfully.", status=201
        )

    @transaction.atomic
    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        error = _update_linked_user(instance.user, request.data)
        if error:
            return success_response(message=error, status=400)

        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(data=serializer.data, message="Faculty updated successfully.")

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.attendancesession_set.exists():
            return success_response(message="Cannot delete faculty with recorded attendance sessions.", status=400)
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def subjects(self, request, pk=None):
        faculty = self.get_object()
        subject_id = request.data.get('subject_id')
        academic_year = request.data.get('academic_year')

        if not subject_id or not academic_year:
            return success_response(message="subject_id and academic_year required", status=400)

        try:
            subject = Subject.objects.get(id=subject_id, organization=request.user.organization)
            fs, created = FacultySubject.objects.get_or_create(
                faculty=faculty, subject=subject, academic_year=academic_year,
                defaults={'organization': request.user.organization},
            )
            if not created:
                return success_response(message="Subject already assigned for this year.", status=409)
            return success_response(data=FacultySubjectSerializer(fs).data, message="Subject assigned.")
        except Subject.DoesNotExist:
            return success_response(message="Subject not found.", status=404)


class FacultySubjectViewSet(TenantScopedViewSet):
    """Read/unassign only — assignment itself goes through
    FacultyViewSet.subjects() above, which validates subject_id +
    academic_year together rather than accepting a bare create. Unassigning
    doesn't touch any AttendanceSession — those reference subject/faculty
    directly, not this join row, so past records stay intact either way."""
    queryset = FacultySubject.objects.select_related('faculty__user', 'subject')
    serializer_class = FacultySubjectSerializer
    http_method_names = ['get', 'delete']

    def get_permissions(self):
        return [IsAdmin()]
