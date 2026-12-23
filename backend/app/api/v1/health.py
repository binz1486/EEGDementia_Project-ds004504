from fastapi import APIRouter
from app.core.artifacts import get_store

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check():
    store = get_store()
    return {
        "status": "ok",
        "model_loaded": store.model is not None,
        "checksum_verified": store.checksum_verified,
        "feature_count": len(store.feature_cols),
    }