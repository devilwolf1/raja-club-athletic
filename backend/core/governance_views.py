from django.conf import settings
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    AuditLog,
    ClubDocument,
    DecisionQueueItem,
    IntegrationFeed,
    MedicalGPSReading,
    Player,
    Match,
)
from .serializers import (
    ClubDocumentSerializer,
    DecisionQueueItemSerializer,
    AuditLogSerializer,
    IntegrationFeedSerializer,
)
from .permissions import IsPresidentOrDirector, IsAuthenticatedReadOnlyForCoach
from .audit_util import log_audit, touch_decision
from .services.rag_llm import rag_answer
from .services.board_pdf import board_pack_response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me_view(request):
    u = request.user
    return Response(
        {
            "username": u.username,
            "jwt_role": u.jwt_role(),
            "db_role": u.role,
            "can_view_full_financials": u.can_view_full_financials(),
            "can_approve_decisions": u.can_approve_decisions(),
        }
    )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, IsAuthenticatedReadOnlyForCoach])
def decisions_list_create(request):
    if request.method == "GET":
        qs = DecisionQueueItem.objects.all()[:200]
        return Response(DecisionQueueItemSerializer(qs, many=True).data)

    ser = DecisionQueueItemSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=400)
    item = ser.save(created_by=request.user)
    log_audit(request, "decision.create", "DecisionQueueItem", item.id, {"title": item.title})
    return Response(DecisionQueueItemSerializer(item).data, status=201)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsPresidentOrDirector])
