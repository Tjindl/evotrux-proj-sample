from django.contrib.auth import authenticate, get_user_model
from django.db import transaction
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Payment, Quote, Shipment
from .permissions import IsCarrier, IsShipper
from .serializers import (
    PaymentSerializer,
    QuoteSerializer,
    RegisterSerializer,
    ShipmentDetailSerializer,
    ShipmentListSerializer,
    UserSerializer,
)

User = get_user_model()


# ---------------------------------------------------------------------------
# Throttle
# ---------------------------------------------------------------------------

class AuthRateThrottle(AnonRateThrottle):
    rate = "5/min"


# ---------------------------------------------------------------------------
# Auth views
# ---------------------------------------------------------------------------

class RegisterView(generics.CreateAPIView):
    """Register a new shipper or carrier user."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(generics.GenericAPIView):
    """Authenticate and return JWT tokens."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthRateThrottle]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"detail": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)

        if user is None:
            return Response(
                {"detail": "Invalid credentials."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
            }
        )


class MeView(generics.RetrieveAPIView):
    """Return the currently authenticated user."""

    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


# ---------------------------------------------------------------------------
# Shipment views
# ---------------------------------------------------------------------------

class ShipmentViewSet(viewsets.ModelViewSet):
    """
    CRUD for shipments.
    - Shippers see only their own shipments and can create new ones.
    - Carriers see all shipments.
    - Deletion is disallowed to protect quote/payment integrity.
    """

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ShipmentDetailSerializer
        return ShipmentListSerializer

    def get_queryset(self):
        qs = Shipment.objects.select_related("shipper").prefetch_related(
            "quotes__carrier", "payment"
        )
        user = self.request.user
        if user.role == "shipper":
            return qs.filter(shipper=user)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update"):
            return [IsShipper()]
        if self.action == "destroy":
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(shipper=self.request.user)

    # ---- Custom actions ----

    @action(detail=True, methods=["post"], permission_classes=[IsShipper])
    def accept_quote(self, request, pk=None):
        """Accept a specific quote, create a payment, and set shipment to active."""
        shipment = self.get_object()
        quote_id = request.data.get("quote_id")

        if shipment.status != Shipment.Status.PENDING:
            return Response(
                {"detail": "Only pending shipments can accept a quote."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            quote = shipment.quotes.get(pk=quote_id)
        except Quote.DoesNotExist:
            return Response(
                {"detail": "Quote not found on this shipment."},
                status=status.HTTP_404_NOT_FOUND,
            )

        with transaction.atomic():
            shipment.status = Shipment.Status.ACTIVE
            shipment.save(update_fields=["status"])

            Payment.objects.create(
                shipment=shipment,
                amount=quote.amount,
                status=Payment.Status.UNPAID,
            )

        # Re-fetch to include the new payment in the serialized response
        shipment.refresh_from_db()
        return Response(ShipmentDetailSerializer(shipment).data)

    @action(detail=True, methods=["post"], permission_classes=[IsShipper])
    def mark_delivered(self, request, pk=None):
        """Mark an active shipment as delivered."""
        shipment = self.get_object()

        if shipment.status != Shipment.Status.ACTIVE:
            return Response(
                {"detail": "Only active shipments can be marked as delivered."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        shipment.status = Shipment.Status.DELIVERED
        shipment.save(update_fields=["status"])
        return Response(ShipmentDetailSerializer(shipment).data)


# ---------------------------------------------------------------------------
# Quote views
# ---------------------------------------------------------------------------

class QuoteViewSet(viewsets.ModelViewSet):
    """
    Carriers submit quotes on pending shipments.
    """

    serializer_class = QuoteSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = Quote.objects.select_related("carrier", "shipment")
        shipment_id = self.kwargs.get("shipment_pk")
        if shipment_id:
            qs = qs.filter(shipment_id=shipment_id)
        if self.request.user.role == "carrier":
            return qs.filter(carrier=self.request.user)
        return qs

    def get_permissions(self):
        if self.action == "create":
            return [IsCarrier()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        shipment = serializer.validated_data["shipment"]
        if shipment.status != Shipment.Status.PENDING:
            from rest_framework.exceptions import ValidationError

            raise ValidationError(
                {"detail": "Quotes can only be submitted on pending shipments."}
            )
        serializer.save(carrier=self.request.user)


# ---------------------------------------------------------------------------
# Payment views
# ---------------------------------------------------------------------------

class PaymentViewSet(viewsets.ModelViewSet):
    """View and update payment status."""

    serializer_class = PaymentSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return Payment.objects.select_related("shipment__shipper")

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.status == Payment.Status.PAID and not instance.paid_at:
            instance.paid_at = timezone.now()
            instance.save(update_fields=["paid_at"])
