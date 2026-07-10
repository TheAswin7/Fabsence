from django.core import mail
from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.academics.models import Department, Course, Student, Faculty
from apps.messaging.models import Message, MessageFlag
from common.test_utils import create_org, create_user


class MessagingTestBase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.admin_user = create_user(self.org, 'admin@example.com', role=User.Role.ADMIN)
        self.dept = Department.objects.create(organization=self.org, name='CS', code='CS')
        self.course = Course.objects.create(
            organization=self.org, department=self.dept, name='B.Tech', code='BT',
            duration_years=4, total_semesters=8,
        )
        self.faculty_user = create_user(self.org, 'faculty@example.com', role=User.Role.FACULTY)
        self.faculty = Faculty.objects.create(
            organization=self.org, user=self.faculty_user, department=self.dept, employee_code='F-01',
        )
        self.student_user = create_user(self.org, 'student@example.com', role=User.Role.STUDENT)
        self.student = Student.objects.create(
            organization=self.org, user=self.student_user, department=self.dept, course=self.course,
            roll_number='CS-01', semester=1, section='A', admission_year=2024,
        )


class RecipientListTests(MessagingTestBase):
    def test_recipient_list_includes_admin_and_faculty_not_students(self):
        self.client.force_authenticate(user=self.student_user)
        response = self.client.get('/api/v1/messages/recipients/')
        self.assertEqual(response.status_code, 200)
        roles = {r['role'] for r in response.data['data']}
        self.assertEqual(roles, {'ADMIN', 'FACULTY'})


class SendMessageTests(MessagingTestBase):
    def test_student_messaging_faculty_sends_email(self):
        self.client.force_authenticate(user=self.student_user)
        response = self.client.post('/api/v1/messages/', {
            'recipient': str(self.faculty_user.id), 'body': 'Can I get an attendance correction?',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(self.faculty_user.email, mail.outbox[0].to)
        self.assertIn(self.student_user.name, mail.outbox[0].subject)

    def test_staff_reply_does_not_send_email(self):
        msg = Message.objects.create(
            organization=self.org, sender=self.student_user, recipient=self.faculty_user, body='Hi',
        )
        self.client.force_authenticate(user=self.faculty_user)
        response = self.client.post('/api/v1/messages/', {
            'recipient': str(self.student_user.id), 'body': 'Sure, come by office hours.',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(mail.outbox), 0)

    def test_conversation_list_shows_both_directions(self):
        Message.objects.create(organization=self.org, sender=self.student_user, recipient=self.faculty_user, body='Q1')
        Message.objects.create(organization=self.org, sender=self.faculty_user, recipient=self.student_user, body='A1')
        self.client.force_authenticate(user=self.student_user)
        response = self.client.get('/api/v1/messages/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['data']['results']), 2)

    def test_cannot_see_other_peoples_messages(self):
        other_student_user = create_user(self.org, 'other@example.com', role=User.Role.STUDENT)
        Message.objects.create(organization=self.org, sender=other_student_user, recipient=self.faculty_user, body='private')
        self.client.force_authenticate(user=self.student_user)
        response = self.client.get('/api/v1/messages/')
        self.assertEqual(len(response.data['data']['results']), 0)


class FlagAndBlockTests(MessagingTestBase):
    def _send_message(self):
        self.client.force_authenticate(user=self.student_user)
        response = self.client.post('/api/v1/messages/', {
            'recipient': str(self.faculty_user.id), 'body': 'inappropriate content',
        }, format='json')
        return response.data['id']

    def test_recipient_can_flag_a_students_message(self):
        message_id = self._send_message()
        self.client.force_authenticate(user=self.faculty_user)
        response = self.client.post(f'/api/v1/messages/{message_id}/flag/', {'reason': 'rude'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['flagCount'], 1)
        self.assertFalse(response.data['data']['blocked'])

    def test_non_participant_cannot_flag(self):
        # admin_user is neither sender nor recipient of this message, so
        # get_queryset()'s Q(sender=user)|Q(recipient=user) scoping excludes
        # it before flag()'s own recipient check ever runs — a clean 404
        # rather than a 403 that would confirm the message exists at all.
        message_id = self._send_message()
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post(f'/api/v1/messages/{message_id}/flag/', {}, format='json')
        self.assertEqual(response.status_code, 404)

    def test_cannot_flag_a_staff_reply(self):
        msg = Message.objects.create(
            organization=self.org, sender=self.faculty_user, recipient=self.student_user, body='reply',
        )
        self.client.force_authenticate(user=self.student_user)
        response = self.client.post(f'/api/v1/messages/{msg.id}/flag/', {}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_cannot_double_flag_same_message(self):
        message_id = self._send_message()
        self.client.force_authenticate(user=self.faculty_user)
        self.client.post(f'/api/v1/messages/{message_id}/flag/', {}, format='json')
        response = self.client.post(f'/api/v1/messages/{message_id}/flag/', {}, format='json')
        self.assertEqual(response.status_code, 409)

    def test_third_flag_blocks_student_and_kills_their_session(self):
        # A student messaging three different staff members, each of whom
        # flags the message *sent to them* — matches "3 flags from faculty
        # or admin" (flag() only lets the actual recipient flag a message,
        # so this can't be three different people flagging one message).
        other_faculty_user = create_user(self.org, 'faculty2@example.com', role=User.Role.FACULTY)
        Faculty.objects.create(
            organization=self.org, user=other_faculty_user, department=self.dept, employee_code='F-02',
        )
        recipients = [self.faculty_user, other_faculty_user, self.admin_user]
        messages = [
            Message.objects.create(organization=self.org, sender=self.student_user, recipient=recipient, body=f'msg{i}')
            for i, recipient in enumerate(recipients)
        ]

        for msg, recipient in zip(messages, recipients):
            self.client.force_authenticate(user=recipient)
            response = self.client.post(f'/api/v1/messages/{msg.id}/flag/', {}, format='json')
            self.assertEqual(response.status_code, 200)

        self.assertTrue(response.data['data']['blocked'])
        self.student.refresh_from_db()
        self.student_user.refresh_from_db()
        self.assertTrue(self.student.is_blocked)
        self.assertIsNotNone(self.student.blocked_at)
        self.assertFalse(self.student_user.is_active)

        # The blocked student's still-valid JWT must stop working immediately.
        self.client.force_authenticate(user=self.student_user)
        response = self.client.get('/api/v1/messages/')
        self.assertEqual(response.status_code, 403)

        # And they can no longer log in.
        self.client.force_authenticate(user=None)
        login = self.client.post('/api/v1/auth/login/', {
            'email': 'student@example.com', 'password': 'Password123',
        }, format='json')
        self.assertEqual(login.status_code, 401)

    def test_admin_can_unblock_student(self):
        self.student.is_blocked = True
        self.student.save(update_fields=['is_blocked'])
        self.student_user.is_active = False
        self.student_user.save(update_fields=['is_active'])

        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post(f'/api/v1/students/{self.student.id}/unblock/')
        self.assertEqual(response.status_code, 200)

        self.student.refresh_from_db()
        self.student_user.refresh_from_db()
        self.assertFalse(self.student.is_blocked)
        self.assertTrue(self.student_user.is_active)
