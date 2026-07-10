import uuid
from django.db import models
from apps.accounts.models import User
from apps.organizations.models import Organization

class Department(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    description = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('organization', 'code')

    def __str__(self):
        return f"{self.name} ({self.code})"

class Course(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    department = models.ForeignKey(Department, on_delete=models.RESTRICT, related_name='courses')
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    duration_years = models.IntegerField()
    total_semesters = models.IntegerField()
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('organization', 'code')

    def __str__(self):
        return f"{self.name} ({self.code})"

class Student(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    department = models.ForeignKey(Department, on_delete=models.RESTRICT)
    course = models.ForeignKey(Course, on_delete=models.RESTRICT)
    roll_number = models.CharField(max_length=50)
    semester = models.IntegerField(db_index=True)
    section = models.CharField(max_length=10, db_index=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    admission_year = models.IntegerField()
    is_active = models.BooleanField(default=True)
    # Distinct from is_active (which means "soft-deleted" — see
    # StudentViewSet.destroy): is_blocked means "flagged out by staff for
    # bad messages", auto-set once MessageFlag count against this student
    # hits the threshold. Also flips user.is_active off so their existing
    # JWT stops working immediately (see common.permissions.IsActiveAccount).
    is_blocked = models.BooleanField(default=False)
    blocked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('organization', 'roll_number')

    def __str__(self):
        return f"{self.user.name} - {self.roll_number}"

class Faculty(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='faculty_profile')
    department = models.ForeignKey(Department, on_delete=models.RESTRICT)
    employee_code = models.CharField(max_length=50)
    designation = models.CharField(max_length=100, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('organization', 'employee_code')

    def __str__(self):
        return f"{self.user.name} ({self.employee_code})"

class Subject(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    department = models.ForeignKey(Department, on_delete=models.RESTRICT)
    course = models.ForeignKey(Course, on_delete=models.RESTRICT)
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    semester = models.IntegerField()
    credits = models.IntegerField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('course', 'code')

    def __str__(self):
        return f"{self.name} ({self.code})"

class FacultySubject(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    faculty = models.ForeignKey(Faculty, on_delete=models.CASCADE, related_name='assigned_subjects')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    academic_year = models.CharField(max_length=20)

    class Meta:
        unique_together = ('faculty', 'subject', 'academic_year')

    def __str__(self):
        return f"{self.faculty.user.name} - {self.subject.name} ({self.academic_year})"
