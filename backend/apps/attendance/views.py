from rest_framework import status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django.db.models import Count, Q
from django.http import HttpResponse
from common.permissions import IsAdmin, IsFacultyOrAdmin, IsOwnerOrAdmin
from common.utils import success_response
from common.mixins import TenantScopedViewSet
from apps.accounts.models import AuditLog
from apps.academics.models import FacultySubject, Subject, Course, Student, Faculty
from .models import AttendanceSession, AttendanceRecord
from .serializers import AttendanceSessionSerializer, AttendanceRecordSerializer
import json

class AttendanceSessionViewSet(TenantScopedViewSet):
    # subject_details/course_details both nest CourseSerializer->
    # DepartmentSerializer, so subject/course each need their own
    # ...__department hop, not just the direct FK. records__student__...
    # matches what StudentSummarySerializer actually reads (just the user).
    queryset = AttendanceSession.objects.select_related(
        'subject__course__department', 'course__department', 'faculty__user'
    ).prefetch_related('records__student__user')
    serializer_class = AttendanceSessionSerializer

    def get_permissions(self):
        if self.action in ['create']:
            return [IsFacultyOrAdmin()]
        elif self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]  # further scoped by get_queryset() below
        return [IsAdmin()]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Faculty can only see their own sessions
        if not self.request.user.is_admin and self.request.user.is_faculty:
            queryset = queryset.filter(faculty__user=self.request.user)

        # Students only see sessions for their own course/semester/section —
        # get_records() below further trims each session's nested records
        # down to just their own, but there's no reason to expose other
        # classes' sessions to them at all.
        if self.request.user.is_student:
            student = getattr(self.request.user, 'student_profile', None)
            if student is None:
                return queryset.none()
            queryset = queryset.filter(
                course=student.course, semester=student.semester, section=student.section
            )

        subject = self.request.query_params.get('subject')
        date = self.request.query_params.get('date')
        course = self.request.query_params.get('course')
        section = self.request.query_params.get('section')
        
        if subject: queryset = queryset.filter(subject_id=subject)
        if date: queryset = queryset.filter(session_date=date)
        if course: queryset = queryset.filter(course_id=course)
        if section: queryset = queryset.filter(section=section)
        
        return queryset

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        data = request.data
        org = request.user.organization
        subject_id = data.get('subjectId')
        course_id = data.get('courseId')
        semester = data.get('semester')
        section = data.get('section')
        session_date = data.get('sessionDate')
        session_number = data.get('sessionNumber')
        topic = data.get('topic')
        records_data = data.get('records', [])

        if not all([subject_id, course_id, semester, section, session_date, session_number]):
            return success_response(message="Missing required session fields", status=400)

        # Every foreign key coming from the client must be re-validated as
        # belonging to the caller's own organization — an id alone is not
        # proof of ownership.
        try:
            subject = Subject.objects.get(id=subject_id, organization=org)
        except Subject.DoesNotExist:
            return success_response(message="Subject not found.", status=404)

        try:
            course = Course.objects.get(id=course_id, organization=org)
        except Course.DoesNotExist:
            return success_response(message="Course not found.", status=404)

        # Ensure faculty is assigned to the subject
        if request.user.is_faculty:
            faculty = request.user.faculty_profile
            is_assigned = FacultySubject.objects.filter(faculty=faculty, subject=subject).exists()
            if not is_assigned:
                return success_response(message="You are not assigned to mark attendance for this subject", status=403)
        else:
            # Admin creating on behalf of a faculty member must specify facultyId
            faculty_id = data.get('facultyId')
            if not faculty_id: return success_response(message="facultyId is required for admin", status=400)
            try:
                faculty = Faculty.objects.get(id=faculty_id, organization=org)
            except Faculty.DoesNotExist:
                return success_response(message="Faculty not found.", status=404)

        # Check for duplicates
        if AttendanceSession.objects.filter(
            organization=org, subject=subject, session_date=session_date,
            session_number=session_number, semester=semester, section=section
        ).exists():
            return success_response(message="Attendance session already exists for this slot.", status=409)

        # Create Session
        session = AttendanceSession.objects.create(
            organization=org,
            subject=subject,
            faculty=faculty,
            course=course,
            semester=semester,
            section=section,
            session_date=session_date,
            session_number=session_number,
            topic=topic
        )

        # Create Records — students must also belong to this organization
        student_ids = [r.get('studentId') for r in records_data]
        active_students = {
            str(pk): student
            for pk, student in Student.objects.filter(
                id__in=student_ids, organization=org, is_active=True
            ).in_bulk().items()
        }

        record_instances = []
        for r in records_data:
            student = active_students.get(str(r.get('studentId')))
            if student is None: continue

            record_instances.append(AttendanceRecord(
                organization=org,
                attendance_session=session,
                student=student,
                status=r.get('status'),
                remarks=r.get('remarks', '')
            ))

        AttendanceRecord.objects.bulk_create(record_instances)

        serializer = self.get_serializer(session)
        return success_response(data=serializer.data, message="Attendance marked successfully", status=201)

