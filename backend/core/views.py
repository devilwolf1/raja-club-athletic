import math
import random

from django.db.models import Avg, Sum
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.ai.decision_support import (
    build_coaching_staff_evaluation,
    build_player_hire_recommendation,
    build_player_hire_recommendation_from_model,
    find_default_team_id,
)
from core.ai.player_rating import calculate_player_rating

from .audit_util import log_audit
from .models import (
    AttackerStats,
    DefenderStats,
    FormationPosition,
    LiveMatchEvent,
    Match,
    MatchEvent,
    MatchLineup,
    MidfielderStats,
    PassEvent,
    PerformanceStat,
    Player,
    Position,
    PressingStat,
    ShotEvent,
    Team,
    Transfer,
    TransferTarget,
)
from .permissions import CanMutateSquad, IsAuthenticatedReadOnlyForCoach
from .serializers import (
    MatchEventSerializer,
    MatchLineupSerializer,
    MatchSerializer,
    PerformanceStatSerializer,
    PlayerSerializer,
    PositionSerializer,
    TeamSerializer,
    TransferTargetSerializer,
)


def _gather_player_rating_stats(player):
    """Aggregate latest match performance + role stats for AI rating."""
    performance = PerformanceStat.objects.filter(player=player).order_by("-id").first()
    attacking = midfield = pressing = defender = None
    if performance:
        attacking = AttackerStats.objects.filter(performance=performance).first()
        midfield = MidfielderStats.objects.filter(performance=performance).first()
        pressing = PressingStat.objects.filter(performance=performance).first()
        defender = DefenderStats.objects.filter(performance=performance).first()

    return {
        "goals": player.goals or getattr(attacking, "goals", 0) or 0,
        "assists": player.assists or getattr(midfield, "assists", 0) or getattr(attacking, "assists", 0) or 0,
        "xg": player.xg or getattr(attacking, "xg", 0) or 0,
        "pass_accuracy": getattr(midfield, "pass_accuracy", 0) or 0,
        "pressures": getattr(pressing, "pressures", 0) or 0,
        "progressive_passes": getattr(midfield, "key_passes", 0) or 0,
        "tackles": getattr(defender, "tackles", 0) or 0,
        "interceptions": getattr(defender, "interceptions", 0) or 0,
    }

# -----------------------
# VIEWSETS
# -----------------------
class PlayerViewSet(viewsets.ModelViewSet):
    queryset = Player.objects.all()
    serializer_class = PlayerSerializer
    permission_classes = [IsAuthenticated, CanMutateSquad]

    def perform_create(self, serializer):
        player = serializer.save()
        log_audit(self.request, "player.create", "Player", player.id, {"name": player.name})

    def perform_update(self, serializer):
        player = serializer.save()
        log_audit(self.request, "player.update", "Player", player.id, {"name": player.name})

    def perform_destroy(self, instance):
        pid, name = instance.id, instance.name
        instance.delete()
        log_audit(self.request, "player.delete", "Player", pid, {"name": name})


class TransferTargetViewSet(viewsets.ModelViewSet):
    queryset = TransferTarget.objects.all()
    serializer_class = TransferTargetSerializer
    permission_classes = [IsAuthenticated, IsAuthenticatedReadOnlyForCoach]

    def perform_create(self, serializer):
        target = serializer.save()
        log_audit(self.request, "transfer_target.create", "TransferTarget", target.id, {"name": target.name})

    def perform_update(self, serializer):
        target = serializer.save()
        log_audit(self.request, "transfer_target.update", "TransferTarget", target.id, {"name": target.name})

    def perform_destroy(self, instance):
        tid, name = instance.id, instance.name
        instance.delete()
        log_audit(self.request, "transfer_target.delete", "TransferTarget", tid, {"name": name})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teams_list(request):
    return Response(TeamSerializer(Team.objects.all(), many=True).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def positions_list(request):
    return Response(PositionSerializer(Position.objects.all(), many=True).data)


# -----------------------
# MATCH
# -----------------------
@api_view(['POST'])
@permission_classes([IsAuthenticated, CanMutateSquad])
def create_match(request):
    serializer = MatchSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors)


# -----------------------
# PERFORMANCE
# -----------------------
@api_view(['POST'])
@permission_classes([IsAuthenticated, CanMutateSquad])
def create_performance(request):
    serializer = PerformanceStatSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors)


