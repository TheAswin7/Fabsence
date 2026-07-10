from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.academics.models import Department, Course, Subject, Student, Faculty
from apps.attendance.models import AttendanceSession, AttendanceRecord
from common.test_utils import create_org, create_user


class ReportTenantScopingTests(TestCase):
    """
    Regression coverage for a real leak: BaseReportView.get_attendance_data
    and MonthlyReportView both queried AttendanceRecord/AttendanceSession
    with no organization filter at all, so any faculty/admin could see
    another org's attendance data in a report.
    """

    def setUp(self):
        self.client = APIClient()
        self.org_a = create_org('Org A', 'org-a')
        self.org_b = create_org('Org B', 'org-b')
        self.admin_a = create_user(self.org_a, 'admin-a@example.com')
        self.session_b, self.student_b = self._seed_attendance(self.org_b, 'b')

    def _seed_attendance(self, org, suffix):
        dept = Department.objects.create(organization=org, name=f'Dept {suffix}', code=f'D{suffix}')
        course = Course.objects.create(
            organization=org, department=dept, name=f'Course {suffix}', code=f'C{suffix}',
            duration_years=4, total_semesters=8,
        )
        subject = Subject.objects.create(
            organization=org, department=dept, course=course, name=f'Subject {suffix}',
            code=f'S{suffix}', semester=1,
        )
        faculty_user = create_user(org, f'faculty-{suffix}@example.com', role=User.Role.FACULTY)
        faculty = Faculty.objects.create(
            organization=org, user=faculty_user, department=dept, employee_code=f'F-{suffix}',
        )
        student_user = create_user(org, f'student-{suffix}@example.com', role=User.Role.STUDENT)
        student = Student.objects.create(
            organization=org, user=student_user, department=dept, course=course,
            roll_number=f'R-{suffix}', semester=1, section='A', admission_year=2024,
        )
        session = AttendanceSession.objects.create(
            organization=org, subject=subject, faculty=faculty, course=course,
            semester=1, section='A', session_date='2026-01-15', session_number=1,
        )
        AttendanceRecord.objects.create(
            organization=org, attendance_session=session, student=student, status='PRESENT',
        )
        return session, student

    def test_attendance_report_never_shows_other_org_data(self):
        self.client.force_authenticate(user=self.admin_a)
        response = self.client.get('/api/v1/reports/attendance')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data'], [])  # org_a has zero attendance of its own

    def test_monthly_report_never_shows_other_org_data(self):
        self.client.force_authenticate(user=self.admin_a)
        response = self.client.get('/api/v1/reports/monthly', {'month': 1, 'year': 2026})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data'], [])


class TrendEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')

        dept = Department.objects.create(organization=self.org, name='Dept', code='D1')
        course = Course.objects.create(
            organization=self.org, department=dept, name='Course', code='C1',
            duration_years=4, total_semesters=8,
        )
        subject = Subject.objects.create(
            organization=self.org, department=dept, course=course, name='Subject', code='S1', semester=1,
        )
        faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        faculty = Faculty.objects.create(organization=self.org, user=faculty_user, department=dept, employee_code='F1')
        student_user = create_user(self.org, 'student@example.com', role=User.Role.STUDENT)
        student = Student.objects.create(
            organization=self.org, user=student_user, department=dept, course=course,
            roll_number='R1', semester=1, section='A', admission_year=2024,
        )
        session = AttendanceSession.objects.create(
            organization=self.org, subject=subject, faculty=faculty, course=course,
            semester=1, section='A', session_date=timezone.localdate(), session_number=1,
        )
        AttendanceRecord.objects.create(
            organization=self.org, attendance_session=session, student=student, status='PRESENT',
        )

    def test_trend_data_includes_current_month(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/v1/reports/trend')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['data']['labels']), 6)
        self.assertEqual(response.data['data']['series'][-1], 100.0)

    def test_trend_chart_returns_png(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/v1/reports/trend-chart.png')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'image/png')

    def test_pdf_export_embeds_chart_when_there_is_data(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/v1/reports/export/pdf')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'application/pdf')
        self.assertTrue(response.content.startswith(b'%PDF'))

    def test_excel_export_still_works_alongside_pdf_changes(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/v1/reports/export/excel')
        self.assertEqual(response.status_code, 200)


class PDFExportEmptyDataTests(TestCase):
    """PDFExportView.get() must not crash when a report has no attendance at
    all — get_trend_data returns an all-zero series and the chart embed is
    skipped rather than rendering an empty/misleading plot."""

    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')

    def test_pdf_export_with_zero_data(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/v1/reports/export/pdf')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.content.startswith(b'%PDF'))
