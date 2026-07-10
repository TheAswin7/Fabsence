from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrganizationBrandingView, OrganizationViewSet

router = DefaultRouter()
router.register(r'', OrganizationViewSet, basename='organization')

urlpatterns = [
    path('<slug:slug>/branding/', OrganizationBrandingView.as_view(), name='organization-branding'),
    path('', include(router.urls)),
]
