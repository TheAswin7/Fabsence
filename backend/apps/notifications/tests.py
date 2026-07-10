from django.test import TestCase
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.notifications.models import Notification
from common.test_utils import create_org, create_user


class NotificationScopingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org()
        self.user_a = create_user(self.org, 'a@example.com', role=User.Role.STUDENT)
        self.user_b = create_user(self.org, 'b@example.com', role=User.Role.STUDENT)
        self.notif_a = Notification.objects.create(
            organization=self.org, user=self.user_a, title='For A', message='Hello A',
        )
        self.notif_b = Notification.objects.create(
            organization=self.org, user=self.user_b, title='For B', message='Hello B',
        )

    def test_user_only_sees_own_notifications(self):
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get('/api/v1/notifications/')
        titles = [n['title'] for n in response.data['data']['results']]
        self.assertIn('For A', titles)
        self.assertNotIn('For B', titles)

    def test_mark_as_read(self):
        self.client.force_authenticate(user=self.user_a)
        response = self.client.put(f'/api/v1/notifications/{self.notif_a.id}/read/')
        self.assertEqual(response.status_code, 200)
        self.notif_a.refresh_from_db()
        self.assertTrue(self.notif_a.is_read)

    def test_cannot_mark_another_users_notification_read(self):
        self.client.force_authenticate(user=self.user_a)
        response = self.client.put(f'/api/v1/notifications/{self.notif_b.id}/read/')
        self.assertEqual(response.status_code, 404)
