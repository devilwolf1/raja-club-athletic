def calculate_player_rating(stats):

    goals = stats.get("goals", 0)

    assists = stats.get("assists", 0)

    xg = stats.get("xg", 0)

    pass_accuracy = (
        stats.get("pass_accuracy", 0)
    )

    pressures = (
        stats.get("pressures", 0)
    )

    progressive_passes = (
        stats.get(
            "progressive_passes",
            0
        )
    )

    tackles = stats.get("tackles", 0)

    interceptions = (
        stats.get("interceptions", 0)
    )

    rating = 6.0

    # ATTACKING
    rating += goals * 1.2
    rating += assists * 0.8
    rating += xg * 0.5

    # PASSING
    rating += (
        pass_accuracy / 100
    ) * 1.5

    # PRESSING
    rating += pressures * 0.03

    # PROGRESSION
    rating += (
        progressive_passes * 0.05
    )

    # DEFENDING
    rating += tackles * 0.08
    rating += interceptions * 0.08

    # LIMITS
    rating = max(1, rating)
    rating = min(10, rating)

    return round(rating, 2)