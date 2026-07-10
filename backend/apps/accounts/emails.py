import hashlib
import random
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import PasswordResetOTP

OTP_LENGTH = 6
OTP_TTL_MINUTES = 10
MAX_OTP_ATTEMPTS = 5


def _hash_code(code):
    return hashlib.sha256(code.encode()).hexdigest()


def generate_and_send_otp(user):
    """Creates a fresh OTP for `user`, emails it, and returns nothing (the
    code itself is never returned to the caller — only the hash is stored)."""
    code = f"{random.randint(0, 999999):06d}"

    PasswordResetOTP.objects.create(
        user=user,
        code_hash=_hash_code(code),
        expires_at=timezone.now() + timedelta(minutes=OTP_TTL_MINUTES),
    )

    send_mail(
        subject="Your password reset code",
        message=(
            f"Your password reset code is {code}.\n\n"
            f"It expires in {OTP_TTL_MINUTES} minutes. If you didn't request "
            "this, you can safely ignore this email."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


def verify_otp(user, code):
    """Validates `code` against the most recent unused OTP for `user`.
    Returns the matching PasswordResetOTP on success, or None on failure.
    Bumps `attempts` on every failed check and retires an OTP once it hits
    MAX_OTP_ATTEMPTS, so a code can't be brute-forced."""
    otp = (
        PasswordResetOTP.objects
        .filter(user=user, is_used=False, expires_at__gte=timezone.now())
        .order_by('-created_at')
        .first()
    )
    if otp is None:
        return None

    if otp.attempts >= MAX_OTP_ATTEMPTS:
        return None

    if otp.code_hash != _hash_code(code):
        otp.attempts += 1
        otp.save(update_fields=['attempts'])
        return None

    return otp
