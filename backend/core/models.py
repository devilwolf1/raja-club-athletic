from django.db import models


class Team(models.Model):
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50)

    def __str__(self):
        return self.name


class Position(models.Model):
    name = models.CharField(max_length=50)
    category = models.CharField(max_length=50)

    def __str__(self):
        return self.name


class Player(models.Model):

    name = models.CharField(max_length=255)

    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="players"
    )

    position = models.ForeignKey(
        Position,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    age = models.IntegerField(default=20)

    nationality = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    market_value = models.IntegerField(
        default=0
    )

    rating = models.FloatField(
        default=0
    )

    goals = models.IntegerField(
        default=0
    )

    assists = models.IntegerField(
        default=0
    )

    xg = models.FloatField(
        default=0
    )

    def __str__(self):
        return self.name




class PerformanceStat(models.Model):
    player = models.ForeignKey('Player', on_delete=models.CASCADE)
    match = models.ForeignKey('Match', on_delete=models.CASCADE)

    minutes_played = models.IntegerField(default=0)
    rating = models.FloatField(default=0)

    distance_covered = models.FloatField(default=0)
    sprint_count = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.player} - {self.match}"


class DefenderStats(models.Model):
    performance = models.OneToOneField('PerformanceStat', on_delete=models.CASCADE)

    tackles = models.IntegerField(default=0)
    interceptions = models.IntegerField(default=0)
    clearances = models.IntegerField(default=0)
    blocks = models.IntegerField(default=0)

    duels_won = models.IntegerField(default=0)
    duels_lost = models.IntegerField(default=0)

    aerial_duels_won = models.IntegerField(default=0)
    aerial_duels_lost = models.IntegerField(default=0)

    errors_leading_to_goal = models.IntegerField(default=0)


class MidfielderStats(models.Model):
    performance = models.OneToOneField('PerformanceStat', on_delete=models.CASCADE)

    passes_completed = models.IntegerField(default=0)
    passes_attempted = models.IntegerField(default=0)
    pass_accuracy = models.FloatField(default=0)

    key_passes = models.IntegerField(default=0)
    assists = models.IntegerField(default=0)

    dribbles = models.IntegerField(default=0)
    dribbles_successful = models.IntegerField(default=0)

    long_balls = models.IntegerField(default=0)
    through_balls = models.IntegerField(default=0)


class AttackerStats(models.Model):
    performance = models.OneToOneField('PerformanceStat', on_delete=models.CASCADE)

    goals = models.IntegerField(default=0)
    assists = models.IntegerField(default=0)

    shots = models.IntegerField(default=0)
    shots_on_target = models.IntegerField(default=0)
    xg = models.FloatField(default=0)

    dribbles = models.IntegerField(default=0)
    dribbles_successful = models.IntegerField(default=0)

    big_chances = models.IntegerField(default=0)
    big_chances_missed = models.IntegerField(default=0)


class PressingStat(models.Model):
    performance = models.OneToOneField('PerformanceStat', on_delete=models.CASCADE)

    pressures = models.IntegerField(default=0)
    pressures_successful = models.IntegerField(default=0)
    high_turnovers = models.IntegerField(default=0)
    pressures_per_90 = models.FloatField(default=0)

class GoalkeeperStats(models.Model):
    performance = models.OneToOneField('PerformanceStat', on_delete=models.CASCADE)

    saves = models.IntegerField(default=0)
    goals_conceded = models.IntegerField(default=0)

    clean_sheet = models.BooleanField(default=False)

    punches = models.IntegerField(default=0)
    claims = models.IntegerField(default=0)

    distribution_accuracy = models.FloatField(default=0)


class TeamStat(models.Model):
    match = models.ForeignKey('Match', on_delete=models.CASCADE)
    team = models.ForeignKey('Team', on_delete=models.CASCADE)

    possession = models.FloatField(default=0)

    passes = models.IntegerField(default=0)
    pass_accuracy = models.FloatField(default=0)

    shots = models.IntegerField(default=0)
    shots_on_target = models.IntegerField(default=0)
    xg = models.FloatField(default=0)

    tackles = models.IntegerField(default=0)
    interceptions = models.IntegerField(default=0)

    fouls = models.IntegerField(default=0)
    corners = models.IntegerField(default=0)
    offsides = models.IntegerField(default=0)




class FormationPosition(models.Model):
    player = models.ForeignKey('Player', on_delete=models.CASCADE)
    top = models.CharField(max_length=10)
    left = models.CharField(max_length=10)

    def __str__(self):
        return self.player.name
        
        

class Transfer(models.Model):
    player = models.ForeignKey('Player', on_delete=models.CASCADE)
    from_team = models.ForeignKey('Team', on_delete=models.SET_NULL, null=True, related_name="from_team")
    to_team = models.ForeignKey('Team', on_delete=models.SET_NULL, null=True, related_name="to_team")
    price = models.FloatField()
    date = models.DateField(auto_now_add=True)


class TransferTarget(models.Model):
    """External scouting shortlist — not yet Raja squad players."""

    STATUS_CHOICES = [
        ("watching", "Watching"),
        ("shortlisted", "Shortlisted"),
        ("negotiating", "Negotiating"),
        ("rejected", "Rejected"),
    ]

    name = models.CharField(max_length=255)
    club = models.CharField(max_length=120, blank=True)
    age = models.IntegerField(default=22)
    position = models.CharField(max_length=20, blank=True)
    rating = models.FloatField(default=0)
    market_value = models.IntegerField(default=0)
    goals = models.IntegerField(default=0)
    assists = models.IntegerField(default=0)
    xg = models.FloatField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="watching")
    shortlisted = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-shortlisted", "-rating", "name"]

    def __str__(self):
        return f"{self.name} ({self.club or '—'})"


