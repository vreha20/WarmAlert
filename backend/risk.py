
def assess_risk(weather):

    score = 0
    reasons = []

    temperature = weather["temperature"]
    feels_like = weather["feels_like"]
    wind = weather["wind_speed"]
    visibility = weather["visibility"]

    # Temperature assessment
    if temperature <= 2:
        score += 2
        reasons.append("Very low temperature")
    elif temperature <= 7:
        score += 1
        reasons.append("Low temperature")

    # Feels-like temperature
    if feels_like <= 0:
        score += 2
        reasons.append("Very low feels-like temperature")

    # Wind assessment
    if wind >= 20:
        score += 1
        reasons.append("Strong wind")

    # Visibility assessment
    if visibility <= 1000:
        score += 2
        reasons.append("Dense fog / low visibility")
    elif visibility <= 4000:
        score += 1
        reasons.append("Reduced visibility")

    if score >= 4:
        risk = "HIGH"
    elif score >= 2:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    return {
        "risk_level": risk,
        "risk_score": score,
        "reasons": reasons
    }
