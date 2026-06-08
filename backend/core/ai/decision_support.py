from django.db.models import Avg, Q, Sum

from core.models import (
    AttackerStats,
    Match,
    PassEvent,
    PerformanceStat,
    Player,
    ShotEvent,
    Team,
)


def _clamp(value, low=0.0, high=100.0):
    return max(low, min(high, value))


def _safe_float(value, default=0.0):
    try:
        if value in (None, ""):
            return default
        return float(value)
    except (TypeError, ValueError):
        return default


def _safe_int(value, default=0):
    try:
        if value in (None, ""):
            return default
        return int(float(value))
    except (TypeError, ValueError):
        return default


def _score_from_rating(value):
    rating = _safe_float(value, None)
    if rating is None:
        return None
    if rating <= 10:
        return _clamp((rating - 5.0) * 20)
    return _clamp(rating)


def _tone(score):
    if score is None:
        return "warn"
    if score >= 70:
        return "ok"
    if score >= 50:
        return "warn"
    return "risk"


def _status(score):
    if score is None:
        return "Missing data"
    if score >= 70:
        return "Strong"
    if score >= 50:
        return "Needs review"
    return "Risk"


def _weighted_score(parts):
    available = [(score, weight) for score, weight in parts if score is not None]
    if not available:
        return 0.0
    total_weight = sum(weight for _, weight in available)
    return sum(score * weight for score, weight in available) / total_weight


def _round_score(value):
    return round(_clamp(value), 1)


def _team_matches(team_id):
    return Match.objects.filter(Q(home_team_id=team_id) | Q(away_team_id=team_id))


def _match_side(match, team_id):
    is_home = match.home_team_id == team_id
    return {
        "goals_for": match.home_score if is_home else match.away_score,
        "goals_against": match.away_score if is_home else match.home_score,
        "xg_for": _safe_float(match.xg_home if is_home else match.xg_away),
        "xg_against": _safe_float(match.xg_away if is_home else match.xg_home),
        "possession": _safe_float(match.possession_home if is_home else match.possession_away, 50),
        "shots_for": _safe_int(match.shots_home if is_home else match.shots_away),
        "shots_against": _safe_int(match.shots_away if is_home else match.shots_home),
    }


