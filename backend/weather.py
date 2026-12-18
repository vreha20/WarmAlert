
import requests

DISTRICTS = {
    "Shimla": {"latitude": 31.1048, "longitude": 77.1734},
    "Delhi": {"latitude": 28.6139, "longitude": 77.2090},
    "Lucknow": {"latitude": 26.8467, "longitude": 80.9462},
    "Amritsar": {"latitude": 31.6340, "longitude": 74.8723}
}

WEATHER_URL = "https://api.open-meteo.com/v1/forecast"


def get_weather(district):
    if district not in DISTRICTS:
        raise ValueError("District not supported")

    location = DISTRICTS[district]

    params = {
        "latitude": location["latitude"],
        "longitude": location["longitude"],
        "current": [
            "temperature_2m",
            "apparent_temperature",
            "relative_humidity_2m",
            "wind_speed_10m",
            "visibility",
            "precipitation",
            "weather_code"
        ],
        "timezone": "Asia/Kolkata"
    }

    response = requests.get(
        WEATHER_URL,
        params=params,
        timeout=15
    )
    response.raise_for_status()

    data = response.json()
    current = data["current"]

    return {
        "district": district,
        "temperature": current["temperature_2m"],
        "feels_like": current["apparent_temperature"],
        "humidity": current["relative_humidity_2m"],
        "wind_speed": current["wind_speed_10m"],
        "visibility": current["visibility"],
        "precipitation": current["precipitation"],
        "weather_code": current["weather_code"],
        "observed_at": current["time"]
    }
