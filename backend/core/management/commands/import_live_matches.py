from django.core.management.base import BaseCommand

from core.models import Match, Team

from core.services.football_api import (
    get_matches
)


class Command(BaseCommand):

    help = "Import live matches"

    def handle(self, *args, **kwargs):

        data = get_matches()

        matches = data.get("matches", [])

        imported = 0

        for item in matches:

            home_name = (
                item["homeTeam"]["name"]
            )

            away_name = (
                item["awayTeam"]["name"]
            )

            competition = (
                item["competition"]["name"]
            )

            status = item["status"]

            match_date = item["utcDate"]

            home_score = (
                item["score"]["fullTime"]["home"]
                or 0
            )

            away_score = (
                item["score"]["fullTime"]["away"]
                or 0
            )

            home_team, _ = (
                Team.objects.get_or_create(
                    name=home_name
                )
            )

            away_team, _ = (
                Team.objects.get_or_create(
                    name=away_name
                )
            )

            Match.objects.get_or_create(

                home_team=home_team,

                away_team=away_team,

                competition=competition,

                status=status,

                home_score=home_score,

                away_score=away_score,

                match_date=match_date,

                defaults={
                    "stadium":
                        "Unknown Stadium"
                }
            )

            imported += 1

        self.stdout.write(

            self.style.SUCCESS(

                f"✅ {imported} live matches imported"
            )
        )