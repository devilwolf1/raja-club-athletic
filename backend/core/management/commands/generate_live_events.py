import random

from django.core.management.base import (
    BaseCommand
)

from core.models import (
    Match,
    LiveMatchEvent,
    Team,
)


EVENTS = [

    "goal",

    "yellow",

    "shot",

    "corner",

    "substitution",
]


PLAYERS = [

    "Bougrine",
    "Zrida",
    "Boulacsout",
    "Najari",
    "Hadraf",
]


class Command(BaseCommand):

    help = "Generate live events"

    def handle(self, *args, **kwargs):

        matches = Match.objects.all()

        for match in matches:

            event = random.choice(EVENTS)

            player = random.choice(PLAYERS)

            team = random.choice([
                match.home_team,
                match.away_team
            ])

            minute = random.randint(1, 90)

            LiveMatchEvent.objects.create(

                match=match,

                minute=minute,

                team=team,

                player_name=player,

                event_type=event,

                description=
                    f"{player} "
                    f"performed {event}"
            )

        self.stdout.write(

            self.style.SUCCESS(

                "⚡ Live events generated"
            )
        )