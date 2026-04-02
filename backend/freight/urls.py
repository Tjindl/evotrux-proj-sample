from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"shipments", views.ShipmentViewSet, basename="shipment")
router.register(r"quotes", views.QuoteViewSet, basename="quote")
router.register(r"payments", views.PaymentViewSet, basename="payment")

urlpatterns = [
    path("auth/register/", views.RegisterView.as_view(), name="register"),
    path("auth/login/", views.LoginView.as_view(), name="login"),
    path("auth/me/", views.MeView.as_view(), name="me"),
    path("", include(router.urls)),
]
