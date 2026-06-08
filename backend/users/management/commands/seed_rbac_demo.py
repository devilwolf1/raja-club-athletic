from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from core.models import ClubDocument, DecisionQueueItem, IntegrationFeed


class Command(BaseCommand):
    help = "Create demo users (president / staff / coach) + seed governance documents and sample decisions."

    def handle(self, *args, **options):
        User = get_user_model()

        def upsert(username, password, role):
            u, created = User.objects.get_or_create(
                username=username,
                defaults={"role": role},
            )
            if not created and u.role != role:
                u.role = role
            u.set_password(password)
            u.is_active = True
            u.save()
            self.stdout.write(self.style.SUCCESS(f"{'Created' if created else 'Updated'} {username} ({role})"))

        upsert("president", "president123", "president")
        upsert("director", "director123", "director")
        upsert("staff", "staff123", "staff")
        upsert("coach", "coach123", "coach")

        ClubDocument.objects.get_or_create(
            title="Board — sporting governance charter",
            defaults={
                "slug": "board-charter",
                "body": "The president validates major transfers and list A/B for CAF. Sporting director prepares dossiers. "
                "All decisions must be traceable in the digital decision queue.",
                "tags": "governance,board",
                "created_by": User.objects.filter(username="president").first(),
            },
        )
        ClubDocument.objects.get_or_create(
            title="First team — match week SOP",
            defaults={
                "slug": "matchweek-sop",
                "body": "MD-3 tactical video, MD-2 travel, MD-1 medical checks. GPS vendor pushes daily load snapshots to the ingest endpoint.",
                "tags": "operations,staff",
                "created_by": User.objects.filter(username="staff").first(),
            },
        )

        IntegrationFeed.objects.get_or_create(
            key="official_calendar",
            defaults={"name": "Official calendar", "status": "not_configured"},
        )
        IntegrationFeed.objects.get_or_create(
            key="medical_gps",
            defaults={"name": "Medical / GPS", "status": "not_configured"},
        )

        staff = User.objects.get(username="staff")
        if not DecisionQueueItem.objects.filter(title="Winter shortlist budget band").exists():
            DecisionQueueItem.objects.create(
                title="Winter shortlist budget band",
                description="Approve max total amortisation for three targets pre-agreed with scouting.",
                category="Finance",
                status="pending",
                created_by=staff,
            )
        self.stdout.write(self.style.SUCCESS("Seed complete. president/president123, director/director123, staff/staff123, coach/coach123"))
