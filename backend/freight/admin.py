from django.contrib import admin

from .models import Payment, Quote, Shipment, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("username", "email", "role", "is_active", "date_joined")
    list_filter = ("role", "is_active")
    search_fields = ("username", "email")


@admin.register(Shipment)
class ShipmentAdmin(admin.ModelAdmin):
    list_display = ("id", "shipper", "origin", "destination", "weight_kg", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("origin", "destination")
    raw_id_fields = ("shipper",)


@admin.register(Quote)
class QuoteAdmin(admin.ModelAdmin):
    list_display = ("id", "shipment", "carrier", "amount", "submitted_at")
    list_filter = ("submitted_at",)
    raw_id_fields = ("shipment", "carrier")


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("id", "shipment", "amount", "status", "paid_at")
    list_filter = ("status",)
    raw_id_fields = ("shipment",)
