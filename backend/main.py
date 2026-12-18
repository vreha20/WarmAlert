from backend.advisory import generate_advisory
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.weather import get_weather, DISTRICTS
from backend.risk import assess_risk

app = FastAPI(
    title="WarmAlert API",
    description="Cold Wave and Fog Risk Intelligence",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to WarmAlert",
        "status": "Running"
    }


@app.get("/districts")
def get_districts():
    return {"districts": list(DISTRICTS.keys())}


@app.get("/risk/{district}")
def get_risk(district: str):

    try:
        weather = get_weather(district.title())
        risk = assess_risk(weather)

        return {
            "weather": weather,
            "assessment": risk
        }

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Weather service error: {str(error)}"
        )


@app.get("/advisory/{district}")
def get_advisory(
    district: str,
    language: str = "en",
    group: str = "elderly"
):
    try:
        weather = get_weather(district.title())
        assessment = assess_risk(weather)

        advisory = generate_advisory(
            assessment["risk_level"],
            language,
            group
        )

        return {
            "district": district.title(),
            "weather": weather,
            "assessment": assessment,
            "recommendation": advisory
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=502, detail=str(error))