# -----------------------
# DASHBOARD
# -----------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request, team_id):

    performances = PerformanceStat.objects.filter(player__team_id=team_id)
    attackers = AttackerStats.objects.filter(performance__player__team_id=team_id)
    midfielders = MidfielderStats.objects.filter(performance__player__team_id=team_id)
    pressing = PressingStat.objects.filter(performance__player__team_id=team_id)
    squad = Player.objects.filter(team_id=team_id)

    total_goals = attackers.aggregate(Sum('goals'))['goals__sum']
    if total_goals is None:
        total_goals = squad.aggregate(Sum('goals'))['goals__sum'] or 0

    total_xg = attackers.aggregate(Sum('xg'))['xg__sum']
    if total_xg is None:
        total_xg = squad.aggregate(Sum('xg'))['xg__sum'] or 0

    avg_rating = performances.aggregate(Avg('rating'))['rating__avg']
    if avg_rating is None:
        avg_rating = squad.aggregate(Avg('rating'))['rating__avg'] or 0

    avg_pass_accuracy = midfielders.aggregate(Avg('pass_accuracy'))['pass_accuracy__avg']
    if avg_pass_accuracy is None:
        # Estimate from squad rating when match-level passing stats are missing
        avg_pass_accuracy = min(95.0, max(72.0, float(avg_rating) * 10.5)) if avg_rating else 0

    total_pressures = pressing.aggregate(Sum('pressures'))['pressures__sum'] or 0

    dominance = (
        total_goals * 3 +
        total_xg * 2 +
        float(avg_rating) * 5 +
        float(avg_pass_accuracy) +
        total_pressures * 0.1
    )

    return Response({
        "goals": total_goals,
        "xg": round(float(total_xg), 2),
        "avg_rating": round(float(avg_rating), 2),
        "pass_accuracy": round(float(avg_pass_accuracy), 2),
        "pressures": total_pressures,
        "dominance_score": round(dominance, 2),
        "squad_size": squad.count(),
        "data_source": "performance_stats" if performances.exists() else "squad_aggregates",
    })

# -----------------------
# PLAYER PROFILE
# -----------------------
@api_view(['GET'])
def player_profile(request, player_id):

    performances = PerformanceStat.objects.filter(player_id=player_id)
    attackers = AttackerStats.objects.filter(performance__player_id=player_id)
    midfielders = MidfielderStats.objects.filter(performance__player_id=player_id)

    return Response({
        "goals": attackers.aggregate(Sum('goals'))['goals__sum'] or 0,
        "assists": midfielders.aggregate(Sum('assists'))['assists__sum'] or 0,
        "rating": performances.aggregate(Avg('rating'))['rating__avg'] or 0,
    })


# -----------------------
# HEATMAP
# -----------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def heatmap(request, player_id):
    stats = PerformanceStat.objects.filter(player_id=player_id)

    data = []
    for stat in stats:
        for _ in range(stat.sprint_count):
            data.append({
                "x": random.randint(5, 95),
                "y": random.randint(5, 95)
            })

    return Response({"simulated": True, "points": data})


# -----------------------
# FORMATION
# -----------------------
@api_view(['GET'])
def formation(request, team_id):

    positions = FormationPosition.objects.filter(player__team_id=team_id)

    data = [{
        "id": p.player.id,
        "name": p.player.name,
        "top": p.top,
        "left": p.left,
    } for p in positions]

    if not data:
        players = Player.objects.filter(team_id=team_id)[:11]

        default = [
            ("10%", "50%"),
            ("25%", "20%"),
            ("25%", "80%"),
            ("45%", "30%"),
            ("45%", "70%"),
            ("70%", "10%"),
            ("70%", "35%"),
            ("70%", "65%"),
            ("70%", "90%"),
            ("90%", "50%"),
        ]

        for i, p in enumerate(players):
            data.append({
                "id": p.id,
                "name": p.name,
                "top": default[i][0],
                "left": default[i][1],
            })

    return Response(data)


# -----------------------
# SAVE FORMATION
# -----------------------
@api_view(['POST'])
@permission_classes([IsAuthenticated, CanMutateSquad])
def save_formation(request):
    FormationPosition.objects.all().delete()

    for p in request.data:
        FormationPosition.objects.create(
            player_id=p["id"],
            top=p["top"],
            left=p["left"]
        )

    log_audit(request, "formation.save", "Formation", "", {"positions": len(request.data)})
    return Response({"message": "Saved"})


