import re
import pandas as pd
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.core.artifacts import clean_records, get_store
from app.core.security import ALLOWED_FIGURES, ALLOWED_TABLES

router = APIRouter(tags=["dashboard"])

ID_PATTERN = re.compile(r"^sub-[A-Za-z0-9_-]{1,20}$")


@router.get("/summary")
def get_summary():
    return get_store().summary


@router.get("/subjects")
def list_subjects():
    return {"rows": clean_records(get_store().subjects_df)}


@router.get("/subjects/{participant_id}")
def get_subject(participant_id: str):
    if not ID_PATTERN.match(participant_id):
        raise HTTPException(status_code=400, detail="Invalid participant_id format.")
    df = get_store().subjects_df
    if "participant_id" not in df.columns:
        raise HTTPException(status_code=404, detail="Subject column unavailable.")
    match = df[df["participant_id"] == participant_id]
    if match.empty:
        raise HTTPException(status_code=404, detail="Subject not found.")
    return clean_records(match)[0]


@router.get("/tables/{table_key}")
def get_table(table_key: str):
    filename = ALLOWED_TABLES.get(table_key)
    if not filename:
        raise HTTPException(status_code=404, detail="Table key not allowed.")
    path = get_store().artifacts_dir / "tables" / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Table file missing.")
    df = pd.read_csv(path)
    return {"key": table_key, "columns": list(df.columns), "rows": clean_records(df)}


@router.get("/figures/{figure_key}")
def get_figure(figure_key: str):
    filename = ALLOWED_FIGURES.get(figure_key)
    if not filename:
        raise HTTPException(status_code=404, detail="Figure key not allowed.")
    path = get_store().artifacts_dir / "figures" / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Figure file missing.")
    return FileResponse(path, media_type="image/png")