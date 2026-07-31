from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.academics.models import Department, Course, Subject, Student, Faculty, FacultySubject
from apps.attendance.models import AttendanceSession, AttendanceRecord, StudentFaceProfile
from common.test_utils import create_org, create_user


class AttendanceSessionCreationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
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
        FacultySubject.objects.create(
            organization=self.org, faculty=self.faculty, subject=self.subject, academic_year='2024-25',
        )
        student_user = create_user(self.org, 'student@example.com', role=User.Role.STUDENT)
        self.student = Student.objects.create(
            organization=self.org, user=student_user, department=self.dept, course=self.course,
            roll_number='CS-01', semester=1, section='A', admission_year=2024,
        )
        self.client.force_authenticate(user=faculty_user)

    def _payload(self, **overrides):
        payload = {
            'subjectId': str(self.subject.id), 'courseId': str(self.course.id),
            'semester': 1, 'section': 'A', 'sessionDate': '2026-01-15', 'sessionNumber': 1,
            'records': [{'studentId': str(self.student.id), 'status': 'PRESENT'}],
        }
        payload.update(overrides)
        return payload

    def test_faculty_id_is_resolved_server_side_not_from_client(self):
        # Faculty callers never send a facultyId — the backend resolves it
        # from request.user.faculty_profile. This is the fix for the old
        # frontend hack that tried to guess it client-side.
        response = self.client.post('/api/v1/attendance/sessions/', self._payload(), format='json')
        self.assertEqual(response.status_code, 201)
        session = AttendanceSession.objects.get(id=response.data['data']['id'])
        self.assertEqual(session.faculty, self.faculty)
        self.assertEqual(AttendanceRecord.objects.filter(attendance_session=session).count(), 1)

    def test_unassigned_faculty_is_rejected(self):
        FacultySubject.objects.all().delete()
        response = self.client.post('/api/v1/attendance/sessions/', self._payload(), format='json')
        self.assertEqual(response.status_code, 403)

    def test_duplicate_session_is_rejected(self):
        self.client.post('/api/v1/attendance/sessions/', self._payload(), format='json')
        response = self.client.post('/api/v1/attendance/sessions/', self._payload(), format='json')
        self.assertEqual(response.status_code, 409)

    def test_cannot_create_session_for_other_org_subject(self):
        other_org = create_org('Other', 'other')
        other_dept = Department.objects.create(organization=other_org, name='D', code='D')
        other_course = Course.objects.create(
            organization=other_org, department=other_dept, name='C', code='C',
            duration_years=4, total_semesters=8,
        )
        other_subject = Subject.objects.create(
            organization=other_org, department=other_dept, course=other_course,
            name='Foreign', code='FS', semester=1,
        )
        response = self.client.post(
            '/api/v1/attendance/sessions/',
            self._payload(subjectId=str(other_subject.id)),
            format='json',
        )
        self.assertEqual(response.status_code, 404)

    def test_inactive_student_is_skipped(self):
        self.student.is_active = False
        self.student.save()
        response = self.client.post('/api/v1/attendance/sessions/', self._payload(), format='json')
        self.assertEqual(response.status_code, 201)
        session = AttendanceSession.objects.get(id=response.data['data']['id'])
        self.assertEqual(AttendanceRecord.objects.filter(attendance_session=session).count(), 0)


class SessionListPrivacyTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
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
        self.student_user = create_user(self.org, 'me@example.com', role=User.Role.STUDENT)
        self.student = Student.objects.create(
            organization=self.org, user=self.student_user, department=self.dept, course=self.course,
            roll_number='CS-01', semester=1, section='A', admission_year=2024,
        )
        classmate_user = create_user(self.org, 'classmate@example.com', role=User.Role.STUDENT)
        self.classmate = Student.objects.create(
            organization=self.org, user=classmate_user, department=self.dept, course=self.course,
            roll_number='CS-02', semester=1, section='A', admission_year=2024,
        )
        # A second section's session — should never show up for this student.
        other_student_user = create_user(self.org, 'other-section@example.com', role=User.Role.STUDENT)
        Student.objects.create(
            organization=self.org, user=other_student_user, department=self.dept, course=self.course,
            roll_number='CS-99', semester=1, section='B', admission_year=2024,
        )
        self.session_a = AttendanceSession.objects.create(
            organization=self.org, subject=self.subject, faculty=self.faculty, course=self.course,
            semester=1, section='A', session_date='2026-01-15', session_number=1,
        )
        AttendanceRecord.objects.create(
            organization=self.org, attendance_session=self.session_a, student=self.student, status='PRESENT',
        )
        AttendanceRecord.objects.create(
            organization=self.org, attendance_session=self.session_a, student=self.classmate, status='ABSENT',
        )
        self.session_b = AttendanceSession.objects.create(
            organization=self.org, subject=self.subject, faculty=self.faculty, course=self.course,
            semester=1, section='B', session_date='2026-01-15', session_number=1,
        )
        self.client.force_authenticate(user=self.student_user)

    def test_student_only_sees_sessions_for_their_own_section(self):
        response = self.client.get('/api/v1/attendance/sessions/')
        self.assertEqual(response.status_code, 200)
        session_ids = {row['id'] for row in response.data['data']['results']}
        self.assertIn(str(self.session_a.id), session_ids)
        self.assertNotIn(str(self.session_b.id), session_ids)

    def test_student_only_sees_their_own_record_within_a_session(self):
        response = self.client.get('/api/v1/attendance/sessions/')
        session_row = next(r for r in response.data['data']['results'] if r['id'] == str(self.session_a.id))
        # PrimaryKeyRelatedField doesn't stringify a UUID pk the way a
        # model's own UUIDField does, so `rec['student']` here is a raw
        # uuid.UUID — normalize both sides to str for a stable comparison.
        student_ids_in_records = {str(rec['student']) for rec in session_row['records']}
        self.assertEqual(student_ids_in_records, {str(self.student.id)})

    def test_faculty_sees_every_students_record_in_their_session(self):
        self.client.force_authenticate(user=self.faculty.user)
        response = self.client.get('/api/v1/attendance/sessions/')
        session_row = next(r for r in response.data['data']['results'] if r['id'] == str(self.session_a.id))
        self.assertEqual(len(session_row['records']), 2)


class SessionExcelExportTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.subject = Subject.objects.create(
            organization=self.org, department=self.dept, course=self.course,
            name='Data Structures', code='DS', semester=1,
        )
        self.faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.faculty = Faculty.objects.create(
            organization=self.org, user=self.faculty_user, department=self.dept, employee_code='F-01',
        )
        other_faculty_user = create_user(self.org, 'other-faculty@example.com', role=User.Role.FACULTY)
        self.other_faculty = Faculty.objects.create(
            organization=self.org, user=other_faculty_user, department=self.dept, employee_code='F-02',
        )
        self.session = AttendanceSession.objects.create(
            organization=self.org, subject=self.subject, faculty=self.faculty, course=self.course,
            semester=1, section='A', session_date='2026-01-15', session_number=1,
        )

    def test_owning_faculty_can_export(self):
        self.client.force_authenticate(user=self.faculty_user)
        response = self.client.get(f'/api/v1/attendance/sessions/{self.session.id}/export/excel')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response['Content-Type'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        )

    def test_other_faculty_cannot_export(self):
        self.client.force_authenticate(user=self.other_faculty.user)
        response = self.client.get(f'/api/v1/attendance/sessions/{self.session.id}/export/excel')
        self.assertEqual(response.status_code, 403)


class StudentAttendanceSummaryTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        student_user = create_user(self.org, 'student@example.com', role=User.Role.STUDENT)
        self.student = Student.objects.create(
            organization=self.org, user=student_user, department=self.dept, course=self.course,
            roll_number='CS-01', semester=1, section='A', admission_year=2024,
        )
        self.client.force_authenticate(user=student_user)

    def test_student_cannot_view_another_students_summary(self):
        other_user = create_user(self.org, 'other@example.com', role=User.Role.STUDENT)
        other_student = Student.objects.create(
            organization=self.org, user=other_user, department=self.dept, course=self.course,
            roll_number='CS-02', semester=1, section='A', admission_year=2024,
        )
        response = self.client.get(f'/api/v1/attendance/student/{other_student.id}')
        self.assertEqual(response.status_code, 403)

    def test_student_can_view_own_summary(self):
        response = self.client.get(f'/api/v1/attendance/student/{self.student.id}')
        self.assertEqual(response.status_code, 200)


class FaceAttendanceTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.subject = Subject.objects.create(
            organization=self.org, department=self.dept, course=self.course,
            name='Data Structures', code='DS', semester=1,
        )
        self.admin = create_user(self.org, 'admin@example.com', role=User.Role.ADMIN)
        faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.faculty = Faculty.objects.create(
            organization=self.org, user=faculty_user, department=self.dept, employee_code='F-01',
        )
        FacultySubject.objects.create(
            organization=self.org, faculty=self.faculty, subject=self.subject, academic_year='2026-27',
        )
        student_user = create_user(self.org, 'student@example.com', role=User.Role.STUDENT)
        self.student = Student.objects.create(
            organization=self.org, user=student_user, department=self.dept, course=self.course,
            roll_number='CS-01', semester=1, section='A', admission_year=2026,
        )

    def test_admin_can_enroll_a_consented_template_and_faculty_gets_class_roster(self):
        self.client.force_authenticate(user=self.admin)
        descriptor = [0.01] * 128
        response = self.client.put(
            f'/api/v1/attendance/students/{self.student.id}/face-profile',
            {'descriptor': descriptor, 'consent': True},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(StudentFaceProfile.objects.filter(student=self.student).exists())

        self.client.force_authenticate(user=self.faculty.user)
        response = self.client.get('/api/v1/attendance/face-roster', {
            'subject': str(self.subject.id),
            'course': str(self.course.id),
            'semester': 1,
            'section': 'A',
        })
        self.assertEqual(response.status_code, 200)
        roster = response.data['data']
        self.assertEqual(len(roster), 1)
        self.assertEqual(roster[0]['studentId'], str(self.student.id))
        self.assertEqual(roster[0]['descriptor'], descriptor)

    def test_enrollment_requires_recorded_consent(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.put(
            f'/api/v1/attendance/students/{self.student.id}/face-profile',
            {'descriptor': [0.01] * 128, 'consent': False},
            format='json',
        )
        self.assertEqual(response.status_code, 400)

    def test_yolo_face_analysis_matching(self):
        # Enroll test student descriptor
        descriptor = [0.05] * 128
        StudentFaceProfile.objects.create(
            organization=self.org,
            student=self.student,
            descriptor=descriptor,
            consented_at=self.student.created_at,
            enrolled_by=self.admin,
        )

        self.client.force_authenticate(user=self.faculty.user)
        payload = {
            'subjectId': str(self.subject.id),
            'courseId': str(self.course.id),
            'semester': 1,
            'section': 'A',
            'detections': [
                {'bbox': [10, 10, 80, 80], 'confidence': 0.99, 'descriptor': [0.05] * 128}, # exact match
                {'bbox': [100, 100, 80, 80], 'confidence': 0.95, 'descriptor': [0.99] * 128}, # unmatched
            ],
        }
        response = self.client.post('/api/v1/attendance/analyze-face', payload, format='json')
        self.assertEqual(response.status_code, 200)
        res_data = response.data['data']
        self.assertEqual(res_data['totalFacesDetected'], 2)
        self.assertEqual(res_data['totalRecognized'], 1)
        self.assertIn(str(self.student.id), res_data['recognizedStudentIds'])
        self.assertTrue(res_data['detections'][0]['isMatched'])
        self.assertFalse(res_data['detections'][1]['isMatched'])

