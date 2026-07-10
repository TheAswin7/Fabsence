from rest_framework import viewsets


class TenantScopedViewSet(viewsets.ModelViewSet):
    """
    Base class for every ModelViewSet whose model has a direct `organization`
    FK. Guarantees two things no subclass has to remember:

    1. get_queryset() is always filtered down to the caller's own
       organization — a forgotten select_related/filter can never leak
       another tenant's rows.
    2. perform_create() always injects the caller's organization, and
       `organization` is dropped from every serializer's writable fields
       (see read_only_fields = ('organization',) on each serializer), so a
       client can never set/spoof it via the request body.
    """

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)
