import numpy as np
import pandas as pd
from fastapi import HTTPException

from app.core.artifacts import clean_records, get_store

LABEL_FALLBACK = {0: "CN", 1: "FTD", 2: "AD"}


def run_prediction(features: dict[str, float]) -> dict:
    store = get_store()
    expected = set(store.feature_cols)
    provided = set(features.keys())

    missing = sorted(expected - provided)
    extra = sorted(provided - expected)
    if missing or extra:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid feature keys. Missing={len(missing)}, Extra={len(extra)}.",
        )

    ordered_values: list[float] = []
    for col in store.feature_cols:
        val = float(features[col])
        lo, hi = store.feature_bounds.get(col, (-1e9, 1e9))
        if val < lo or val > hi:
            raise HTTPException(
                status_code=422,
                detail=f"Feature '{col}' value {val} is outside realistic cohort bounds [{lo:.4f}, {hi:.4f}].",
            )
        ordered_values.append(val)

    x_df = pd.DataFrame([ordered_values], columns=store.feature_cols)
    model = store.model
    raw_pred = model.predict(x_df)[0]

    if isinstance(raw_pred, (np.integer, int)):
        predicted_label = LABEL_FALLBACK.get(int(raw_pred), str(raw_pred))
    else:
        predicted_label = str(raw_pred)

    probabilities: dict[str, float] = {}
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(x_df)[0]
        classes = getattr(model, "classes_", [0, 1, 2])
        for cls_name, p in zip(classes, probs):
            label = LABEL_FALLBACK.get(int(cls_name), str(cls_name)) if isinstance(cls_name, (np.integer, int)) else str(cls_name)
            probabilities[label] = round(float(p), 4)

    matched_rules: list[dict] = []
    if not store.apriori_df.empty:
        consequent_col = next((c for c in store.apriori_df.columns if "consequent" in c.lower() or "class" in c.lower()), None)
        if consequent_col:
            sub = store.apriori_df[store.apriori_df[consequent_col].astype(str).str.contains(predicted_label, case=False, na=False)]
            matched_rules = clean_records(sub.head(5))

    return {
        "predicted_label": predicted_label,
        "probabilities": probabilities,
        "matched_apriori_rules": matched_rules,
        "disclaimer": "Research & Educational Prototype — Not for Clinical Diagnosis.",
    }