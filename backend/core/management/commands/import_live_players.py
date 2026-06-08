from django.core.management.base import BaseCommand

from core.models import (
    Player,
    Team,
    Position,
)

from core.services.football_api import (
    get_team_players
)


class Command(BaseCommand):

    help = "Import live players"

    def handle(self, *args, **kwargs):

        # Raja ID from football-data.org
        TEAM_ID = 4898

        data = get_team_players(
            TEAM_ID
        )

        squad = data.get("squad", [])

        team, _ = Team.objects.get_or_create(
            name="Raja Club Athletic"
        )

        imported = 0

        for item in squad:

            name = item.get("name")

            position_name = (
                item.get("position")
                or "Unknown"
            )

            nationality = (
                item.get("nationality")
                or "Unknown"
            )

            age = 22

            position, _ = (
                Position.objects.get_or_create(
                    name=position_name
                )
            )

            Player.objects.get_or_create(

                name=name,

                defaults={

                    "team": team,

                    "position": position,

                    "age": age,

                    "nationality":
                        nationality,

                    "shirt_number": 0,
                }
            )

            imported += 1

        self.stdout.write(

            self.style.SUCCESS(

                f"✅ {imported} players imported"
            )
        )