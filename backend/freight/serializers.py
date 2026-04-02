from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Payment, Quote, Shipment

User = get_user_model()


# ---------------------------------------------------------------------------
# Auth serializers
# ---------------------------------------------------------------------------

class RegisterSerializer(serializers.ModelSerializer):
    """Handles user registration with password hashing."""

    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "role")

    def validate_role(self, value: str) -> str:
        allowed = {choice[0] for choice in User.Role.choices}
        if value not in allowed:
            raise serializers.ValidationError(
                f"Invalid role. Must be one of: {', '.join(allowed)}"
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "role")


# ---------------------------------------------------------------------------
# Domain serializers
# ---------------------------------------------------------------------------

class QuoteSerializer(serializers.ModelSerializer):
    carrier = UserSerializer(read_only=True)

    class Meta:
        model = Quote
        fields = ("id", "shipment", "carrier", "amount", "submitted_at")
        read_only_fields = ("id", "carrier", "submitted_at")

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Amount must be greater than zero.")
        return value


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ("id", "shipment", "amount", "status", "paid_at")
        read_only_fields = ("id", "shipment", "amount")


class ShipmentListSerializer(serializers.ModelSerializer):
    shipper = UserSerializer(read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Shipment
        fields = (
            "id",
            "shipper",
            "origin",
            "destination",
            "weight_kg",
            "status",
            "created_at",
            "payment",
        )
        read_only_fields = ("id", "shipper", "status", "created_at")


class ShipmentDetailSerializer(serializers.ModelSerializer):
    shipper = UserSerializer(read_only=True)
    quotes = QuoteSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Shipment
        fields = (
            "id",
            "shipper",
            "origin",
            "destination",
            "weight_kg",
            "status",
            "created_at",
            "quotes",
            "payment",
        )
        read_only_fields = ("id", "shipper", "status", "created_at")