# ================= MATCH SYSTEM =================

class Match(models.Model):

    STATUS_CHOICES = [
        ('upcoming', 'Upcoming'),
        ('live', 'Live'),
        ('finished', 'Finished'),
    ]

    home_team = models.ForeignKey(
        Team,
        related_name='home_matches',
        on_delete=models.CASCADE
    )

    away_team = models.ForeignKey(
        Team,
        related_name='away_matches',
        on_delete=models.CASCADE
    )

    competition = models.CharField(max_length=100)

    stadium = models.CharField(max_length=120)

    match_date = models.DateTimeField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='upcoming'
    )

    home_score = models.IntegerField(default=0)
    away_score = models.IntegerField(default=0)

    possession_home = models.IntegerField(default=50)
    possession_away = models.IntegerField(default=50)

    shots_home = models.IntegerField(default=0)
    shots_away = models.IntegerField(default=0)

    xg_home = models.FloatField(default=0)
    xg_away = models.FloatField(default=0)

    def __str__(self):
        return f"{self.home_team} vs {self.away_team}"


# ================= LINEUPS =================

class MatchLineup(models.Model):

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name='lineups'
    )

    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE
    )

    position = models.CharField(max_length=20)

    is_starter = models.BooleanField(default=True)

    top = models.CharField(max_length=20, default='50%')
    left = models.CharField(max_length=20, default='50%')

    def __str__(self):
        return f"{self.player.name} - {self.position}"


# ================= MATCH EVENTS =================

class MatchEvent(models.Model):

    EVENT_TYPES = [
        ('goal', 'Goal'),
        ('assist', 'Assist'),
        ('yellow', 'Yellow Card'),
        ('red', 'Red Card'),
        ('substitution', 'Substitution'),
    ]

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name='events'
    )

    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE
    )

    minute = models.IntegerField()

    event_type = models.CharField(
        max_length=30,
        choices=EVENT_TYPES
    )

    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.player.name} - {self.event_type}"


class PassEvent(models.Model):

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name="passes"
    )

    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="passes"
    )

    minute = models.IntegerField()

    start_x = models.FloatField()
    start_y = models.FloatField()

    end_x = models.FloatField()
    end_y = models.FloatField()

    successful = models.BooleanField(
        default=True
    )

    progressive = models.BooleanField(
        default=False
    )

    key_pass = models.BooleanField(
        default=False
    )

    assist = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return (
            f"{self.player.name} "
            f"pass ({self.minute}')"
        )
        
class ShotEvent(models.Model):

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name="shots"
    )

    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="shots"
    )

    minute = models.IntegerField()

    x = models.FloatField()
    y = models.FloatField()

    on_target = models.BooleanField(
        default=False
    )

    goal = models.BooleanField(
        default=False
    )

    body_part = models.CharField(
        max_length=50,
        default="foot"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return (
            f"{self.player.name} shot "
            f"({self.minute}')"
        )


class LiveMatchEvent(models.Model):

    EVENT_TYPES = [

        ("goal", "Goal"),

        ("yellow", "Yellow Card"),

        ("red", "Red Card"),

        ("substitution", "Substitution"),

        ("shot", "Shot"),

        ("corner", "Corner"),
    ]

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name="live_events"
    )

    minute = models.IntegerField()

    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE
    )

    player_name = models.CharField(
        max_length=255
    )

    event_type = models.CharField(
        max_length=50,
        choices=EVENT_TYPES
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return (
            f"{self.minute}' "
            f"{self.player_name} "
            f"{self.event_type}"
        )


# ================= GOVERNANCE / AI RAG / INTEGRATIONS =================

from django.conf import settings


class ClubDocument(models.Model):
    """Knowledge base for RAG — board memos, policies, sporting memos."""

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, blank=True)
    body = models.TextField()
    tags = models.CharField(max_length=255, blank=True, help_text="Comma-separated")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="authored_documents",
    )

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return self.title


class DecisionQueueItem(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=80, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    meta = models.JSONField(default=dict, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="decisions_created",
    )
    decided_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="decisions_decided",
    )
    decided_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} ({self.status})"


class AuditLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_actions",
    )
    action = models.CharField(max_length=120)
    entity = models.CharField(max_length=120, blank=True)
    entity_id = models.CharField(max_length=64, blank=True)
    payload = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} @ {self.created_at}"


class IntegrationFeed(models.Model):
    """Registry for official calendars, medical/GPS vendors, etc."""

    key = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=120)
    endpoint_url = models.URLField(blank=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=40, default="not_configured")
    config = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.name


class MedicalGPSReading(models.Model):
    """Stub store for GPS / medical load ingest (integrate vendor payloads here)."""

    player = models.ForeignKey(Player, on_delete=models.CASCADE, related_name="gps_readings")
    recorded_at = models.DateTimeField()
    total_distance_m = models.FloatField(default=0)
    high_speed_distance_m = models.FloatField(default=0)
    sprint_count = models.IntegerField(default=0)
    acute_load_score = models.FloatField(null=True, blank=True)
    source = models.CharField(max_length=80, default="webhook")
    raw_payload = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

    def __str__(self):
        return f"{self.player_id} @ {self.recorded_at}"