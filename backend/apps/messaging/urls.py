from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MessageViewSet, RecipientListView

router = DefaultRouter()
router.register(r'', MessageViewSet, basename='message')

urlpatterns = [
    path('recipients/', RecipientListView.as_view(), name='message_recipients'),
    path('', include(router.urls)),
]
