from apps.organizations.models import Organization
from apps.accounts.models import User


def create_org(name="Test Org", slug=None):
    return Organization.objects.create(name=name, slug=slug or name.lower().replace(' ', '-'))


def create_user(org, email, role=User.Role.ADMIN, password='Password123', name='Test User'):
    return User.objects.create_user(
        email=email, password=password, name=name, role=role, organization=org
    )
