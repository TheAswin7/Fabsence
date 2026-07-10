from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User
from apps.organizations.serializers import OrganizationBrandingSerializer

class UserSerializer(serializers.ModelSerializer):
    """The logged-in user's own profile (login/signup/me) — one row, so the
    extra reverse-relation lookups below cost one query each, not N.
    Nested elsewhere (e.g. StudentSerializer.user_details, a list of many
    rows), those same lookups become a real N+1 — use UserSummarySerializer
    there instead, which was carved out for exactly that reason."""
    organization_details = OrganizationBrandingSerializer(source='organization', read_only=True)
    # Avoids a frontend round-trip to resolve "my own" Student/Faculty id —
    # accessed via the reverse OneToOne accessor, not an import, so this
    # doesn't create an accounts <-> academics circular import.
    student_profile_id = serializers.SerializerMethodField()
    faculty_profile_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'name', 'email', 'role', 'is_active', 'created_at',
            'organization_details', 'student_profile_id', 'faculty_profile_id',
        ]

    def get_student_profile_id(self, obj):
        return getattr(getattr(obj, 'student_profile', None), 'id', None)

    def get_faculty_profile_id(self, obj):
        return getattr(getattr(obj, 'faculty_profile', None), 'id', None)


class UserSummarySerializer(serializers.ModelSerializer):
    """Just enough to render a name/email/role in a list row — no
    organization lookup, no reverse student_profile/faculty_profile
    lookups. Was a straight UserSerializer before; that made
    StudentViewSet/FacultyViewSet's list endpoint issue 3 extra queries
    per row (114 queries for 37 students, ~20s against a remote DB)
    for fields the frontend never reads off a nested user_details anyway."""
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'is_active', 'created_at']

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class SignupSerializer(serializers.Serializer):
    """Self-serve signup: creates a brand-new Organization plus its first ADMIN user."""
    organization_name = serializers.CharField(max_length=255)
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)

class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)
    new_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        validate_password(value)
        return value