# -----------------------
# TRANSFER
# -----------------------
@api_view(['POST'])
@permission_classes([IsAuthenticated, CanMutateSquad])
def buy_player(request, transfer_id):
    transfer = Transfer.objects.get(id=transfer_id)
    transfer.player.team = transfer.to_team
    transfer.player.save()
    log_audit(request, "transfer.complete", "Transfer", transfer_id, {
        "player": transfer.player.name,
        "to_team": transfer.to_team_id,
    })
    return Response({"message": "Transfer completed"})


class MatchViewSet(viewsets.ModelViewSet):
    queryset = Match.objects.all().order_by('-match_date')
    serializer_class = MatchSerializer
    permission_classes = [IsAuthenticated, CanMutateSquad]


class MatchLineupViewSet(viewsets.ModelViewSet):
    queryset = MatchLineup.objects.all()
    serializer_class = MatchLineupSerializer
    permission_classes = [IsAuthenticated, CanMutateSquad]


class MatchEventViewSet(viewsets.ModelViewSet):
    queryset = MatchEvent.objects.all()
    serializer_class = MatchEventSerializer
    permission_classes = [IsAuthenticated, CanMutateSquad]


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def performances_list(request):
    team_id = request.query_params.get("team_id", 1)
    qs = (
        PerformanceStat.objects.filter(player__team_id=team_id)
        .select_related("player", "match")
        .order_by("-id")[:50]
    )
    if qs.exists():
        return Response([
            {
                "id": p.id,
                "player_name": p.player.name,
                "rating": p.rating,
                "minutes_played": p.minutes_played,
                "match_id": p.match_id,
            }
            for p in qs
        ])

    # Fallback: squad ratings when no match performance rows exist (e.g. after seed_raja)
    players = Player.objects.filter(team_id=team_id).order_by("-rating")[:12]
    return Response([
        {
            "id": p.id,
            "player_name": p.name,
            "rating": p.rating,
            "minutes_played": 0,
            "match_id": None,
        }
        for p in players
    ])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def top_scorers(request):
    team_id = request.query_params.get("team_id", 1)
    players = Player.objects.filter(team_id=team_id).order_by("-goals", "-assists")[:10]
    return Response([
        {
            "performance__player__name": p.name,
            "total_goals": p.goals,
            "player_id": p.id,
            "assists": p.assists,
        }
        for p in players
    ])


@api_view(["GET"])
def ai_recommendation(request):

    recommendations = [

        {
            "title": "Pressing Intensity",
            "message":
                "Raja should increase midfield compactness during high pressing phases.",
            "level": "high",
        },

        {
            "title": "Transition Alert",
            "message":
                "Defensive transition speed is too slow after possession loss.",
            "level": "medium",
        },

        {
            "title": "Attack Focus",
            "message":
                "Most dangerous attacks are created from the left half-space.",
            "level": "high",
        },

        {
            "title": "Passing Network",
            "message":
                "Central progression efficiency dropped after the 60th minute.",
            "level": "medium",
        },

    ]

    return Response({
        "simulated": True,
        "items": random.sample(recommendations, 3),
    })

@api_view(["GET"])
def ai_match_analysis(request, match_id):

    try:

        match = Match.objects.get(id=match_id)

        analysis = []

        # POSSESSION ANALYSIS
        if match.possession_home > 60:

            analysis.append({
                "title": "Possession Control",
                "message":
                    "Raja dominated possession phases and controlled midfield rhythm.",

                "level": "high",
            })

        else:

            analysis.append({
                "title": "Possession Alert",
                "message":
                    "Midfield control dropped below optimal tactical levels.",

                "level": "medium",
            })

        # PRESSING ANALYSIS
        if match.shots_home > match.shots_away:

            analysis.append({
                "title": "Pressing Efficiency",
                "message":
                    "High pressing sequences generated strong attacking pressure.",

                "level": "high",
            })

        else:

            analysis.append({
                "title": "Pressing Weakness",
                "message":
                    "Pressing intensity was insufficient during transitions.",

                "level": "medium",
            })

        # xG ANALYSIS
        if match.xg_home > match.xg_away:

            analysis.append({
                "title": "Chance Creation",
                "message":
                    "Raja generated higher quality scoring opportunities.",

                "level": "high",
            })

        else:

            analysis.append({
                "title": "Chance Creation Warning",
                "message":
                    "Attacking sequences lacked dangerous final-third progression.",

                "level": "medium",
            })

        # DEFENSIVE ANALYSIS
        if match.away_score >= 2:

            analysis.append({
                "title": "Defensive Vulnerability",
                "message":
                    "Defensive compactness decreased during recovery phases.",

                "level": "high",
            })

        return Response(analysis)

    except Match.DoesNotExist:

        return Response({
            "error": "Match not found"
        }, status=404)


