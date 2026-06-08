# Generated manually for TransferTarget model

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0006_governance_rbac"),
    ]

    operations = [
        migrations.CreateModel(
            name="TransferTarget",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255)),
                ("club", models.CharField(blank=True, max_length=120)),
                ("age", models.IntegerField(default=22)),
                ("position", models.CharField(blank=True, max_length=20)),
                ("rating", models.FloatField(default=0)),
                ("market_value", models.IntegerField(default=0)),
                ("goals", models.IntegerField(default=0)),
                ("assists", models.IntegerField(default=0)),
                ("xg", models.FloatField(default=0)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("watching", "Watching"),
                            ("shortlisted", "Shortlisted"),
                            ("negotiating", "Negotiating"),
                            ("rejected", "Rejected"),
                        ],
                        default="watching",
                        max_length=20,
                    ),
                ),
                ("shortlisted", models.BooleanField(default=False)),
                ("notes", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "ordering": ["-shortlisted", "-rating", "name"],
            },
        ),
    ]
