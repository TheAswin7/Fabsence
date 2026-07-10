from django.db import migrations


DEFAULT_ORG_SLUG = 'default'


def backfill_default_organization(apps, schema_editor):
    Organization = apps.get_model('organizations', 'Organization')
    User = apps.get_model('accounts', 'User')
    Department = apps.get_model('academics', 'Department')
    Course = apps.get_model('academics', 'Course')
    Student = apps.get_model('academics', 'Student')
    Faculty = apps.get_model('academics', 'Faculty')
    Subject = apps.get_model('academics', 'Subject')
    FacultySubject = apps.get_model('academics', 'FacultySubject')
    AttendanceSession = apps.get_model('attendance', 'AttendanceSession')
    AttendanceRecord = apps.get_model('attendance', 'AttendanceRecord')
    Notification = apps.get_model('notifications', 'Notification')

    org, _ = Organization.objects.get_or_create(
        slug=DEFAULT_ORG_SLUG,
        defaults={'name': 'Default College'},
    )

    for Model in [
        User, Department, Course, Student, Faculty, Subject, FacultySubject,
        AttendanceSession, AttendanceRecord, Notification,
    ]:
        Model.objects.filter(organization__isnull=True).update(organization=org)


def noop_reverse(apps, schema_editor):
    # Backfilling is not meaningfully reversible; leave data as-is.
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('organizations', '0001_initial'),
        ('accounts', '0002_user_organization'),
        ('academics', '0003_course_organization_department_organization_and_more'),
        ('attendance', '0002_attendancerecord_organization_and_more'),
        ('notifications', '0002_notification_organization'),
    ]

    operations = [
        migrations.RunPython(backfill_default_organization, noop_reverse),
    ]
