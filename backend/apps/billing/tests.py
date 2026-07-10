from django.test import TestCase
from rest_framework.test import APIClient
from apps.billing.models import Plan, Subscription
from common.test_utils import create_org, create_user


class PlanAndSubscriptionTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_free_plan_seeded_by_migration(self):
        self.assertTrue(Plan.objects.filter(name='Free').exists())

    def test_plan_list_is_public(self):
        response = self.client.get('/api/v1/billing/plans/')
        self.assertEqual(response.status_code, 200)

    def test_my_subscription_requires_admin(self):
        org = create_org()
        plan = Plan.objects.filter(name='Free').first()
        Subscription.objects.create(organization=org, plan=plan, status='ACTIVE')
        admin = create_user(org, 'admin@example.com')
        self.client.force_authenticate(user=admin)
        response = self.client.get('/api/v1/billing/subscription/')
        self.assertEqual(response.status_code, 200)
        # MySubscriptionView is a stock RetrieveAPIView, so its response is
        # raw serializer.data — unlike our custom views, it isn't wrapped
        # in the {success, message, data} envelope.
        self.assertEqual(response.data['plan_details']['name'], 'Free')

    def test_stripe_webhook_is_inert_stub(self):
        response = self.client.post('/api/v1/billing/stripe/webhook/', {}, format='json')
        self.assertEqual(response.status_code, 501)
