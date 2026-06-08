from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    `role` is the HR / org role. JWT exposes a simplified trio via `jwt_role()` for guards:
    president | staff | coach
    """

    ROLE_CHOICES = [
        ("president", "President"),
        ("staff", "Staff"),
        ("coach", "Coach"),
        ("analyst", "Analyst"),
        ("scout", "Scout"),
        ("director", "Sporting director"),
        ("medical", "Medical"),
        ("technical", "Technical staff"),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="staff")
    specialization = models.CharField(max_length=50, null=True, blank=True)

    def jwt_role(self):
        if self.role in ("president", "director"):
            return "president"
        if self.role == "coach":
            return "coach"
        return "staff"

    def can_view_full_financials(self):
        """President and sporting director see sensitive numbers; others get redacted summaries."""
        return self.is_authenticated and self.role in ("president", "director")

    def can_approve_decisions(self):
        return self.is_authenticated and self.role in ("president", "director")
