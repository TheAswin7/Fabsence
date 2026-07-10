from django.db import migrations

FREE_PLAN_NAME = 'Free'


def seed_free_plan(apps, schema_editor):
    Plan = apps.get_model('billing', 'Plan')
    Subscription = apps.get_model('billing', 'Subscription')
    Organization = apps.get_model('organizations', 'Organization')

    free_plan, _ = Plan.objects.get_or_create(
        name=FREE_PLAN_NAME,
        defaults={
            'max_students': 50,
            'max_faculty': 5,
            'price_cents': 0,
        },
    )

    # Any organization that predates billing (e.g. the default backfill org
    # from organizations.0002) needs a subscription so billing-gated features
    # (like the student-count limit) have something to check against.
    for org in Organization.objects.filter(subscription__isnull=True):
        Subscription.objects.create(organization=org, plan=free_plan, status='ACTIVE')


def remove_free_plan(apps, schema_editor):
    Plan = apps.get_model('billing', 'Plan')
    Plan.objects.filter(name=FREE_PLAN_NAME).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('billing', '0001_initial'),
        ('organizations', '0002_backfill_default_organization'),
    ]

    operations = [
        migrations.RunPython(seed_free_plan, remove_free_plan),
    ]
