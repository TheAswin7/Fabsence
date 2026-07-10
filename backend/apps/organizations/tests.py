from django.test import TestCase
from rest_framework.test import APIClient
from apps.academics.models import Department
from common.test_utils import create_org, create_user


class TenantIsolationTests(TestCase):
    """
    The core guarantee of the whole multi-tenant redesign: an authenticated
    user from one organization must never be able to read or write another
    organization's data, whether by listing, direct-by-id lookup, or
    supplying another org's id in a payload.
    """

    def setUp(self):
        self.client = APIClient()
        self.org_a = create_org('Org A', 'org-a')
        self.org_b = create_org('Org B', 'org-b')
        self.admin_a = create_user(self.org_a, 'admin-a@example.com')
        self.admin_b = create_user(self.org_b, 'admin-b@example.com')
        self.dept_a = Department.objects.create(organization=self.org_a, name='Dept A', code='DA')
        self.dept_b = Department.objects.create(organization=self.org_b, name='Dept B', code='DB')

    def test_list_only_shows_own_org(self):
        self.client.force_authenticate(user=self.admin_b)
        response = self.client.get('/api/v1/departments/')
        codes = [d['code'] for d in response.data['data']['results']]
        self.assertIn('DB', codes)
        self.assertNotIn('DA', codes)

    def test_direct_lookup_of_other_org_object_404s(self):
        self.client.force_authenticate(user=self.admin_b)
        response = self.client.get(f'/api/v1/departments/{self.dept_a.id}/')
        self.assertEqual(response.status_code, 404)

    def test_cannot_create_course_pointing_at_other_org_department(self):
        self.client.force_authenticate(user=self.admin_b)
        response = self.client.post('/api/v1/courses/', {
            'name': 'Cross-org Course', 'code': 'XC',
            'department': str(self.dept_a.id),  # belongs to org_a, caller is org_b
            'duration_years': 4, 'total_semesters': 8,
        }, format='json')
        self.assertEqual(response.status_code, 400)

    def test_unauthenticated_list_is_rejected(self):
        # Regression test for the get_permissions() bug that returned []
        # (no checks at all) for list/retrieve actions.
        response = self.client.get('/api/v1/departments/')
        self.assertEqual(response.status_code, 401)

    def test_department_code_can_repeat_across_orgs(self):
        # Department.code used to be globally unique; now it's per-org.
        dept = Department.objects.create(organization=self.org_b, name='Duplicate Code', code='DA')
        self.assertEqual(dept.code, self.dept_a.code)


class BrandingEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.org = create_org('Branding Co', 'branding-co')

    def test_branding_is_public(self):
        response = self.client.get(f'/api/v1/orgs/{self.org.slug}/branding/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['name'], 'Branding Co')

    def test_branding_404_for_unknown_slug(self):
        response = self.client.get('/api/v1/orgs/does-not-exist/branding/')
        self.assertEqual(response.status_code, 404)
