from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('attendance', '0002_attendancerecord_organization_and_more'),
        ('organizations', '0002_backfill_default_organization'),
    ]

    operations = [
        migrations.AlterField(
            model_name='attendancesession',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='attendancerecord',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
    ]
