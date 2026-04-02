from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user with a shipper or carrier role."""

    class Role(models.TextChoices):
        SHIPPER = "shipper", "Shipper"
        CARRIER = "carrier", "Carrier"

    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.SHIPPER,
    )

    class Meta:
        ordering = ["-date_joined"]

    def __str__(self) -> str:
        return f"{self.username} ({self.get_role_display()})"


class Shipment(models.Model):
    """A freight shipment created by a shipper."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACTIVE = "active", "Active"
        DELIVERED = "delivered", "Delivered"

    shipper = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="shipments",
        limit_choices_to={"role": User.Role.SHIPPER},
    )
    origin = models.CharField(max_length=255)
    destination = models.CharField(max_length=255)
    weight_kg = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Shipment #{self.pk}: {self.origin} → {self.destination}"


class Quote(models.Model):
    """A price quote submitted by a carrier on a shipment."""

    shipment = models.ForeignKey(
        Shipment,
        on_delete=models.CASCADE,
        related_name="quotes",
    )
    carrier = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="quotes",
        limit_choices_to={"role": User.Role.CARRIER},
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-submitted_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["shipment", "carrier"],
                name="unique_quote_per_carrier_per_shipment",
            ),
        ]

    def __str__(self) -> str:
        return f"Quote ${self.amount} by {self.carrier} on Shipment #{self.shipment_id}"


class Payment(models.Model):
    """Payment record tied to a shipment."""

    class Status(models.TextChoices):
        UNPAID = "unpaid", "Unpaid"
        PAID = "paid", "Paid"

    shipment = models.OneToOneField(
        Shipment,
        on_delete=models.CASCADE,
        related_name="payment",
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.UNPAID,
    )
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-paid_at"]

    def __str__(self) -> str:
        return f"Payment ${self.amount} ({self.get_status_display()}) for Shipment #{self.shipment_id}"
