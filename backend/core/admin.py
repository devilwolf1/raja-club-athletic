from django.contrib import admin
from .models import LiveMatchEvent
from .models import *

admin.site.register(Team)
admin.site.register(Position)
admin.site.register(Player)
admin.site.register(Match)
admin.site.register(PerformanceStat)
admin.site.register(AttackerStats)
admin.site.register(MidfielderStats)
admin.site.register(PressingStat)
admin.site.register(LiveMatchEvent)
admin.site.register(ClubDocument)
admin.site.register(DecisionQueueItem)
admin.site.register(AuditLog)
admin.site.register(IntegrationFeed)
admin.site.register(MedicalGPSReading)
admin.site.register(TransferTarget)