def build_coaching_staff_evaluation(team_id):
    team = Team.objects.get(pk=team_id)
    matches = _team_matches(team_id)
    evaluated_matches = matches.exclude(status="upcoming")
    if not evaluated_matches.exists():
        evaluated_matches = matches

    roster_count = Player.objects.filter(team_id=team_id).count()
    performances = PerformanceStat.objects.filter(player__team_id=team_id)
    performance_count = performances.count()
    avg_performance_rating = performances.aggregate(value=Avg("rating"))["value"]
    avg_player_file_rating = Player.objects.filter(team_id=team_id).aggregate(value=Avg("rating"))["value"]
    player_form_score = _score_from_rating(avg_performance_rating)
    if player_form_score is None:
        player_form_score = _score_from_rating(avg_player_file_rating)

    points = 0
    wins = 0
    draws = 0
    losses = 0
    goal_diffs = []
    xg_diffs = []
    possessions = []
    shot_shares = []

    for match in evaluated_matches:
        side = _match_side(match, team_id)
        goal_diff = side["goals_for"] - side["goals_against"]
        xg_diff = side["xg_for"] - side["xg_against"]
        total_shots = side["shots_for"] + side["shots_against"]
        shot_share = side["shots_for"] / total_shots if total_shots else 0.5

        goal_diffs.append(goal_diff)
        xg_diffs.append(xg_diff)
        possessions.append(side["possession"])
        shot_shares.append(shot_share * 100)

        if goal_diff > 0:
            points += 3
            wins += 1
        elif goal_diff == 0:
            points += 1
            draws += 1
        else:
            losses += 1

    match_count = evaluated_matches.count()
    points_per_match = points / match_count if match_count else None
    avg_goal_diff = sum(goal_diffs) / match_count if match_count else None
    avg_xg_diff = sum(xg_diffs) / match_count if match_count else None
    avg_possession = sum(possessions) / match_count if match_count else None
    avg_shot_share = sum(shot_shares) / match_count if match_count else None

    results_score = _clamp((points_per_match / 3) * 100) if points_per_match is not None else None
    goal_diff_score = _clamp(50 + (avg_goal_diff or 0) * 20) if avg_goal_diff is not None else None
    xg_score = _clamp(50 + (avg_xg_diff or 0) * 25) if avg_xg_diff is not None else None
    tactical_score = None
    if avg_possession is not None and avg_shot_share is not None:
        tactical_score = _clamp((avg_possession * 0.45) + (avg_shot_share * 0.55))
    squad_depth_score = _clamp((roster_count / 24) * 100)

    event_quality = 0
    match_ids = list(matches.values_list("id", flat=True))
    if match_ids:
        if PassEvent.objects.filter(match_id__in=match_ids).exists():
            event_quality += 10
        if ShotEvent.objects.filter(match_id__in=match_ids).exists():
            event_quality += 10

    data_quality = 0
    if roster_count:
        data_quality += 20
    if match_count:
        data_quality += 30
    if performance_count:
        data_quality += 25
    data_quality += event_quality
    if matches.count() >= 3:
        data_quality += 15
    data_quality = _clamp(data_quality)

    overall_score = _round_score(
        _weighted_score(
            [
                (results_score, 0.28),
                (xg_score, 0.2),
                (goal_diff_score, 0.1),
                (player_form_score, 0.15),
                (tactical_score, 0.14),
                (squad_depth_score, 0.05),
                (data_quality, 0.08),
            ]
        )
    )

    if match_count < 3 or data_quality < 45:
        decision = "monitor_first"
        recommendation = "Do not make a major staff change yet. Add more match, event, and performance data first."
        recruitment_need = "insufficient_data"
    elif overall_score >= 76:
        decision = "retain_staff"
        recommendation = "Current coaching staff is performing well. No staff recruitment is required now."
        recruitment_need = "none"
    elif overall_score >= 62:
        decision = "retain_with_support"
        recommendation = "Keep the staff, but recruit targeted support for the weakest area."
        recruitment_need = "targeted_support"
    elif overall_score >= 48:
        decision = "probation_and_recruit"
        recommendation = "Put the staff under KPI review and recruit specialist help immediately."
        recruitment_need = "specialist_support"
    else:
        decision = "open_staff_recruitment"
        recommendation = "Open a staff recruitment process while reviewing the current technical project."
        recruitment_need = "senior_staff_review"

    kpis = {
        "matches_evaluated": match_count,
        "record": {"wins": wins, "draws": draws, "losses": losses},
        "points_per_match": round(points_per_match, 2) if points_per_match is not None else None,
        "avg_goal_difference": round(avg_goal_diff, 2) if avg_goal_diff is not None else None,
        "avg_xg_difference": round(avg_xg_diff, 2) if avg_xg_diff is not None else None,
        "avg_possession": round(avg_possession, 1) if avg_possession is not None else None,
        "avg_shot_share": round(avg_shot_share, 1) if avg_shot_share is not None else None,
        "avg_player_rating": round(avg_performance_rating or avg_player_file_rating or 0, 2),
        "roster_count": roster_count,
        "performance_records": performance_count,
        "data_quality": _round_score(data_quality),
    }

    score_breakdown = {
        "results": _round_score(results_score or 0) if results_score is not None else None,
        "xg_control": _round_score(xg_score or 0) if xg_score is not None else None,
        "goal_difference": _round_score(goal_diff_score or 0) if goal_diff_score is not None else None,
        "player_form": _round_score(player_form_score or 0) if player_form_score is not None else None,
        "tactical_control": _round_score(tactical_score or 0) if tactical_score is not None else None,
        "squad_depth": _round_score(squad_depth_score),
        "data_quality": _round_score(data_quality),
    }

    signals = [
        {
            "title": "Results output",
            "status": _status(results_score),
            "tone": _tone(results_score),
            "score": _round_score(results_score or 0) if results_score is not None else None,
            "detail": "Points per match measures whether the staff is converting performance into results.",
        },
        {
            "title": "Chance control",
            "status": _status(xg_score),
            "tone": _tone(xg_score),
            "score": _round_score(xg_score or 0) if xg_score is not None else None,
            "detail": "xG difference checks whether the team is creating better chances than opponents.",
        },
        {
            "title": "Tactical control",
            "status": _status(tactical_score),
            "tone": _tone(tactical_score),
            "score": _round_score(tactical_score or 0) if tactical_score is not None else None,
            "detail": "Possession and shot share estimate whether match plans are controlling territory.",
        },
        {
            "title": "Player form",
            "status": _status(player_form_score),
            "tone": _tone(player_form_score),
            "score": _round_score(player_form_score or 0) if player_form_score is not None else None,
            "detail": "Average ratings show whether individual players are improving under the staff.",
        },
        {
            "title": "Data reliability",
            "status": _status(data_quality),
            "tone": _tone(data_quality),
            "score": _round_score(data_quality),
            "detail": "Low data quality should reduce confidence before hiring or replacing staff.",
        },
    ]

    weakest = sorted(
        ((name, score) for name, score in score_breakdown.items() if score is not None),
        key=lambda item: item[1],
    )[:2]
    actions = []
    weak_names = {name for name, _ in weakest}
    if "xg_control" in weak_names or "tactical_control" in weak_names:
        actions.append("Recruit or assign a tactical analyst focused on chance creation, rest defense, and set pieces.")
    if "player_form" in weak_names:
        actions.append("Add an individual development coach or performance specialist for player progression.")
    if "results" in weak_names:
        actions.append("Set a 5-match KPI review: points, xG difference, game-state management, and substitutions.")
    if data_quality < 60:
        actions.append("Improve data collection: match events, player ratings, GPS load, and medical availability.")
    if not actions:
        actions.append("Keep current staff structure and review again after the next competitive block.")

    return {
        "team": {"id": team.id, "name": team.name},
        "overall_score": overall_score,
        "grade": _status(overall_score),
        "decision": decision,
        "recommendation": recommendation,
        "recruitment_need": recruitment_need,
        "confidence": round(_clamp(data_quality, 20, 95) / 100, 2),
        "kpis": kpis,
        "score_breakdown": score_breakdown,
        "signals": signals,
        "actions": actions,
    }


