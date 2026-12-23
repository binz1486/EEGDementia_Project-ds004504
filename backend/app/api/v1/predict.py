from fastapi import APIRouter, Request
from app.core.config import get_settings
from app.core.security import limiter
from app.schemas.predict import PredictRequest, PredictResponse
from app.services.inference import run_prediction

router = APIRouter(tags=["predict"])
settings = get_settings()


@router.post("/predict", response_model=PredictResponse)
@limiter.limit(settings.RATE_LIMIT_PREDICT)
def predict(request: Request, payload: PredictRequest):
    return run_prediction(payload.features)