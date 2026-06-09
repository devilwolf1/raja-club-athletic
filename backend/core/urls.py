from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import *
from .governance_views import (
    me_view,
    decisions_list_create,
    decision_approve,
    audit_logs_list,
    documents_list_create,
    rag_chat,
    financial_summary,
    board_pack_pdf,
    integrations_calendar,
    integrations_status,
    gps_reading_ingest,
)

router = DefaultRouter()

# PLAYERS
router.register(r'players', PlayerViewSet)

# MATCHES
router.register(r'matches', MatchViewSet)

# LINEUPS
router.register(r'lineups', MatchLineupViewSet)

# EVENTS
router.register(r'events', MatchEventViewSet)

router.register(r'transfer-targets', TransferTargetViewSet)

urlpatterns = [

    # ROUTER API
    path('', include(router.urls)),

    # DASHBOARD
    path(
        "dashboard/<int:team_id>/",
        dashboard
    ),

    # PLAYER PROFILE
    path(
        "player/<int:player_id>/",
        player_profile
    ),

    # HEATMAP
    path(
        "heatmap/<int:player_id>/",
        heatmap
    ),

    # MATCH CREATION
    path(
        "match/create/",
        create_match
    ),

    # PERFORMANCE
    path(
        "performance/create/",
        create_performance
    ),

    # FORMATION
    path(
        "formation/<int:team_id>/",
        formation
    ),

    path(
        "formation/save/",
        save_formation
    ),

    # TRANSFERS
    path(
        "transfer/<int:transfer_id>/buy/",
        buy_player
    ),

    path("teams/", teams_list),
    path("positions/", positions_list),
    path("performances/", performances_list),
    path("top-scorers/", top_scorers),
    path(
    "ai/recommendation/",
    ai_recommendation
    ),
    path(
    "ai/match-analysis/<int:match_id>/",
    ai_match_analysis
),
path(
    "ai/player-ratings/<int:match_id>/",
    ai_player_ratings
),
path(
    "analytics/passing-network/<int:match_id>/",
    passing_network
),
path(
    "analytics/heatmap/<int:player_id>/",
    player_heatmap
),
path(
    "analytics/xg/<int:match_id>/",
    xg_analysis
),
path(
    "analytics/tactical-metrics/<int:match_id>/",
    tactical_metrics
),
path(
    "ai/player-rating/<int:player_id>/",
    ai_player_rating
),
path(
    "ai/coaching-staff-evaluation/<int:team_id>/",
    ai_coaching_staff_evaluation
),
path(
    "ai/player-hire-recommendation/",
    ai_player_hire_recommendation
),
path(
    "ai/player-hire-recommendation/<int:player_id>/",
    ai_player_hire_recommendation
),
path(
    "live-events/<int:match_id>/",
    live_match_events
),
path(
    "live-player-ratings/<int:match_id>/",
    live_player_ratings
),

    # ---------- GOVERNANCE / AI / INTEGRATIONS ----------
    path("governance/me/", me_view),
    path("governance/decisions/", decisions_list_create),
    path("governance/decisions/<int:pk>/approve/", decision_approve),
    path("governance/audit/", audit_logs_list),
    path("governance/documents/", documents_list_create),
    path("governance/ai/rag/", rag_chat),
    path("governance/financials/", financial_summary),
    path("governance/board-pack/pdf/", board_pack_pdf),
    path("governance/integrations/calendar/", integrations_calendar),
    path("governance/integrations/status/", integrations_status),
    path("governance/integrations/gps/ingest/", gps_reading_ingest),
]
