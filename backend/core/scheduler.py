from apscheduler.schedulers.background import (
    BackgroundScheduler
)

from django.core.management import (
    call_command
)


def start():

    scheduler = (
        BackgroundScheduler()
    )

    scheduler.add_job(

        lambda:
        call_command(
            "import_live_matches"
        ),

        "interval",

        minutes=5,
    )

    scheduler.start()

    print("[core] Live sync scheduler started")