def decision_approve(request, pk):
    try:
        item = DecisionQueueItem.objects.get(pk=pk)
    except DecisionQueueItem.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)
    new_status = request.data.get("status")
    if new_status not in ("approved", "rejected", "pending"):
        return Response({"detail": "Invalid status"}, status=400)
    touch_decision(item, request.user, new_status)
    log_audit(request, f"decision.{new_status}", "DecisionQueueItem", item.id, {})
    return Response(DecisionQueueItemSerializer(item).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def audit_logs_list(request):
    qs = AuditLog.objects.all().order_by("-created_at")
    if not request.user.can_approve_decisions():
        return Response(AuditLogSerializer(qs[:120], many=True).data)
    return Response(AuditLogSerializer(qs[:500], many=True).data)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def documents_list_create(request):
    if request.method == "GET":
        docs = ClubDocument.objects.all()[:200]
        return Response(ClubDocumentSerializer(docs, many=True).data)

    if not request.user.can_approve_decisions():
        return Response({"detail": "Only president or sporting director can add documents."}, status=403)

    ser = ClubDocumentSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=400)
    doc = ser.save(created_by=request.user)
    log_audit(request, "document.create", "ClubDocument", doc.id, {"title": doc.title})
    return Response(ClubDocumentSerializer(doc).data, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def rag_chat(request):
    query = (request.data.get("query") or "").strip()
    if not query:
        return Response({"detail": "query required"}, status=400)
    role = request.user.jwt_role()
    out = rag_answer(query, user_role=role)
    log_audit(request, "ai.rag_chat", "ClubDocument", "", {"query_len": len(query), "mode": out.get("mode")})
    return Response(out)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def financial_summary(request):
    """Sensitive numbers only for president / sporting director."""

    disclaimer = (
        "Indicative demo figures — connect club ERP / finance system for production use."
    )
    base = {
        "currency": "MAD",
        "period": "rolling_90d",
        "wage_bill_monthly": 42_000_000,
        "commercial_pipeline": 18_000_000,
        "liquidity_weeks": 9.5,
        "data_source": "demo_static",
        "disclaimer": disclaimer,
    }
    if request.user.can_view_full_financials():
        return Response({
            "visibility": "full",
            **base,
            "notes": "Confidential — board circulation only.",
        })

    if request.user.jwt_role() == "coach":
        return Response(
            {
                "visibility": "coach",
                "message": "Financial detail is restricted for coaching accounts. Contact club finance or president.",
            }
        )

    return Response(
        {
            "visibility": "staff_redacted",
            "wage_band": "Within board-approved band",
            "liquidity_signal": "Adequate",
            "message": "Detailed figures visible only to president / sporting director.",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsPresidentOrDirector])
def board_pack_pdf(request):
    """PDF export for president / sporting director."""

    pending = DecisionQueueItem.objects.filter(status="pending").count()
    approved = DecisionQueueItem.objects.filter(status="approved").count()
    matches = Match.objects.count()
    lines = [
        f"Open decisions (pending): {pending}",
        f"Approved (historical sample): {approved}",
        f"Matches in database: {matches}",
    ]
    sections = [
        (
            "Executive summary",
            "Sporting performance must be read together with squad availability and CAF calendar density. "
            "This PDF is generated from the internal platform; validate figures against finance ERP.",
        ),
        (
            "Governance",
            "All approvals on the decision queue are audit-logged with user and timestamp.",
        ),
    ]
    log_audit(request, "export.board_pdf", "report", "", {})
    return board_pack_response(request, lines, sections)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def integrations_calendar(request):
    url = getattr(settings, "OFFICIAL_CALENDAR_ICS_URL", "") or ""
    feed, _ = IntegrationFeed.objects.get_or_create(
        key="official_calendar",
        defaults={"name": "Official league / confederation calendar", "status": "not_configured"},
    )
    return Response(
        {
            "feed": IntegrationFeedSerializer(feed).data,
            "configured_ics_url": bool(url),
            "ics_url_hint": (url[:60] + "…") if len(url) > 60 else url,
            "message": "Set OFFICIAL_CALENDAR_ICS_URL in environment to sync external calendars.",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def integrations_status(request):
    feeds = IntegrationFeed.objects.all()
    data = [
        {
            "key": f.key,
            "name": f.name,
            "status": f.status,
            "last_synced_at": f.last_synced_at,
        }
        for f in feeds
    ]
    if not data:
        IntegrationFeed.objects.get_or_create(
            key="official_calendar",
            defaults={"name": "Official calendar", "status": "not_configured"},
        )
        IntegrationFeed.objects.get_or_create(
            key="medical_gps",
            defaults={"name": "Medical / GPS vendor", "status": "not_configured"},
        )
        feeds = IntegrationFeed.objects.all()
        data = [
            {"key": f.key, "name": f.name, "status": f.status, "last_synced_at": f.last_synced_at}
            for f in feeds
        ]
    return Response({"feeds": data})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def gps_reading_ingest(request):
    """Stub ingest for medical/GPS vendors (extend with signature verification)."""

    secret = getattr(settings, "GPS_WEBHOOK_SECRET", "") or ""
    if not secret:
        if not settings.DEBUG:
            return Response({"detail": "GPS webhook secret required in production"}, status=503)
    elif request.headers.get("X-GPS-Signature") != secret:
        return Response({"detail": "Invalid signature"}, status=401)

    player_id = request.data.get("player_id")
    if not player_id:
        return Response({"detail": "player_id required"}, status=400)
    try:
        player = Player.objects.get(pk=player_id)
    except Player.DoesNotExist:
        return Response({"detail": "Player not found"}, status=404)

    recorded_at = parse_datetime(request.data.get("recorded_at")) or timezone.now()
    reading = MedicalGPSReading.objects.create(
        player=player,
        recorded_at=recorded_at,
        total_distance_m=float(request.data.get("total_distance_m") or 0),
        high_speed_distance_m=float(request.data.get("high_speed_distance_m") or 0),
        sprint_count=int(request.data.get("sprint_count") or 0),
        acute_load_score=request.data.get("acute_load_score"),
        source=request.data.get("source") or "webhook",
        raw_payload=request.data if isinstance(request.data, dict) else {},
    )
    log_audit(request, "gps.ingest", "MedicalGPSReading", reading.id, {"player_id": player_id})
    return Response({"id": reading.id, "player_id": player.id}, status=201)