class SessionExcelExportView(APIView):
    """Exports a single attendance session's roster (one row per student,
    with their status) — distinct from reports.ExcelExportView, which
    exports an aggregate percentage report across many sessions."""
    permission_classes = [IsFacultyOrAdmin]

    def get(self, request, pk):
        import openpyxl

        try:
            session = AttendanceSession.objects.select_related('subject', 'course').prefetch_related(
                'records__student__user'
            ).get(pk=pk, organization=request.user.organization)
        except AttendanceSession.DoesNotExist:
            return success_response(message="Session not found", status=404)

        if request.user.is_faculty and session.faculty.user != request.user:
            return success_response(message="Not authorized to export this session.", status=403)

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Attendance"
        ws.append([f"{session.subject.name} ({session.subject.code})"])
        ws.append([f"{session.session_date} · Session {session.session_number} · Sem {session.semester} ({session.section})"])
        ws.append([])
        ws.append(["Roll Number", "Name", "Status"])

        for record in sorted(session.records.all(), key=lambda r: r.student.roll_number):
            ws.append([record.student.roll_number, record.student.user.name, record.status])

        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        filename = f"attendance_{session.subject.code}_{session.session_date}.xlsx"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        wb.save(response)
        return response


class AttendanceRecordUpdateView(APIView):
    permission_classes = [IsFacultyOrAdmin]

    @transaction.atomic
    def put(self, request, pk):
        try:
            record = AttendanceRecord.objects.select_related('attendance_session__faculty__user').get(
                pk=pk, organization=request.user.organization
            )

            if request.user.is_faculty and record.attendance_session.faculty.user != request.user:
                return success_response(message="Not authorized to edit this record.", status=403)

            old_status = record.status
            new_status = request.data.get('status')
            remarks = request.data.get('remarks', record.remarks)
            
            if not new_status:
                return success_response(message="Status is required", status=400)

            record.status = new_status
            record.remarks = remarks
            record.save()
            
            # Write to audit log
            AuditLog.objects.create(
                user=request.user,
                action='UPDATE_ATTENDANCE_RECORD',
                entity_name='AttendanceRecord',
                entity_id=str(record.id),
                old_value=json.dumps({"status": old_status}),
                new_value=json.dumps({"status": new_status})
            )
            
            return success_response(data=AttendanceRecordSerializer(record).data, message="Record updated successfully.")
        except AttendanceRecord.DoesNotExist:
            return success_response(message="Record not found", status=404)

class StudentAttendanceSummaryView(APIView):
    # Admin, Faculty, or the student themselves
    
    def get(self, request, studentId):
        try:
            student = Student.objects.select_related('user').get(
                id=studentId, organization=request.user.organization
            )

            # Check permissions
            if request.user.is_student and request.user != student.user:
                return success_response(message="Cannot view other student's attendance", status=403)
                
            records = AttendanceRecord.objects.filter(student=student)
            
            summary = records.values('attendance_session__subject__name').annotate(
                total=Count('id'),
                present=Count('id', filter=Q(status='PRESENT')),
                absent=Count('id', filter=Q(status='ABSENT')),
                late=Count('id', filter=Q(status='LATE')),
                excused=Count('id', filter=Q(status='EXCUSED'))
            )
            
            return success_response(data=list(summary))
        except Student.DoesNotExist:
            return success_response(message="Student not found", status=404)
