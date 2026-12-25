import hashlib
import json
from pathlib import Path
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

limiter = Limiter(key_func=get_remote_address)

# Hardcoded allow-lists prevent path traversal
ALLOWED_TABLES: dict[str, str] = {
    "apriori_top_rules": "03_apriori_top_rules.csv",
    "clustering_comparison": "03_clustering_comparison.csv",
    "leakage_audit_3class": "04_leakage_audit_3class.csv",
    "leakage_audit_ad_vs_cn": "04_leakage_audit_ad_vs_cn.csv",
    "cnn_nopeek_fold_metrics": "05_pytorch_cnn_nopeek_fold_metrics.csv",
    "rq2_classical_vs_cnn": "05_rq2_classical_vs_cnn_audited.csv",
    "cnn_channel_saliency": "06_cnn_channel_saliency.csv",
    "cnn_region_saliency": "06_cnn_region_saliency.csv",
    "cross_paradigm_alignment": "06_cross_paradigm_alignment.csv",
    "scorecard_pooled88": "06_master_model_scorecard_pooled88.csv",
    "pubmed_biomarker_mentions": "06_pubmed_biomarker_mentions.csv",
    "pubmed_tfidf_top20": "06_pubmed_tfidf_top20.csv",
    "subject_predictions": "06_subject_predictions_all_models.csv",
    "svm_permutation_importance": "06_xgb_permutation_importance.csv",}

ALLOWED_FIGURES: dict[str, str] = {
    "group_psd": "02_group_psd_all_subjects.png",
    "pca_tsne_leakage": "02_pca_and_tsne_leakage_visual.png",
    "scalp_topomaps": "02_scalp_topomaps_theta_alpha.png",
    "top6_boxplots": "02_top6_feature_boxplots.png",
    "ward_dendrogram": "03_hierarchical_dendrogram_ward.png",
    "kmeans_elbow": "03_kmeans_elbow_silhouette.png",
    "confusion_strict": "04_confusion_matrices_strict.png",
    "leakage_gap": "04_leakage_gap_chart.png",
    "cnn_learning_curves": "05_cnn_learning_curves.png",
    "cnn_saliency": "06_cnn_saliency_channels_regions.png",
    "pubmed_tfidf": "06_pubmed_tfidf_biomarkers.png",
    "xgb_perm_importance": "06_xgb_permutation_importance.png",
    "svm_perm_importance": "06_xgb_permutation_importance.png",
    }


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_model_checksums(models_dir: Path) -> bool:
    checksums_path = models_dir / "checksums.json"
    if not checksums_path.is_file():
        raise RuntimeError("Missing checksums.json in artifacts/models/.")
    expected: dict[str, str] = json.loads(checksums_path.read_text(encoding="utf-8-sig"))
    for filename, expected_hash in expected.items():
        target = models_dir / filename
        if not target.is_file():
            raise RuntimeError(f"Missing model artifact: {filename}")
        actual = sha256_file(target)
        if actual.lower() != expected_hash.lower():
            raise RuntimeError(f"SHA-256 mismatch for {filename}. Aborting startup.")
    return True


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response