import math
from pydantic import BaseModel, ConfigDict, field_validator


class PredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    features: dict[str, float]

    @field_validator("features")
    @classmethod
    def check_finite(cls, v: dict[str, float]) -> dict[str, float]:
        if not v:
            raise ValueError("features must not be empty.")
        for key, val in v.items():
            if not isinstance(val, (int, float)) or not math.isfinite(val):
                raise ValueError(f"Feature '{key}' must be a finite number.")
        return {k: float(val) for k, val in v.items()}


class PredictResponse(BaseModel):
    predicted_label: str
    probabilities: dict[str, float]
    matched_apriori_rules: list[dict]
    disclaimer: str = "Research & Educational Prototype — Not for Clinical Diagnosis."