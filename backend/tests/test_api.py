from fastapi.testclient import TestClient
from app.core.artifacts import get_store
from app.main import app


def test_health():
    with TestClient(app) as client:
        r = client.get("/api/v1/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "ok"
        assert body["model_loaded"] is True
        assert body["checksum_verified"] is True


def test_invalid_table_key_rejected():
    with TestClient(app) as client:
        r = client.get("/api/v1/tables/../../etc/passwd")
        assert r.status_code in (400, 404)


def test_scorecard_table_loads():
    with TestClient(app) as client:
        r = client.get("/api/v1/tables/scorecard_pooled88")
        assert r.status_code == 200
        assert len(r.json()["rows"]) >= 3


def test_predict_valid_subject():
    with TestClient(app) as client:
        store = get_store()
        row = store.subjects_df.iloc[0]
        feats = {col: float(row[col]) for col in store.feature_cols}
        r = client.post("/api/v1/predict", json={"features": feats})
        assert r.status_code == 200
        data = r.json()
        assert data["predicted_label"] in ("CN", "FTD", "AD")
        assert sum(data["probabilities"].values()) > 0.99


def test_predict_rejects_extra_field():
    with TestClient(app) as client:
        r = client.post("/api/v1/predict", json={"features": {"a": 1.0}, "hack": True})
        assert r.status_code == 422


def test_subject_invalid_id():
    with TestClient(app) as client:
        r = client.get("/api/v1/subjects/bad_id!")
        assert r.status_code == 400