from rest_framework import serializers


class OrgScopedFKValidationMixin:
    """
    ModelSerializer mixin: rejects any FK value in `org_scoped_fk_fields`
    that doesn't belong to the requesting user's organization.

    TenantScopedViewSet's get_queryset() stops a client from *reading*
    another org's rows, but a plain ModelSerializer FK field (e.g.
    Student.department) only checks that the referenced row exists at
    all — not that it belongs to the caller's org. Without this, a
    client could PATCH their own Student to point at another org's
    Department/Course by id. Declare the fields to guard on the
    serializer:

        class StudentSerializer(OrgScopedFKValidationMixin, serializers.ModelSerializer):
            org_scoped_fk_fields = ('department', 'course')
    """
    org_scoped_fk_fields = ()

    def validate(self, attrs):
        attrs = super().validate(attrs)
        request = self.context.get('request')
        if request and getattr(request, 'user', None) and request.user.is_authenticated:
            org_id = request.user.organization_id
            for field_name in self.org_scoped_fk_fields:
                value = attrs.get(field_name)
                if value is not None and getattr(value, 'organization_id', None) != org_id:
                    raise serializers.ValidationError({field_name: 'Not found.'})
        return attrs
