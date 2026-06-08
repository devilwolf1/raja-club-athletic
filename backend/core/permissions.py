from rest_framework import permissions


class IsPresidentOrDirector(permissions.BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.can_approve_decisions())


class IsStaffPresidentOrDirector(permissions.BasePermission):
    """Any authenticated user except plain coach-only (coaches still allowed for safe GETs on some views)."""

    def has_permission(self, request, view):
        u = request.user
        if not u or not u.is_authenticated:
            return False
        if u.jwt_role() == "coach" and request.method not in permissions.SAFE_METHODS:
            return False
        return True


class ReadOnlyCoachOk(permissions.BasePermission):
    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated)


class IsAuthenticatedReadOnlyForCoach(permissions.BasePermission):
    """Coaches may read; mutations require staff or president."""

    def has_permission(self, request, view):
        u = request.user
        if not u or not u.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return u.jwt_role() != "coach"


class CanMutateSquad(permissions.BasePermission):
    """Block coaches from creating/updating/deleting squad and formation data."""

    def has_permission(self, request, view):
        u = request.user
        if not u or not u.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return u.jwt_role() != "coach"
