import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import User
from apps.academics.models import Department, Course, Subject, Student, Faculty, FacultySubject
from apps.attendance.models import AttendanceSession, AttendanceRecord
from apps.billing.models import Plan, Subscription
from apps.organizations.models import Organization

ACADEMIC_YEAR = '2025-26'
ATTENDANCE_HISTORY_MONTHS = 4
SECTIONS = ['A', 'B']

# (department name, code, [(course name, code, duration_years, total_semesters)])
DEPARTMENTS = [
    ('Computer Science', 'CS', [
        ('B.Tech Computer Science', 'BTCS', 4, 8),
    ]),
    ('Electronics & Communication', 'ECE', [
        ('B.Tech Electronics', 'BTEC', 4, 8),
    ]),
    ('Mechanical Engineering', 'MECH', [
        ('B.Tech Mechanical', 'BTME', 4, 8),
    ]),
]

# Subjects per department, spread across the first 4 semesters (keeps the
# seed fast and gives every seeded student — who are all placed in
# semesters 1-4 — a real subject list to attend).
SUBJECTS_BY_DEPT = {
    'CS': [
        ('Programming Fundamentals', 'CS101', 1, 4),
        ('Data Structures', 'CS102', 2, 4),
        ('Discrete Mathematics', 'CS103', 1, 3),
        ('Object Oriented Programming', 'CS201', 3, 4),
        ('Database Systems', 'CS202', 3, 4),
        ('Operating Systems', 'CS203', 4, 4),
        ('Computer Networks', 'CS204', 4, 3),
        ('Algorithms', 'CS205', 4, 4),
    ],
    'ECE': [
        ('Circuit Theory', 'EC101', 1, 4),
        ('Electronic Devices', 'EC102', 1, 4),
        ('Signals and Systems', 'EC103', 2, 3),
        ('Digital Electronics', 'EC201', 3, 4),
        ('Analog Communication', 'EC202', 3, 3),
        ('Microprocessors', 'EC203', 4, 4),
        ('Control Systems', 'EC204', 4, 3),
    ],
    'MECH': [
        ('Engineering Mechanics', 'ME101', 1, 4),
        ('Thermodynamics', 'ME102', 2, 4),
        ('Material Science', 'ME103', 2, 3),
        ('Fluid Mechanics', 'ME201', 3, 4),
        ('Manufacturing Processes', 'ME202', 3, 3),
        ('Machine Design', 'ME203', 4, 4),
        ('Heat Transfer', 'ME204', 4, 3),
    ],
}

FIRST_NAMES = [
    'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna',
    'Ishaan', 'Rohan', 'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Kiara', 'Myra',
    'Anika', 'Riya', 'Ira', 'Sara', 'Kabir', 'Aryan', 'Dhruv', 'Yash', 'Vedant',
    'Meera', 'Pooja', 'Neha', 'Priya', 'Tara',
]
LAST_NAMES = [
    'Sharma', 'Verma', 'Iyer', 'Nair', 'Reddy', 'Gupta', 'Rao', 'Kumar',
    'Menon', 'Pillai', 'Joshi', 'Desai', 'Kapoor', 'Bose', 'Mehta',
]


