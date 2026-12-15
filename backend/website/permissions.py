from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Mengizinkan akses endpoint kelola hanya untuk pengguna dengan status is_staff=True."""

    message = "Hanya pengurus staf yang berwenang mengakses halaman pengelolaan ini."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)
