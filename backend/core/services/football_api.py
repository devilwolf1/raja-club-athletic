import requests

API_KEY = "e13b83d68bad4123a7404e990718434b"

BASE_URL = "https://api.football-data.org/v4"

HEADERS = {
    "X-Auth-Token": API_KEY
}


def get_matches():

    url = (
        f"{BASE_URL}/matches"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    return response.json()

def get_team_players(team_id):

    url = (
        f"{BASE_URL}/teams/{team_id}"
    )

    response = requests.get(
        url,
        headers=HEADERS
    )

    return response.json()