from django.core import mail
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APIClient
from apps.accounts.emails import _hash_code
from apps.accounts.models import User, PasswordResetOTP
from apps.organizations.models import Organization
from common.test_utils import create_org, create_user


class LoginTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.user = create_user(self.org, 'test@example.com', role=User.Role.STUDENT)

    def test_login_success(self):
        url = reverse('login')
        response = self.client.post(url, {'email': 'test@example.com', 'password': 'Password123'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['success'])
        self.assertIn('access', response.data['data'])
        # branding should be embedded so the dashboard doesn't need a second call
        self.assertEqual(response.data['data']['user']['organization_details']['name'], self.org.name)

    def test_login_wrong_password(self):
        url = reverse('login')
        response = self.client.post(url, {'email': 'test@example.com', 'password': 'WrongPassword'}, format='json')
        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.data['success'])
        self.assertEqual(response.data['data']['code'], 'WRONG_PASSWORD')

    def test_login_unknown_email(self):
        url = reverse('login')
        response = self.client.post(url, {'email': 'nobody@example.com', 'password': 'Whatever123'}, format='json')
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data['data']['code'], 'NO_ACCOUNT')

    def test_login_deactivated_user(self):
        self.user.is_active = False
        self.user.save()
        url = reverse('login')
        response = self.client.post(url, {'email': 'test@example.com', 'password': 'Password123'}, format='json')
        self.assertEqual(response.status_code, 401)


class SignupTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_signup_creates_org_and_admin_atomically(self):
        url = reverse('signup')
        response = self.client.post(url, {
            'organization_name': 'New College', 'name': 'New Admin',
            'email': 'newadmin@example.com', 'password': 'Password123',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email='newadmin@example.com')
        self.assertEqual(user.role, User.Role.ADMIN)
        self.assertTrue(Organization.objects.filter(name='New College').exists())
        self.assertTrue(user.organization.subscription.plan.name, 'Free')

    def test_signup_rejects_duplicate_email(self):
        org = create_org()
        create_user(org, 'taken@example.com')
        url = reverse('signup')
        response = self.client.post(url, {
            'organization_name': 'Another College', 'name': 'Someone',
            'email': 'taken@example.com', 'password': 'Password123',
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_signup_two_orgs_get_distinct_slugs(self):
        url = reverse('signup')
        self.client.post(url, {
            'organization_name': 'Dup Name', 'name': 'A', 'email': 'a@example.com', 'password': 'Password123',
        }, format='json')
        self.client.post(url, {
            'organization_name': 'Dup Name', 'name': 'B', 'email': 'b@example.com', 'password': 'Password123',
        }, format='json')
        slugs = set(Organization.objects.filter(name='Dup Name').values_list('slug', flat=True))
        self.assertEqual(len(slugs), 2)


class MeAndLogoutTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.user = create_user(self.org, 'test@example.com')

    def test_me_requires_auth(self):
        response = self.client.get(reverse('me'))
        self.assertEqual(response.status_code, 401)

    def test_me_returns_profile(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse('me'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['email'], 'test@example.com')

    def test_logout_without_refresh_token_is_clean_400(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse('logout'), {}, format='json')
        self.assertEqual(response.status_code, 400)


class ForgotPasswordResetTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.user = create_user(self.org, 'reset@example.com', password='OldPassword123')

    def test_forgot_password_sends_email_and_generic_message(self):
        response = self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn('reset@example.com', mail.outbox[0].to)
        self.assertEqual(PasswordResetOTP.objects.filter(user=self.user).count(), 1)

    def test_forgot_password_unknown_email_stays_generic_and_sends_nothing(self):
        known_response = self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        unknown_response = self.client.post(reverse('forgot_password'), {'email': 'nobody@example.com'}, format='json')

        self.assertEqual(known_response.status_code, 200)
        self.assertEqual(unknown_response.status_code, 200)
        self.assertEqual(known_response.data['message'], unknown_response.data['message'])
        self.assertEqual(len(mail.outbox), 1)  # only the known-email request actually sent anything

    def test_reset_password_with_valid_otp(self):
        self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        code = mail.outbox[0].body.split('code is ')[1].split('.')[0]

        response = self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': code, 'new_password': 'BrandNewPassword123',
        }, format='json')
        self.assertEqual(response.status_code, 200)

        login = self.client.post(reverse('login'), {
            'email': 'reset@example.com', 'password': 'BrandNewPassword123',
        }, format='json')
        self.assertEqual(login.status_code, 200)

    def test_reset_password_rejects_wrong_otp(self):
        self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        response = self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': '000000', 'new_password': 'BrandNewPassword123',
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_reset_password_rejects_expired_otp(self):
        otp = PasswordResetOTP.objects.create(
            user=self.user, code_hash=_hash_code('123456'),
            expires_at=timezone.now() - timedelta(minutes=1),
        )
        response = self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': '123456', 'new_password': 'BrandNewPassword123',
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_reset_password_rejects_reused_otp(self):
        self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        code = mail.outbox[0].body.split('code is ')[1].split('.')[0]
        self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': code, 'new_password': 'FirstNewPassword123',
        }, format='json')

        response = self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': code, 'new_password': 'SecondNewPassword123',
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_verify_otp_accepts_valid_code_without_consuming_it(self):
        self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        code = mail.outbox[0].body.split('code is ')[1].split('.')[0]

        verify_response = self.client.post(reverse('verify_otp'), {
            'email': 'reset@example.com', 'otp': code,
        }, format='json')
        self.assertEqual(verify_response.status_code, 200)

        # the same code must still work for the actual reset afterwards
        reset_response = self.client.post(reverse('reset_password'), {
            'email': 'reset@example.com', 'otp': code, 'new_password': 'BrandNewPassword123',
        }, format='json')
        self.assertEqual(reset_response.status_code, 200)

    def test_verify_otp_rejects_wrong_code(self):
        self.client.post(reverse('forgot_password'), {'email': 'reset@example.com'}, format='json')
        response = self.client.post(reverse('verify_otp'), {
            'email': 'reset@example.com', 'otp': '000000',
        }, format='json')
        self.assertEqual(response.status_code, 400)


class SeedCommandTests(TestCase):
    def test_seed_is_idempotent_and_creates_subjects(self):
        from apps.academics.models import Subject, Student

        call_command('seed')
        first_subject_count = Subject.objects.count()
        first_student_count = Student.objects.count()
        self.assertGreater(first_subject_count, 0)
        self.assertGreater(first_student_count, 0)

        call_command('seed')
        self.assertEqual(Subject.objects.count(), first_subject_count)
        self.assertEqual(Student.objects.count(), first_student_count)
