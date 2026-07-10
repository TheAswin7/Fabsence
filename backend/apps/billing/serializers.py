from rest_framework import serializers
from .models import Plan, Subscription


class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = ['id', 'name', 'max_students', 'max_faculty', 'price_cents', 'is_active']


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_details = PlanSerializer(source='plan', read_only=True)

    class Meta:
        model = Subscription
        fields = [
            'id', 'organization', 'plan', 'plan_details', 'status',
            'current_period_end', 'created_at',
        ]
        read_only_fields = ['id', 'organization', 'status', 'current_period_end', 'created_at']
