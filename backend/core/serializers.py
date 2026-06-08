from rest_framework import serializers
from .models import *


# -----------------------
# PLAYER
# -----------------------
class PlayerSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source="team.name", read_only=True)
    position_name = serializers.CharField(source="position.name", read_only=True)

    class Meta:
        model = Player
        fields = "__all__"


# -----------------------
# MATCH
# -----------------------
class MatchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Match
        fields = "__all__"


# -----------------------
# PERFORMANCE
# -----------------------
class PerformanceStatSerializer(serializers.ModelSerializer):
    class Meta:
        model = PerformanceStat
        fields = "__all__"


class AttackerStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttackerStats
        fields = "__all__"


class MidfielderStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = MidfielderStats
        fields = "__all__"


class DefenderStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefenderStats
        fields = "__all__"


class PressingStatSerializer(serializers.ModelSerializer):
    class Meta:
        model = PressingStat
        fields = "__all__"


class GoalkeeperStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoalkeeperStats
        fields = "__all__"


class TeamStatSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamStat
        fields = "__all__"


# -----------------------
# TRANSFER
# -----------------------
class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = ("id", "name", "category")


class PositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Position
        fields = ("id", "name", "category")


class TransferTargetSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransferTarget
        fields = (
            "id",
            "name",
            "club",
            "age",
            "position",
            "rating",
            "market_value",
            "goals",
            "assists",
            "xg",
            "status",
            "shortlisted",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")


class TransferSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.name", read_only=True)
    from_team_name = serializers.CharField(source="from_team.name", read_only=True)
    to_team_name = serializers.CharField(source="to_team.name", read_only=True)

    class Meta:
        model = Transfer
        fields = "__all__"


class MatchLineupSerializer(serializers.ModelSerializer):

    player_name = serializers.CharField(
        source='player.name',
        read_only=True
    )

    class Meta:
        model = MatchLineup
        fields = '__all__'


class MatchEventSerializer(serializers.ModelSerializer):

    player_name = serializers.CharField(
        source='player.name',
        read_only=True
    )

    class Meta:
        model = MatchEvent
        fields = '__all__'


class MatchSerializer(serializers.ModelSerializer):

    home_team_name = serializers.CharField(
        source='home_team.name',
        read_only=True
    )

    away_team_name = serializers.CharField(
        source='away_team.name',
        read_only=True
    )

    lineups = MatchLineupSerializer(
        many=True,
        read_only=True
    )

    events = MatchEventSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Match
        fields = '__all__'


class ClubDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClubDocument
        fields = ("id", "title", "slug", "body", "tags", "created_at", "updated_at", "created_by")
        read_only_fields = ("id", "created_at", "updated_at", "created_by")


class DecisionQueueItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = DecisionQueueItem
        fields = (
            "id",
            "title",
            "description",
            "category",
            "status",
            "meta",
            "created_by",
            "decided_by",
            "decided_at",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_by", "decided_by", "decided_at", "created_at", "updated_at")


class AuditLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True, allow_null=True)

    class Meta:
        model = AuditLog
        fields = ("id", "username", "action", "entity", "entity_id", "payload", "ip_address", "created_at")


class IntegrationFeedSerializer(serializers.ModelSerializer):
    class Meta:
        model = IntegrationFeed
        fields = ("id", "key", "name", "endpoint_url", "last_synced_at", "status", "config")