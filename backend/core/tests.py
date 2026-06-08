from django.test import TestCase
from django.utils import timezone

from core.ai.decision_support import (
    build_coaching_staff_evaluation,
    build_player_hire_recommendation,
)
from core.models import Match, PerformanceStat, Player, Position, Team


class DecisionSupportTests(TestCase):
    def test_coaching_staff_evaluation_retains_good_staff(self):
        team = Team.objects.create(name="Raja Club Athletic", category="senior")
        opponent = Team.objects.create(name="Opponent", category="senior")
        position = Position.objects.create(name="ST", category="attack")

        players = [
            Player.objects.create(
                name=f"Player {idx}",
                team=team,
                position=position,
                age=24,
                rating=82,
                market_value=900000,
            )
            for idx in range(20)
        ]

        for idx in range(3):
            match = Match.objects.create(
                home_team=team,
                away_team=opponent,
                competition="Botola Pro",
                stadium="Mohammed V",
                match_date=timezone.now(),
                status="finished",
                home_score=2,
                away_score=0,
                possession_home=61,
                possession_away=39,
                shots_home=14,
                shots_away=6,
                xg_home=2.1,
                xg_away=0.7,
            )
            for player in players[:11]:
                PerformanceStat.objects.create(
                    player=player,
                    match=match,
                    minutes_played=90,
                    rating=7.5 + idx * 0.1,
                )

        result = build_coaching_staff_evaluation(team.id)

        self.assertEqual(result["decision"], "retain_staff")
        self.assertEqual(result["recruitment_need"], "none")
        self.assertGreaterEqual(result["overall_score"], 76)

    def test_player_hire_recommendation_can_identify_clear_hire(self):
        team = Team.objects.create(name="Raja Club Athletic", category="senior")
        Position.objects.create(name="RW", category="attack")

        result = build_player_hire_recommendation(
            {
                "name": "High Upside Winger",
                "club": "Target Club",
                "age": 22,
                "position": "RW",
                "rating": 86,
                "market_value": 1800000,
                "goals": 10,
                "assists": 8,
                "xg": 7.5,
            },
            team_id=team.id,
        )

        self.assertTrue(result["deserves_to_be_hired"])
        self.assertIn(result["decision"], {"hire", "hire_if_terms_good"})
        self.assertGreaterEqual(result["fit_score"], 65)
