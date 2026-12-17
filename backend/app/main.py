from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.init_db import init_database
from app.routers import (
    alerts,
    auth,
    buildings,
    conservation,
    dashboard,
    meters,
    readings,
    reports,
    settings as settings_router,
    tips,
    users,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_database(interactive_admin=False)
    yield


app = FastAPI(
    title="JalRakshak API",
    description=(
        "JalRakshak – Smart Water Monitoring and Conservation Platform REST API. "
        "Non-AI, rule-based water metering, leakage indicators, conservation scoring, and reporting."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(buildings.router)
app.include_router(meters.router)
app.include_router(readings.router)
app.include_router(alerts.router)
app.include_router(dashboard.router)
app.include_router(reports.router)
app.include_router(tips.router)
app.include_router(conservation.router)
app.include_router(settings_router.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "tagline": "Every Drop Counts – Save Water, Secure Tomorrow.",
    }
