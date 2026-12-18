
ADVISORIES = {
    "HIGH": {
        "en": "High cold or fog risk. Stay indoors when possible, wear warm layered clothing, and avoid unnecessary travel in poor visibility.",
        "hi": "ठंड या कोहरे का खतरा अधिक है। संभव हो तो घर के अंदर रहें, गर्म कपड़ों की कई परतें पहनें और कम दृश्यता में अनावश्यक यात्रा से बचें।"
    },
    "MEDIUM": {
        "en": "Moderate cold or weather risk. Wear warm clothing, limit prolonged exposure to cold, and check weather updates before travelling.",
        "hi": "ठंड या मौसम का मध्यम जोखिम है। गर्म कपड़े पहनें, अधिक समय तक ठंड में रहने से बचें और यात्रा से पहले मौसम की जानकारी लें।"
    },
    "LOW": {
        "en": "Weather risk is currently low. Continue normal precautions and check for updated weather conditions.",
        "hi": "फिलहाल मौसम का जोखिम कम है। सामान्य सावधानियां बरतें और मौसम की नई जानकारी देखते रहें।"
    }
}

GROUP_TIPS = {
    "elderly": {
        "en": "Older adults should keep warm and check in with family members.",
        "hi": "बुजुर्ग गर्म रहें और परिवार के सदस्यों के संपर्क में रहें।"
    },
    "farmer": {
        "en": "Farmers should plan outdoor work carefully and protect themselves from cold exposure.",
        "hi": "किसान बाहर काम की योजना सावधानी से बनाएं और ठंड से अपना बचाव करें।"
    },
    "outdoor_worker": {
        "en": "Outdoor workers should wear suitable warm clothing and take regular warming breaks.",
        "hi": "बाहर काम करने वाले लोग गर्म कपड़े पहनें और समय-समय पर गर्म स्थान पर आराम करें।"
    },
    "child": {
        "en": "Children should wear warm clothing and avoid prolonged exposure to cold.",
        "hi": "बच्चों को गर्म कपड़े पहनाएं और उन्हें अधिक समय तक ठंड में न रहने दें।"
    }
}


def generate_advisory(risk_level, language, group):

    language = language.lower()
    group = group.lower()

    if language not in ["en", "hi"]:
        raise ValueError("Language must be en or hi")

    if group not in GROUP_TIPS:
        raise ValueError("Unsupported vulnerable group")

    if risk_level not in ADVISORIES:
        raise ValueError("Invalid risk level")

    return {
        "language": language,
        "group": group,
        "risk_level": risk_level,
        "advisory": ADVISORIES[risk_level][language],
        "group_tip": GROUP_TIPS[group][language],
        "source": "Rule-based fallback advisory"
    }
