from django.core.management.base import BaseCommand

from core.models import TransferTarget


TARGETS = [
    {
        "name": "Youssef El Amrani",
        "club": "FUS Rabat",
        "age": 21,
        "position": "CM",
        "rating": 84,
        "market_value": 2_500_000,
        "goals": 4,
        "assists": 7,
        "xg": 3.8,
    },
    {
        "name": "Hamza Ait",
        "club": "RS Berkane",
        "age": 24,
        "position": "RW",
        "rating": 86,
        "market_value": 3_100_000,
        "goals": 9,
        "assists": 6,
        "xg": 7.4,
    },
    {
        "name": "Mehdi Benali",
        "club": "Wydad AC",
        "age": 22,
        "position": "LB",
        "rating": 82,
        "market_value": 4_200_000,
        "goals": 1,
        "assists": 5,
        "xg": 1.2,
    },
]


class Command(BaseCommand):
    help = "Seed external scouting transfer targets for the recruitment workspace"

    def handle(self, *args, **options):
        created = 0
        for row in TARGETS:
            _, was_created = TransferTarget.objects.update_or_create(
                name=row["name"],
                defaults=row,
            )
            if was_created:
                created += 1
        self.stdout.write(
            self.style.SUCCESS(f"Transfer targets ready ({created} new, {len(TARGETS)} total).")
        )
