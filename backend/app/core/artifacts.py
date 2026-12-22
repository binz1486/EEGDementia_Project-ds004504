import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from app.core.config import get_settings
from app.core.security import ALLOWED_TABLES, verify_model_checksums


@dataclass
class ArtifactStore:
    artifacts_dir: Path
    summary: dict[str, Any] = field(default_factory=dict)
    feature_cols: list[str] = field(default_factory=list)
    feature_bounds: dict[str, tuple[float, float]] = field(default_factory=dict)
    subjects_df: pd.DataFrame = field(default_factory=pd.DataFrame)
    apriori_df: pd.DataFrame = field(default_factory=pd.DataFrame)
    model: Any = None
    checksum_verified: bool = False


_store: ArtifactStore | None = None


def load_artifacts() -> ArtifactStore:
    global _store
    settings = get_settings()
    root = settings.artifacts_path
    models_dir = root / "models"

    verified = verify_model_checksums(models_dir)
    model = joblib.load(models_dir / "best_classical_3class.joblib")
    feature_meta = json.loads((models_dir / "feature_cols.json").read_text(encoding="utf-8-sig"))
    feature_cols = feature_meta["features"] if isinstance(feature_meta, dict) else feature_meta    
    summary = json.loads((root / "data" / "dashboard_summary.json").read_text(encoding="utf-8-sig"))
    features_df = pd.read_csv(root / "data" / "features_person_region.csv")
    preds_path = root / "tables" / ALLOWED_TABLES["subject_predictions"]
    if preds_path.is_file() and "participant_id" in features_df.columns:
        preds_df = pd.read_csv(preds_path)
        if "participant_id" in preds_df.columns:
            overlap = [c for c in preds_df.columns if c in features_df.columns and c != "participant_id"]
            subjects_df = features_df.merge(preds_df.drop(columns=overlap), on="participant_id", how="left")
        else:
            subjects_df = features_df
    else:
        subjects_df = features_df

    bounds: dict[str, tuple[float, float]] = {}
    for col in feature_cols:
        if col in features_df.columns:
            vals = pd.to_numeric(features_df[col], errors="coerce").dropna()
            lo, hi = float(vals.min()), float(vals.max())
            span = max(hi - lo, 1e-6)
            pad = span * 0.5
            bounds[col] = (lo - pad, hi + pad)
        else:
            bounds[col] = (-1e6, 1e6)

    apriori_path = root / "tables" / ALLOWED_TABLES["apriori_top_rules"]
    apriori_df = pd.read_csv(apriori_path) if apriori_path.is_file() else pd.DataFrame()

    _store = ArtifactStore(
        artifacts_dir=root,
        summary=summary,
        feature_cols=feature_cols,
        feature_bounds=bounds,
        subjects_df=subjects_df,
        apriori_df=apriori_df,
        model=model,
        checksum_verified=verified,
    )
    return _store


def get_store() -> ArtifactStore:
    if _store is None:
        return load_artifacts()
    return _store


def clean_records(df: pd.DataFrame) -> list[dict[str, Any]]:
    df_clean = df.replace([np.inf, -np.inf], np.nan)
    records = df_clean.to_dict(orient="records")
    for row in records:
        for k, v in row.items():
            if pd.isna(v):
                row[k] = None
    return records