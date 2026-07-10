from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('academics', '0003_course_organization_department_organization_and_more'),
        ('organizations', '0002_backfill_default_organization'),
    ]

    operations = [
        migrations.AlterField(
            model_name='department',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='course',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='student',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='faculty',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='subject',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
        migrations.AlterField(
            model_name='facultysubject',
            name='organization',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                to='organizations.organization',
            ),
        ),
    ]