def _age_curve_score(age):
    if age <= 18:
        return 68
    if age <= 23:
        return 92
    if age <= 27:
        return 85
    if age <= 30:
        return 70
    if age <= 33:
        return 48
    return 35


def _position_need_score(team_id, position_name):
    if not team_id or not position_name:
        return 65
    count = Player.objects.filter(team_id=team_id, position__name__iexact=position_name).count()
    if count <= 1:
        return 88
    if count == 2:
        return 72
    if count == 3:
        return 58
    return 45


def _value_score(market_value, rating_score):
    value = _safe_float(market_value)
    if value <= 0:
        return 55
    expected_value = 200000 + (rating_score * 25000)
    ratio = value / max(expected_value, 1)
    if ratio <= 0.75:
        return 90
    if ratio <= 1.0:
        return 78
    if ratio <= 1.4:
        return 62
    if ratio <= 1.9:
        return 46
    return 30


def _production_score(candidate):
    goals = _safe_float(candidate.get("goals"))
    assists = _safe_float(candidate.get("assists"))
    xg = _safe_float(candidate.get("xg"))
    if goals == 0 and assists == 0 and xg == 0:
        return 50
    return _clamp(42 + goals * 3 + assists * 4 + xg * 3)


def _data_quality_for_candidate(candidate):
    checks = [
        candidate.get("name"),
        candidate.get("age"),
        candidate.get("position") or candidate.get("position_name"),
        candidate.get("rating"),
        candidate.get("market_value"),
        candidate.get("goals"),
        candidate.get("assists"),
        candidate.get("xg"),
    ]
    return _round_score((sum(1 for value in checks if value not in (None, "")) / len(checks)) * 100)


