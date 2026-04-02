from rest_framework import permissions


class IsShipper(permissions.BasePermission):
    """Allow access only to users with the shipper role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "shipper"
        )


class IsCarrier(permissions.BasePermission):
    """Allow access only to users with the carrier role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "carrier"
        )
