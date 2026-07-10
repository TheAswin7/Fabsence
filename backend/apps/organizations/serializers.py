from rest_framework import serializers
from .models import Organization


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['id', 'name', 'slug', 'logo', 'brand_primary_color', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class OrganizationBrandingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['name', 'slug', 'logo', 'brand_primary_color']
