from django.conf import settings
from django.core.mail import send_mail


def send_message_notification_email(message):
    """Emails a message's recipient (faculty/admin) that a student has
    messaged them — mirrors apps.accounts.emails' plain send_mail style."""
    sender = message.sender
    department = None
    student_profile = getattr(sender, 'student_profile', None)
    if student_profile is not None:
        department = student_profile.department.name

    subject_line = (
        f"New message from {sender.name}" + (f" ({department})" if department else "")
    )

    send_mail(
        subject=subject_line,
        message=(
            f"You have a new message from {sender.name}"
            + (f", a student in {department}.\n\n" if department else ".\n\n")
            + f'"{message.body}"\n\n'
            "Log in to Fabsence to reply."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[message.recipient.email],
        fail_silently=False,
    )
