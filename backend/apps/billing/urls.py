from django.urls import path
from .views import PlanListView, MySubscriptionView, StripeWebhookView

urlpatterns = [
    path('plans/', PlanListView.as_view(), name='plan-list'),
    path('subscription/', MySubscriptionView.as_view(), name='my-subscription'),
    path('stripe/webhook/', StripeWebhookView.as_view(), name='stripe-webhook'),
]
