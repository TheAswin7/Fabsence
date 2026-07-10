from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import viewsets
from common.permissions import IsAdmin
from common.utils import success_response
from .models import Organization
from .serializers import OrganizationSerializer, OrganizationBrandingSerializer


class OrganizationBrandingView(APIView):
    """Public, unauthenticated — lets the login page brand itself before auth."""
    permission_classes = [AllowAny]

    def get(self, request, slug):
        try:
            org = Organization.objects.get(slug=slug, is_active=True)
        except Organization.DoesNotExist:
            return success_response(message="Organization not found.", status=404)
        return success_response(data=OrganizationBrandingSerializer(org).data)


class OrganizationViewSet(viewsets.ModelViewSet):
    """
    Admins can only ever see/manage their own organization (not a cross-org
    directory) — there is no platform-superadmin role yet.
    """
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return Organization.objects.filter(id=self.request.user.organization_id)