def build_player_hire_recommendation(candidate, team_id=None):
    position_name = candidate.get("position") or candidate.get("position_name") or ""
    age = _safe_int(candidate.get("age"), 24)
    rating_score = _score_from_rating(candidate.get("rating"))
    if rating_score is None:
        rating_score = 50
    market_value = _safe_float(candidate.get("market_value"))

    age_score = _age_curve_score(age)
    production_score = _production_score(candidate)
    value_score = _value_score(market_value, rating_score)
    position_score = _position_need_score(team_id, position_name)
    data_quality = _data_quality_for_candidate(candidate)

    fit_score = _round_score(
        _weighted_score(
            [
                (rating_score, 0.3),
                (age_score, 0.15),
                (production_score, 0.18),
                (value_score, 0.15),
                (position_score, 0.12),
                (data_quality, 0.1),
            ]
        )
    )

    if data_quality < 45:
        decision = "scout_more"
        deserves_to_be_hired = False
        recommendation = "Do not hire yet. The file lacks enough reliable scouting and performance data."
    elif fit_score >= 78:
        decision = "hire"
        deserves_to_be_hired = True
        recommendation = "Player deserves to be hired if medical and salary demands are acceptable."
    elif fit_score >= 65:
        decision = "hire_if_terms_good"
        deserves_to_be_hired = True
        recommendation = "Player can be hired, but only if fee, wages, and role expectations stay controlled."
    elif fit_score >= 52:
        decision = "monitor"
        deserves_to_be_hired = False
        recommendation = "Keep scouting. The player is not a clear hire yet."
    else:
        decision = "do_not_hire"
        deserves_to_be_hired = False
        recommendation = "Do not hire based on current football and value signals."

    role_projection = "development"
    if rating_score >= 82 and age <= 30:
        role_projection = "starter_or_strong_rotation"
    elif rating_score >= 68:
        role_projection = "rotation"
    elif age > 30:
        role_projection = "short_term_depth"

    risks = []
    if age >= 31:
        risks.append("Age curve risk: resale value and physical decline need extra medical review.")
    if value_score < 50:
        risks.append("Financial risk: market value looks expensive for the projected contribution.")
    if rating_score < 60:
        risks.append("Performance risk: current rating is below first-team recruitment level.")
    if position_score < 55:
        risks.append("Squad-fit risk: current squad already has depth in this position.")
    if data_quality < 65:
        risks.append("Data risk: request more match video, event data, and medical history.")
    if not risks:
        risks.append("No major model risk detected, but final decision still needs scouting and medical sign-off.")

    next_steps = []
    if decision in ("hire", "hire_if_terms_good"):
        next_steps.extend(
            [
                "Run medical screening and injury-history review.",
                "Compare salary and fee against the president-approved recruitment band.",
                "Ask staff to define the player's role before negotiations.",
            ]
        )
    elif decision == "monitor":
        next_steps.extend(
            [
                "Scout two more full matches against strong opposition.",
                "Benchmark against at least three alternatives in the same position.",
            ]
        )
    else:
        next_steps.append("Keep the file archived and prioritize higher-fit targets.")

    return {
        "candidate": {
            "name": candidate.get("name") or "Unknown player",
            "age": age,
            "position": position_name or "Unknown",
            "club": candidate.get("club") or candidate.get("team_name") or "",
        },
        "fit_score": fit_score,
        "decision": decision,
        "deserves_to_be_hired": deserves_to_be_hired,
        "recommendation": recommendation,
        "role_projection": role_projection,
        "confidence": round(_clamp(data_quality, 25, 92) / 100, 2),
        "score_breakdown": {
            "rating": _round_score(rating_score),
            "age_curve": _round_score(age_score),
            "production": _round_score(production_score),
            "financial_value": _round_score(value_score),
            "position_need": _round_score(position_score),
            "data_quality": _round_score(data_quality),
        },
        "evidence": [
            f"Rating score {round(rating_score, 1)} and age score {round(age_score, 1)} drive the football fit.",
            f"Position need score is {round(position_score, 1)} for {position_name or 'unknown position'}.",
            f"Financial value score is {round(value_score, 1)} from market value {round(market_value)}.",
        ],
        "risks": risks,
        "next_steps": next_steps,
    }


def build_player_hire_recommendation_from_model(player_id, team_id=None):
    player = Player.objects.select_related("team", "position").get(pk=player_id)
    performances = PerformanceStat.objects.filter(player=player)
    attacker_totals = AttackerStats.objects.filter(performance__player=player).aggregate(
        goals=Sum("goals"),
        assists=Sum("assists"),
        xg=Sum("xg"),
    )
    candidate = {
        "name": player.name,
        "age": player.age,
        "position": player.position.name if player.position else "",
        "club": player.team.name if player.team else "",
        "rating": performances.aggregate(value=Avg("rating"))["value"] or player.rating,
        "market_value": player.market_value,
        "goals": attacker_totals["goals"] if attacker_totals["goals"] is not None else player.goals,
        "assists": attacker_totals["assists"] if attacker_totals["assists"] is not None else player.assists,
        "xg": attacker_totals["xg"] if attacker_totals["xg"] is not None else player.xg,
    }
    return build_player_hire_recommendation(candidate, team_id=team_id or player.team_id)


def find_default_team_id():
    team = Team.objects.filter(name__icontains="Raja").first() or Team.objects.first()
    return team.id if team else None
