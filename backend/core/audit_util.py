from django.utils import timezone

from .models import AuditLog


def log_audit(request, action, entity="", entity_id="", payload=None):
    user = request.user if getattr(request, "user", None) and request.user.is_authenticated else None
    ip = request.META.get("REMOTE_ADDR")
    if ip and "," in ip:
        ip = ip.split(",")[0].strip()
    AuditLog.objects.create(
        user=user,
        action=action,
        entity=entity,
        entity_id=str(entity_id) if entity_id is not None else "",
        payload=payload or {},
        ip_address=ip if ip else None,
    )


def touch_decision(item, user, new_status):
    item.status = new_status
    item.decided_by = user
    item.decided_at = timezone.now()
    item.save(update_fields=["status", "decided_by", "decided_at", "updated_at"])
