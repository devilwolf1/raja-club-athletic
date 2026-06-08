from django.core.management.base import BaseCommand
from core.models import *

import random
from random import randint, uniform


class Command(BaseCommand):

    help = "Seed Raja 2026 data"

    def handle(self, *args, **kwargs):

        # ================= TEAM =================

        team, created = Team.objects.get_or_create(
            name="Raja Club Athletic"
        )

        self.stdout.write(
            self.style.SUCCESS("✅ Raja team created")
        )

        # ================= POSITIONS =================

        positions = [
            "GK",
            "CB",
            "RB",
            "LB",
            "CDM",
            "CM",
            "CAM",
            "RW",
            "LW",
            "ST",
        ]

        position_objects = {}

        for pos in positions:

            obj, _ = Position.objects.get_or_create(
                name=pos
            )

            position_objects[pos] = obj

        self.stdout.write(
            self.style.SUCCESS("✅ Positions created")
        )

        # ================= PLAYERS =================

        players = [

            ("El Mehdi Al Harrar", "GK"),
            ("Khalid Kbiri Alaoui", "GK"),

            ("Badr Benoun", "CB"),
            ("Abdellah Khafifi", "CB"),
            ("Ismail Mokadem", "CB"),

            ("Ayoub El Amloud", "RB"),
            ("Amine Khammas", "LB"),

            ("Hilal Ferdaoussi", "CM"),
            ("Sabir Bougrine", "CAM"),
            ("Aymen Barkok", "CAM"),
            ("Besar Halimi", "CAM"),

            ("Adam Ennaffati", "LW"),
            ("Pape Ousmane Sakho", "LW"),

            ("Mohamed Boulacsout", "RW"),

            ("Mathias Oyewusi", "ST"),
            ("Mohamed Abu Zrayq Sharara", "ST"),
        ]

        created_players = []

        for name, pos in players:

            player, _ = Player.objects.get_or_create(

                name=name,

                defaults={

                    "team": team,

                    "position": position_objects[pos],

                    "age": randint(20, 33),

                    "rating": round(
                        uniform(68, 85),
                        1
                    ),

                    "goals": randint(0, 10),

                    "assists": randint(0, 7),

                    "xg": round(
                        uniform(0.2, 8.5),
                        1
                    ),

                    "market_value": randint(
                        200000,
                        1500000
                    ),
                }
            )

            created_players.append(player)

        self.stdout.write(
            self.style.SUCCESS("✅ Players created")
        )

        # ================= OPPONENT =================

        wydad, _ = Team.objects.get_or_create(
            name="Wydad Athletic Club"
        )

        # ================= MATCH =================

        match = Match.objects.create(

            home_team=team,
            away_team=wydad,

            competition="Botola Pro",

            stadium="Mohammed V Stadium",

            status="live",

            home_score=2,
            away_score=1,

            possession_home=61,
            possession_away=39,

            shots_home=15,
            shots_away=7,

            xg_home=2.4,
            xg_away=0.9,

            match_date="2026-05-08T20:00:00Z",
        )

        self.stdout.write(
            self.style.SUCCESS("✅ Match created")
        )

        # ================= LINEUP =================

        lineup_positions = [

            ("El Mehdi Al Harrar", "88%", "50%"),

            ("Ayoub El Amloud", "72%", "80%"),
            ("Badr Benoun", "72%", "60%"),
            ("Abdellah Khafifi", "72%", "40%"),
            ("Amine Khammas", "72%", "20%"),

            ("Hilal Ferdaoussi", "55%", "50%"),
            ("Sabir Bougrine", "48%", "35%"),
            ("Aymen Barkok", "48%", "65%"),

            ("Adam Ennaffati", "28%", "20%"),
            ("Mathias Oyewusi", "22%", "50%"),
            ("Mohamed Boulacsout", "28%", "80%"),
        ]

        for player_name, top, left in lineup_positions:

            player = Player.objects.get(
                name=player_name
            )

            MatchLineup.objects.create(

                match=match,

                player=player,

                position=player.position.name,

                top=top,
                left=left,
            )

        self.stdout.write(
            self.style.SUCCESS("✅ Tactical lineup created")
        )

        # ================= EVENTS =================

        events = [

            (12, "goal", "Adam Ennaffati"),
            (33, "yellow", "Badr Benoun"),
            (51, "assist", "Sabir Bougrine"),
            (67, "goal", "Mathias Oyewusi"),
            (74, "substitution", "Aymen Barkok"),
        ]

        for minute, event_type, player_name in events:

            player = Player.objects.get(
                name=player_name
            )

            MatchEvent.objects.create(

                match=match,

                player=player,

                minute=minute,

                event_type=event_type,

                description=f"{event_type} by {player_name}",
            )

        self.stdout.write(
            self.style.SUCCESS("✅ Match events created")
        )

        # ================= PASS EVENTS =================

        lineup_players = MatchLineup.objects.filter(
            match=match
        )

        for player_lineup in lineup_players:

            for _ in range(randint(20, 60)):

                PassEvent.objects.create(

                    match=match,

                    player=player_lineup.player,

                    minute=randint(1, 90),

                    start_x=uniform(0, 100),
                    start_y=uniform(0, 100),

                    end_x=uniform(0, 100),
                    end_y=uniform(0, 100),

                    successful=(
                        random.random() > 0.15
                    ),

                    progressive=(
                        random.random() > 0.7
                    ),

                    key_pass=(
                        random.random() > 0.9
                    ),

                    assist=(
                        random.random() > 0.97
                    ),
                )

        self.stdout.write(
            self.style.SUCCESS(
                "✅ Pass events generated"
            )
        )
                # ================= SHOT EVENTS =================

        attackers = Player.objects.filter(
            position__name__in=[
                "ST",
                "LW",
                "RW",
                "CAM",
            ]
        )

        for player in attackers:

            for _ in range(randint(2, 8)):

                ShotEvent.objects.create(

                    match=match,

                    player=player,

                    minute=randint(1, 90),

                    x=uniform(70, 100),
                    y=uniform(15, 85),

                    on_target=(
                        random.random() > 0.4
                    ),

                    goal=(
                        random.random() > 0.82
                    ),

                    body_part=random.choice([
                        "foot",
                        "header",
                    ]),
                )

        self.stdout.write(
            self.style.SUCCESS(
                "✅ Shot events generated"
            )
        )

        self.stdout.write(
            self.style.SUCCESS(
                "🔥 Raja 2026 seed completed successfully"
            )
        )