@api_view(["GET"])
def ai_player_ratings(request, match_id):

    try:

        lineups = MatchLineup.objects.filter(
            match_id=match_id
        )

        ratings = []

        for lineup in lineups:

            player = lineup.player

            score = 6.0

            # GOALS
            score += player.goals * 0.4

            # ASSISTS
            score += player.assists * 0.3

            # xG
            score += player.xg * 0.2

            # Simulated match-to-match variance (replace with match stats when available)
            score += random.uniform(0, 1.5)

            # LIMIT
            if score > 10:
                score = 10

            ratings.append({

                "player": player.name,

                "position": player.position.name if player.position else "—",

                "rating": round(score, 1),
            })

        ratings = sorted(
            ratings,

            key=lambda x: x["rating"],

            reverse=True
        )

        return Response({"simulated": True, "partially_simulated": True, "ratings": ratings})

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)

@api_view(["GET"])
def passing_network(request, match_id):

    try:

        passes = PassEvent.objects.filter(
            match_id=match_id,
            successful=True
        )

        connections = {}

        for p in passes:

            key = p.player.name

            if key not in connections:

                connections[key] = {
                    "player": p.player.name,
                    "passes": 0,
                    "progressive": 0,
                    "key_passes": 0,
                }

            connections[key]["passes"] += 1

            if p.progressive:
                connections[key]["progressive"] += 1

            if p.key_pass:
                connections[key]["key_passes"] += 1

        return Response(
            list(connections.values())
        )

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


@api_view(["GET"])
def player_heatmap(request, player_id):

    try:

        passes = PassEvent.objects.filter(
            player_id=player_id
        )

        heatmap = []

        for p in passes:

            heatmap.append({
                "x": p.start_x,
                "y": p.start_y,
            })

        return Response(heatmap)

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


@api_view(["GET"])
def xg_analysis(request, match_id):

    try:

        shots = ShotEvent.objects.filter(
            match_id=match_id
        )

        results = []

        total_xg = 0

        for shot in shots:

            # DISTANCE TO GOAL
            dx = 100 - shot.x
            dy = abs(50 - shot.y)

            distance = math.sqrt(
                dx**2 + dy**2
            )

            # SIMPLE xG MODEL
            xg = max(
                0.01,
                1 - (distance / 100)
            )

            # HEADER PENALTY
            if shot.body_part == "header":
                xg *= 0.7

            # ON TARGET BONUS
            if shot.on_target:
                xg *= 1.2

            # LIMIT
            xg = round(min(xg, 0.95), 2)

            total_xg += xg

            results.append({

                "player": shot.player.name,

                "x": shot.x,
                "y": shot.y,

                "goal": shot.goal,

                "xg": xg,
            })

        return Response({

            "total_xg": round(total_xg, 2),

            "shots": results,
        })

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


