from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.academics.models import Department, Course, Student, Faculty, Subject, FacultySubject
from apps.attendance.models import AttendanceSession
from apps.billing.models import Plan, Subscription
from common.test_utils import create_org, create_user


class StudentCreationTests(TestCase):
    """
    Regression coverage for a real bug: StudentSerializer requires an
    existing `user` id, but there was no endpoint to create one, so the
    Add Student form could never have worked. StudentViewSet.create() now
    creates the User and the Student profile atomically.
    """

    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.client.force_authenticate(user=self.admin)

    def test_create_student_creates_user_and_profile_atomically(self):
        response = self.client.post('/api/v1/students/', {
            'name': 'New Student', 'email': 'newstudent@example.com', 'password': 'Password123',
            'roll_number': 'CS-01', 'department': str(self.dept.id), 'course': str(self.course.id),
            'semester': 1, 'section': 'A', 'admission_year': 2024,
        }, format='json')
        self.assertEqual(response.status_code, 201)
        student = Student.objects.get(roll_number='CS-01')
        self.assertEqual(student.user.email, 'newstudent@example.com')
        self.assertEqual(student.user.role, User.Role.STUDENT)
        self.assertEqual(student.organization, self.org)

    def test_create_student_rejects_duplicate_email(self):
        create_user(self.org, 'dup@example.com', role=User.Role.STUDENT)
        response = self.client.post('/api/v1/students/', {
            'name': 'New Student', 'email': 'dup@example.com', 'password': 'Password123',
            'roll_number': 'CS-02', 'department': str(self.dept.id), 'course': str(self.course.id),
            'semester': 1, 'section': 'A', 'admission_year': 2024,
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_create_student_missing_fields_400s(self):
        response = self.client.post('/api/v1/students/', {'name': 'Incomplete'}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_non_admin_cannot_create_student(self):
        faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.client.force_authenticate(user=faculty_user)
        response = self.client.post('/api/v1/students/', {
            'name': 'X', 'email': 'x@example.com', 'password': 'Password123',
            'roll_number': 'CS-03', 'department': str(self.dept.id), 'course': str(self.course.id),
            'semester': 1, 'section': 'A', 'admission_year': 2024,
        }, format='json')
        self.assertEqual(response.status_code, 403)


class StudentLimitTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        plan = Plan.objects.create(name='Tiny', max_students=1, max_faculty=5, price_cents=0)
        Subscription.objects.create(organization=self.org, plan=plan, status='ACTIVE')
        self.client.force_authenticate(user=self.admin)

    def _create_student(self, roll_number, email):
        return self.client.post('/api/v1/students/', {
            'name': 'S', 'email': email, 'password': 'Password123',
            'roll_number': roll_number, 'department': str(self.dept.id), 'course': str(self.course.id),
            'semester': 1, 'section': 'A', 'admission_year': 2024,
        }, format='json')

    def test_rejects_student_past_plan_limit(self):
        first = self._create_student('CS-01', 's1@example.com')
        self.assertEqual(first.status_code, 201)
        second = self._create_student('CS-02', 's2@example.com')
        self.assertEqual(second.status_code, 403)


class FacultyCreationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.client.force_authenticate(user=self.admin)

    def test_create_faculty_creates_user_and_profile_atomically(self):
        response = self.client.post('/api/v1/faculty/', {
            'name': 'Dr. New', 'email': 'newfaculty@example.com', 'password': 'Password123',
            'employee_code': 'F-01', 'department': str(self.dept.id),
        }, format='json')
        self.assertEqual(response.status_code, 201)
        faculty = Faculty.objects.get(employee_code='F-01')
        self.assertEqual(faculty.user.role, User.Role.FACULTY)

    def test_assign_subject_rejects_other_org_subject(self):
        from apps.academics.models import Subject
        other_org = create_org('Other', 'other')
        other_dept = Department.objects.create(organization=other_org, name='D', code='D')
        other_course = Course.objects.create(
            organization=other_org, department=other_dept, name='C', code='C',
            duration_years=4, total_semesters=8,
        )
        other_subject = Subject.objects.create(
            organization=other_org, department=other_dept, course=other_course,
            name='Foreign Subject', code='FS', semester=1,
        )
        faculty_resp = self.client.post('/api/v1/faculty/', {
            'name': 'Dr. New', 'email': 'newfaculty2@example.com', 'password': 'Password123',
            'employee_code': 'F-02', 'department': str(self.dept.id),
        }, format='json')
        faculty_id = faculty_resp.data['data']['id']

        response = self.client.post(f'/api/v1/faculty/{faculty_id}/subjects/', {
            'subject_id': str(other_subject.id), 'academic_year': '2024-25',
        }, format='json')
        self.assertEqual(response.status_code, 404)


class DeleteGuardTests(TestCase):
    """
    Department/Course/Subject/Faculty are all RESTRICT-protected by other
    rows (Course/Student/Faculty -> Department; AttendanceSession -> Subject
    and Faculty). Deleting one that's still referenced must return a clean
    400 with an explanatory message, not a raw 500 from an uncaught
    IntegrityError/RestrictedError — which is what happened before
    SubjectViewSet/FacultyViewSet had a destroy() guard (Department/Course
    already did).
    """

    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.subject = Subject.objects.create(
            organization=self.org, department=self.dept, course=self.course,
            name='Data Structures', code='DS', semester=1,
        )
        faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.faculty = Faculty.objects.create(
            organization=self.org, user=faculty_user, department=self.dept, employee_code='F-01',
        )
        AttendanceSession.objects.create(
            organization=self.org, subject=self.subject, faculty=self.faculty, course=self.course,
            semester=1, section='A', session_date='2026-01-15', session_number=1,
        )
        self.client.force_authenticate(user=self.admin)

    def test_cannot_delete_department_with_linked_course(self):
        response = self.client.delete(f'/api/v1/departments/{self.dept.id}/')
        self.assertEqual(response.status_code, 400)
        self.assertTrue(Department.objects.filter(id=self.dept.id).exists())

    def test_cannot_delete_subject_with_attendance_sessions(self):
        response = self.client.delete(f'/api/v1/subjects/{self.subject.id}/')
        self.assertEqual(response.status_code, 400)
        self.assertTrue(Subject.objects.filter(id=self.subject.id).exists())

    def test_cannot_delete_faculty_with_attendance_sessions(self):
        response = self.client.delete(f'/api/v1/faculty/{self.faculty.id}/')
        self.assertEqual(response.status_code, 400)
        self.assertTrue(Faculty.objects.filter(id=self.faculty.id).exists())

    def test_can_delete_subject_once_unreferenced(self):
        AttendanceSession.objects.filter(subject=self.subject).delete()
        response = self.client.delete(f'/api/v1/subjects/{self.subject.id}/')
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Subject.objects.filter(id=self.subject.id).exists())


class FacultySubjectAssignmentTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin = create_user(self.org, 'admin@example.com')
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.subject = Subject.objects.create(
            organization=self.org, department=self.dept, course=self.course,
            name='Data Structures', code='DS', semester=1,
        )
        faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.faculty = Faculty.objects.create(
            organization=self.org, user=faculty_user, department=self.dept, employee_code='F-01',
        )
        self.client.force_authenticate(user=self.admin)

    def test_admin_can_assign_subject_to_faculty(self):
        response = self.client.post(f'/api/v1/faculty/{self.faculty.id}/subjects/', {
            'subject_id': str(self.subject.id), 'academic_year': '2025-26',
        }, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(FacultySubject.objects.filter(faculty=self.faculty, subject=self.subject).exists())

    def test_non_admin_cannot_assign_subject(self):
        self.client.force_authenticate(user=self.faculty.user)
        response = self.client.post(f'/api/v1/faculty/{self.faculty.id}/subjects/', {
            'subject_id': str(self.subject.id), 'academic_year': '2025-26',
        }, format='json')
        self.assertEqual(response.status_code, 403)

    def test_admin_can_unassign_subject(self):
        fs = FacultySubject.objects.create(
            organization=self.org, faculty=self.faculty, subject=self.subject, academic_year='2025-26',
        )
        response = self.client.delete(f'/api/v1/faculty-subjects/{fs.id}/')
        self.assertEqual(response.status_code, 204)
        self.assertFalse(FacultySubject.objects.filter(id=fs.id).exists())

    def test_faculty_only_sees_own_org_faculty_subjects_list(self):
        FacultySubject.objects.create(
            organization=self.org, faculty=self.faculty, subject=self.subject, academic_year='2025-26',
        )
        other_org = create_org('Other', 'other')
        other_admin = create_user(other_org, 'otheradmin@example.com')
        self.client.force_authenticate(user=other_admin)
        response = self.client.get('/api/v1/faculty-subjects/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['data']['results']), 0)