class Command(BaseCommand):
    help = 'Seed the database with a demo organization, departments, courses, subjects, users, and attendance history.'

    def handle(self, *args, **kwargs):
        with transaction.atomic():
            org = self._seed_organization()
            self._seed_admin(org)
            dept_objs, course_objs = self._seed_academics(org)
            subject_objs = self._seed_subjects(org, dept_objs, course_objs)
            faculty_objs = self._seed_faculty(org, dept_objs, subject_objs)
            student_objs = self._seed_students(org, dept_objs, course_objs)
            self._seed_attendance_history(org, subject_objs, faculty_objs, course_objs, student_objs)

        self.stdout.write(self.style.SUCCESS('Seeding complete!'))
        self.stdout.write('Login with: admin@example.com / Admin@123, faculty@example.com / Faculty@123, student@example.com / Student@123')

    def _seed_organization(self):
        # If admin@example.com already exists (e.g. from manual testing before
        # this command worked), every seeded object must land in *that* org —
        # otherwise the well-known demo credentials log into an org with none
        # of the data we're about to create.
        existing_admin = User.objects.filter(email='admin@example.com').first()
        if existing_admin:
            org = existing_admin.organization
        else:
            org, _ = Organization.objects.get_or_create(
                slug='demo-university',
                defaults={'name': 'Demo University'},
            )

        free_plan, _ = Plan.objects.get_or_create(
            name='Free', defaults={'max_students': 50, 'max_faculty': 5, 'price_cents': 0}
        )
        Subscription.objects.get_or_create(
            organization=org, defaults={'plan': free_plan, 'status': 'ACTIVE'}
        )
        return org

    def _ensure_user_org(self, user, org):
        """Self-healing guard: if a well-known demo account already exists
        under a different org than the one we resolved (stale data from an
        earlier partial run), move it rather than silently seeding a
        parallel org those credentials can't see."""
        if user.organization_id != org.id:
            user.organization = org
            user.save(update_fields=['organization'])
        return user

    def _seed_admin(self, org):
        if not User.objects.filter(email='admin@example.com').exists():
            User.objects.create_superuser(
                email='admin@example.com', password='Admin@123',
                name='Super Admin', role=User.Role.ADMIN, organization=org,
            )
            self.stdout.write(self.style.SUCCESS('Created admin@example.com'))
        else:
            self._ensure_user_org(User.objects.get(email='admin@example.com'), org)

    def _seed_academics(self, org):
        dept_objs = {}
        course_objs = {}
        for dept_name, dept_code, courses in DEPARTMENTS:
            dept, _ = Department.objects.get_or_create(
                organization=org, code=dept_code, defaults={'name': dept_name},
            )
            dept_objs[dept_code] = dept
            for course_name, course_code, duration_years, total_semesters in courses:
                course, _ = Course.objects.get_or_create(
                    organization=org, code=course_code,
                    defaults={
                        'department': dept, 'name': course_name,
                        'duration_years': duration_years, 'total_semesters': total_semesters,
                    },
                )
                course_objs[course_code] = course
        return dept_objs, course_objs

    def _seed_subjects(self, org, dept_objs, course_objs):
        subject_objs = {}
        dept_to_course = {
            'CS': 'BTCS', 'ECE': 'BTEC', 'MECH': 'BTME',
        }
        for dept_code, subjects in SUBJECTS_BY_DEPT.items():
            course = course_objs[dept_to_course[dept_code]]
            for name, code, semester, credits in subjects:
                subject, _ = Subject.objects.get_or_create(
                    course=course, code=code,
                    defaults={
                        'organization': org, 'department': dept_objs[dept_code],
                        'name': name, 'semester': semester, 'credits': credits,
                    },
                )
                subject_objs.setdefault(dept_code, []).append(subject)
        return subject_objs

    def _seed_faculty(self, org, dept_objs, subject_objs):
        faculty_objs = {}

        # The one named demo faculty account, in CS, assigned to all CS subjects.
        if not User.objects.filter(email='faculty@example.com').exists():
            faculty_user = User.objects.create_user(
                email='faculty@example.com', password='Faculty@123',
                name='Demo Faculty', role=User.Role.FACULTY, organization=org,
            )
        else:
            faculty_user = self._ensure_user_org(User.objects.get(email='faculty@example.com'), org)

        demo_faculty, created = Faculty.objects.get_or_create(
            user=faculty_user,
            defaults={
                'organization': org, 'department': dept_objs['CS'],
                'employee_code': 'F-CS-01', 'designation': 'Assistant Professor',
            },
        )
        if not created and demo_faculty.organization_id != org.id:
            demo_faculty.organization = org
            demo_faculty.department = dept_objs['CS']
            demo_faculty.save(update_fields=['organization', 'department'])
        faculty_objs['CS'] = [demo_faculty]
        for subject in subject_objs.get('CS', []):
            FacultySubject.objects.get_or_create(
                faculty=demo_faculty, subject=subject, academic_year=ACADEMIC_YEAR,
                defaults={'organization': org},
            )

        # One more faculty member per remaining department.
        for dept_code in ('ECE', 'MECH'):
            email = f'faculty.{dept_code.lower()}@example.com'
            first, last = random.choice(FIRST_NAMES), random.choice(LAST_NAMES)
            if not User.objects.filter(email=email).exists():
                user = User.objects.create_user(
                    email=email, password='Faculty@123',
                    name=f'Dr. {first} {last}', role=User.Role.FACULTY, organization=org,
                )
            else:
                user = User.objects.get(email=email)

            faculty, _ = Faculty.objects.get_or_create(
                user=user,
                defaults={
                    'organization': org, 'department': dept_objs[dept_code],
                    'employee_code': f'F-{dept_code}-01', 'designation': 'Assistant Professor',
                },
            )
            faculty_objs[dept_code] = [faculty]
            for subject in subject_objs.get(dept_code, []):
                FacultySubject.objects.get_or_create(
                    faculty=faculty, subject=subject, academic_year=ACADEMIC_YEAR,
                    defaults={'organization': org},
                )

        return faculty_objs

    def _seed_students(self, org, dept_objs, course_objs):
        dept_to_course = {'CS': 'BTCS', 'ECE': 'BTEC', 'MECH': 'BTME'}
        student_objs = {}

        # The one named demo student account, CS, semester 1, section A.
        if not User.objects.filter(email='student@example.com').exists():
            student_user = User.objects.create_user(
                email='student@example.com', password='Student@123',
                name='Demo Student', role=User.Role.STUDENT, organization=org,
            )
        else:
            student_user = self._ensure_user_org(User.objects.get(email='student@example.com'), org)

        demo_student, created = Student.objects.get_or_create(
            user=student_user,
            defaults={
                'organization': org, 'department': dept_objs['CS'], 'course': course_objs['BTCS'],
                'roll_number': 'CS2023-01', 'semester': 1, 'section': 'A', 'admission_year': 2023,
            },
        )
        if not created and demo_student.organization_id != org.id:
            demo_student.organization = org
            demo_student.department = dept_objs['CS']
            demo_student.course = course_objs['BTCS']
            demo_student.roll_number = 'CS2023-01'
            demo_student.save(update_fields=['organization', 'department', 'course', 'roll_number'])
        student_objs.setdefault('CS', []).append(demo_student)

        # A handful of students per (department, semester, section) — enough
        # for a realistic class roster while staying under the Free plan's
        # 50-student cap. Only semesters 1-2 get students/attendance history;
        # semesters 3-4 still have real Subject rows, just no enrolled students.
        # CS/sem1/A gets one extra on top of these (the demo student above).
        students_per_section = 3
        roll_counters = {'CS': 1, 'ECE': 0, 'MECH': 0}
        for dept_code in ('CS', 'ECE', 'MECH'):
            course = course_objs[dept_to_course[dept_code]]
            for semester in (1, 2):
                for section in SECTIONS:
                    for _ in range(students_per_section):
                        roll_counters[dept_code] += 1
                        roll_number = f'{dept_code}2023-{roll_counters[dept_code]:02d}'
                        if Student.objects.filter(organization=org, roll_number=roll_number).exists():
                            continue
                        first, last = random.choice(FIRST_NAMES), random.choice(LAST_NAMES)
                        email = f'{dept_code.lower()}.{roll_counters[dept_code]:02d}@example.com'
                        user, _ = User.objects.get_or_create(
                            email=email,
                            defaults={
                                'name': f'{first} {last}', 'role': User.Role.STUDENT, 'organization': org,
                            },
                        )
                        if not user.has_usable_password():
                            user.set_password('Student@123')
                            user.save(update_fields=['password'])
                        student = Student.objects.create(
                            organization=org, user=user, department=dept_objs[dept_code], course=course,
                            roll_number=roll_number, semester=semester, section=section, admission_year=2023,
                        )
                        student_objs.setdefault(dept_code, []).append(student)

        return student_objs

    def _seed_attendance_history(self, org, subject_objs, faculty_objs, course_objs, student_objs):
        rng = random.Random(42)
        dept_to_course = {'CS': 'BTCS', 'ECE': 'BTEC', 'MECH': 'BTME'}
        today = timezone.localdate()
        start = today - timedelta(days=30 * ATTENDANCE_HISTORY_MONTHS)
        start -= timedelta(days=start.weekday())  # align to a Monday so the weekly loop below always hits a weekday

        for dept_code, subjects in subject_objs.items():
            faculty = faculty_objs[dept_code][0]
            course = course_objs[dept_to_course[dept_code]]
            students = student_objs.get(dept_code, [])
            if not students or AttendanceSession.objects.filter(organization=org, course=course).exists():
                continue

            for semester in {s.semester for s in students}:
                sem_subjects = [s for s in subjects if s.semester == semester]
                sem_students_by_section = {}
                for s in students:
                    if s.semester == semester:
                        sem_students_by_section.setdefault(s.section, []).append(s)

                for section, sem_students in sem_students_by_section.items():
                    for subject in sem_subjects:
                        session_number = 0
                        day = start
                        while day <= today:
                            if day.weekday() < 5:  # skip weekends
                                session_number += 1
                                session = AttendanceSession.objects.create(
                                    organization=org, subject=subject, faculty=faculty, course=course,
                                    semester=semester, section=section, session_date=day,
                                    session_number=session_number,
                                )
                                records = []
                                for student in sem_students:
                                    roll = rng.random()
                                    if roll < 0.82:
                                        status = 'PRESENT'
                                    elif roll < 0.92:
                                        status = 'ABSENT'
                                    elif roll < 0.97:
                                        status = 'LATE'
                                    else:
                                        status = 'EXCUSED'
                                    records.append(AttendanceRecord(
                                        organization=org, attendance_session=session,
                                        student=student, status=status,
                                    ))
                                AttendanceRecord.objects.bulk_create(records)
                            day += timedelta(days=7)  # one session/week per subject keeps volume sane
