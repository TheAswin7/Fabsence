from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import authenticate
from django.db import transaction
from django.utils.text import slugify
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from common.utils import success_response
from .emails import generate_and_send_otp, verify_otp
from .models import User
from .serializers import (
    UserSerializer, LoginSerializer, SignupSerializer,
    ForgotPasswordSerializer, VerifyOTPSerializer, ResetPasswordSerializer,
)

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        existing_user = User.objects.filter(email__iexact=email).first()
        if existing_user is None:
            return success_response(
                message="No account found with that email",
                status=401, data={"code": "NO_ACCOUNT"},
            )

        user = authenticate(email=email, password=password)

        if not user:
            return success_response(
                message="Incorrect password",
                status=401, data={"code": "WRONG_PASSWORD"},
            )

        if not user.is_active:
            return success_response(message="User is deactivated", status=401, data=None)

        refresh = RefreshToken.for_user(user)

        return success_response(data={
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": UserSerializer(user).data
        })

class SignupView(APIView):
    """
    Self-serve SaaS signup: creates a brand-new Organization plus its first
    ADMIN user and a free-tier Subscription, all in one transaction, then
    logs the new admin straight in (same response shape as LoginView).
    """
    permission_classes = [AllowAny]

    def post(self, request):
        from apps.organizations.models import Organization
        from apps.billing.models import Plan, Subscription

        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        base_slug = slugify(data['organization_name'])[:90] or 'org'
        slug = base_slug
        suffix = 1
        while Organization.objects.filter(slug=slug).exists():
            suffix += 1
            slug = f"{base_slug}-{suffix}"

        with transaction.atomic():
            org = Organization.objects.create(name=data['organization_name'], slug=slug)

            user = User.objects.create_user(
                email=data['email'],
                password=data['password'],
                name=data['name'],
                role=User.Role.ADMIN,
                organization=org,
            )

            free_plan = Plan.objects.filter(name='Free').first()
            if free_plan:
                Subscription.objects.create(organization=org, plan=free_plan, status='ACTIVE')

        refresh = RefreshToken.for_user(user)

        return success_response(data={
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": UserSerializer(user).data,
        }, status=201, message="Organization created successfully.")


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return success_response(message="Refresh token is required", status=400)
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return success_response(message="Invalid or expired token", status=400)
        return success_response(message="Logged out successfully")

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data=UserSerializer(request.user).data)


GENERIC_RESET_MESSAGE = "If an account exists with that email, we've sent a password reset code."


class ForgotPasswordView(APIView):
    """Requests an OTP be emailed for a password reset. Always returns the
    same generic message whether or not the account exists, so this
    endpoint can't be used to enumerate registered emails."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user is not None:
            generate_and_send_otp(user)

        return success_response(message=GENERIC_RESET_MESSAGE)


class VerifyOTPView(APIView):
    """Checks whether a code is currently valid without consuming it, so the
    frontend can gate the "new password" step on a correct code before
    asking the user to type a password at all. verify_otp() only mutates
    state on a *failed* attempt (bumping the attempt counter) — a
    successful check here doesn't mark the OTP used, so it's safe to call
    this and then ResetPasswordView with the same code right after."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = User.objects.filter(email__iexact=data['email'], is_active=True).first()
        otp = verify_otp(user, data['otp']) if user is not None else None

        if otp is None:
            return success_response(message="Invalid or expired code", status=400)

        return success_response(message="Code verified")


class ResetPasswordView(APIView):
    """Verifies the emailed OTP and sets a new password in one step."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = User.objects.filter(email__iexact=data['email'], is_active=True).first()
        otp = verify_otp(user, data['otp']) if user is not None else None

        if otp is None:
            return success_response(message="Invalid or expired code", status=400)

        user.set_password(data['new_password'])
        user.save(update_fields=['password'])
        otp.is_used = True
        otp.save(update_fields=['is_used'])

        return success_response(message="Password reset successfully")
