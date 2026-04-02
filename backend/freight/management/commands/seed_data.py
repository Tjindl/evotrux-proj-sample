from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from freight.models import Payment, Quote, Shipment, User


class Command(BaseCommand):
    help = "Seed the database with sample users, shipments, quotes, and payments."

    def handle(self, *args, **options):
        self.stdout.write("Seeding database...")

        # ---- Users ----
        shippers = []
        for i in range(1, 3):
            user, created = User.objects.get_or_create(
                username=f"shipper{i}",
                defaults={
                    "email": f"shipper{i}@evotrux.dev",
                    "role": User.Role.SHIPPER,
                },
            )
            if created:
                user.set_password("password123")
                user.save()
            shippers.append(user)
            self.stdout.write(f"  {'Created' if created else 'Exists'}: {user}")

        carriers = []
        for i in range(1, 3):
            user, created = User.objects.get_or_create(
                username=f"carrier{i}",
                defaults={
                    "email": f"carrier{i}@evotrux.dev",
                    "role": User.Role.CARRIER,
                },
            )
            if created:
                user.set_password("password123")
                user.save()
            carriers.append(user)
            self.stdout.write(f"  {'Created' if created else 'Exists'}: {user}")

        # ---- Shipments ----
        shipment_data = [
            {
                "shipper": shippers[0],
                "origin": "Toronto, ON",
                "destination": "Vancouver, BC",
                "weight_kg": Decimal("15000.00"),
                "status": Shipment.Status.PENDING,
            },
            {
                "shipper": shippers[0],
                "origin": "Montreal, QC",
                "destination": "Calgary, AB",
                "weight_kg": Decimal("8200.50"),
                "status": Shipment.Status.PENDING,
            },
            {
                "shipper": shippers[1],
                "origin": "Edmonton, AB",
                "destination": "Winnipeg, MB",
                "weight_kg": Decimal("22000.00"),
                "status": Shipment.Status.ACTIVE,
            },
            {
                "shipper": shippers[1],
                "origin": "Ottawa, ON",
                "destination": "Halifax, NS",
                "weight_kg": Decimal("5600.75"),
                "status": Shipment.Status.DELIVERED,
            },
            {
                "shipper": shippers[0],
                "origin": "Saskatoon, SK",
                "destination": "Toronto, ON",
                "weight_kg": Decimal("12400.00"),
                "status": Shipment.Status.ACTIVE,
            },
        ]

        shipments = []
        for data in shipment_data:
            shipment, created = Shipment.objects.get_or_create(
                origin=data["origin"],
                destination=data["destination"],
                defaults=data,
            )
            shipments.append(shipment)
            self.stdout.write(f"  {'Created' if created else 'Exists'}: {shipment}")

        # ---- Quotes ----
        quote_data = [
            (shipments[0], carriers[0], Decimal("4500.00")),
            (shipments[0], carriers[1], Decimal("4200.00")),
            (shipments[1], carriers[0], Decimal("3100.00")),
            (shipments[2], carriers[1], Decimal("6800.00")),
            (shipments[3], carriers[0], Decimal("2200.00")),
            (shipments[4], carriers[1], Decimal("5100.00")),
        ]

        for shipment, carrier, amount in quote_data:
            quote, created = Quote.objects.get_or_create(
                shipment=shipment,
                carrier=carrier,
                defaults={"amount": amount},
            )
            self.stdout.write(f"  {'Created' if created else 'Exists'}: {quote}")

        # ---- Payments (for active / delivered shipments) ----
        for shipment in shipments[2:]:
            if shipment.status in (Shipment.Status.ACTIVE, Shipment.Status.DELIVERED):
                accepted_quote = shipment.quotes.first()
                if accepted_quote:
                    payment, created = Payment.objects.get_or_create(
                        shipment=shipment,
                        defaults={
                            "amount": accepted_quote.amount,
                            "status": (
                                Payment.Status.PAID
                                if shipment.status == Shipment.Status.DELIVERED
                                else Payment.Status.UNPAID
                            ),
                            "paid_at": (
                                timezone.now()
                                if shipment.status == Shipment.Status.DELIVERED
                                else None
                            ),
                        },
                    )
                    self.stdout.write(
                        f"  {'Created' if created else 'Exists'}: {payment}"
                    )

        self.stdout.write(self.style.SUCCESS("Seeding complete!"))
