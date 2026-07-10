from rest_framework.views import APIView
from rest_framework.generics import RetrieveAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from common.permissions import IsAdmin
from common.utils import success_response
from .models import Plan, Subscription
from .serializers import PlanSerializer, SubscriptionSerializer


class PlanListView(ListAPIView):
    """Public plan list — shown on a pricing/signup page before auth."""
    permission_classes = [AllowAny]
    serializer_class = PlanSerializer
    queryset = Plan.objects.filter(is_active=True)


class MySubscriptionView(RetrieveAPIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = SubscriptionSerializer

    def get_object(self):
        return self.request.user.organization.subscription


class StripeWebhookView(APIView):
    """
    Inert scaffolding: accepts the webhook shape Stripe would POST, but
    without STRIPE_WEBHOOK_SECRET configured there is nothing to verify a
    signature against, so it safely no-ops. Wire this up for real by:
      1. `pip install stripe`
      2. set STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET in .env
      3. verify the signature with stripe.Webhook.construct_event(...)
      4. handle `customer.subscription.updated` / `.deleted` events to keep
         Subscription.status / current_period_end in sync
    """
    permission_classes = [AllowAny]

    def post(self, request):
        return success_response(message="Stripe integration not configured.", status=501)