@api_view(["GET"])
def tactical_metrics(request, match_id):

    try:

        passes = PassEvent.objects.filter(
            match_id=match_id
        )

        shots = ShotEvent.objects.filter(
            match_id=match_id
        )

        total_passes = passes.count()

        progressive_passes = passes.filter(
            progressive=True
        ).count()

        key_passes = passes.filter(
            key_pass=True
        ).count()

        successful_passes = passes.filter(
            successful=True
        ).count()

        attacking_actions = passes.filter(
            start_x__gte=70
        ).count()

        defensive_actions = passes.filter(
            start_x__lte=35
        ).count()

        field_tilt = 0

        if defensive_actions > 0:

            field_tilt = round(
                attacking_actions /
                defensive_actions,
                2
            )

        possession_score = round(
            (
                successful_passes /
                max(total_passes, 1)
            ) * 100,
            1
        )

        ppda = round(
            total_passes /
            max(defensive_actions, 1),
            2
        )

        total_xg = 0

        for shot in shots:

            dx = 100 - shot.x
            dy = abs(50 - shot.y)

            distance = math.sqrt(
                dx**2 + dy**2
            )

            xg = max(
                0.01,
                1 - (distance / 100)
            )

            total_xg += xg

        return Response({

            "total_passes":
                total_passes,

            "successful_passes":
                successful_passes,

            "progressive_passes":
                progressive_passes,

            "key_passes":
                key_passes,

            "field_tilt":
                field_tilt,

            "ppda":
                ppda,

            "possession_score":
                possession_score,

            "total_xg":
                round(total_xg, 2),
        })

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


@api_view(["GET"])
def ai_player_rating(request, player_id):

    try:

        player = Player.objects.get(id=player_id)
        stats = _gather_player_rating_stats(player)
        rating = calculate_player_rating(stats)

        return Response({

            "player":
                player.name,

            "rating":
                rating,

            "stats":
                stats,
        })

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


def _optional_int(value):
    if value in (None, ""):
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ai_coaching_staff_evaluation(request, team_id):

    try:
        from .audit_util import log_audit

        payload = build_coaching_staff_evaluation(team_id)
        log_audit(request, "ai.coaching_staff_evaluation", "Team", team_id, {
            "decision": payload.get("decision"),
            "overall_score": payload.get("overall_score"),
        })
        return Response(payload)

    except Team.DoesNotExist:

        return Response({
            "error": "Team not found"
        }, status=404)

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def ai_player_hire_recommendation(request, player_id=None):

    team_id = _optional_int(
        request.query_params.get("team_id") or
        request.data.get("team_id") or
        find_default_team_id()
    )

    try:

        if request.method == "GET":

            if player_id is None:

                return Response({
                    "error": "player_id required"
                }, status=400)

            result = build_player_hire_recommendation_from_model(
                player_id,
                team_id=team_id
            )
            from .audit_util import log_audit
            log_audit(request, "ai.player_hire_recommendation", "Player", player_id, {
                "decision": result.get("decision"),
                "fit_score": result.get("fit_score"),
            })
            return Response(result)

        candidate = {
            "name": request.data.get("name"),
            "club": request.data.get("club"),
            "age": request.data.get("age"),
            "position": request.data.get("position"),
            "position_name": request.data.get("position_name"),
            "rating": request.data.get("rating"),
            "market_value": request.data.get("market_value"),
            "goals": request.data.get("goals"),
            "assists": request.data.get("assists"),
            "xg": request.data.get("xg"),
        }

        result = build_player_hire_recommendation(candidate, team_id=team_id)
        from .audit_util import log_audit
        log_audit(request, "ai.player_hire_recommendation", "Player", candidate.get("name"), {
            "decision": result.get("decision"),
            "fit_score": result.get("fit_score"),
        })
        return Response(result)

    except Player.DoesNotExist:

        return Response({
            "error": "Player not found"
        }, status=404)

    except Exception as e:

        return Response({
            "error": str(e)
        }, status=400)

@api_view(["GET"])
def live_match_events(request, match_id):

    events = LiveMatchEvent.objects.filter(
        match_id=match_id
    ).order_by("-minute")

    data = []

    for event in events:

        data.append({

            "id": event.id,

            "minute": event.minute,

            "team": event.team.name,

            "player_name":
                event.player_name,

            "event_type":
                event.event_type,

            "description":
                event.description,
        })

    return Response(data)


@api_view(["GET"])
def live_player_ratings(request, match_id):

    players = Player.objects.all()[:11]

    data = []

    for player in players:

        rating = round(
            random.uniform(5.8, 9.5),
            1
        )

        data.append({

            "id": player.id,

            "name": player.name,

            "position":
                player.position.name if player.position else "—",

            "rating": rating,

            "passes":
                random.randint(10, 95),

            "shots":
                random.randint(0, 8),

            "xg":
                round(
                    random.uniform(0, 1.8),
                    2
                ),

            "pressures":
                random.randint(1, 30),
        })

    return Response({"simulated": True, "players": data})
