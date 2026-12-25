# EEG-Dementia_Project-ds004504

# EEG-Dementia Research Pipeline & Interactive Dashboard (OpenNeuro ds004504)

> **Research & Educational Prototype — Not for Clinical Diagnosis.**
> All predictions, scores, and 3D anatomical overlays are intended strictly for reproducible research, education, and methodological demonstration.

An end-to-end, leakage-audited resting-state EEG classification pipeline and full-stack interactive web dashboard built on **OpenNeuro `ds004504`** (`n = 88`: **36 AD**, **29 CN**, **23 FTD**). The project bridges **data mining** (spectral feature engineering, clustering, Apriori rules, PubMed TF-IDF text mining), **classical ML** (SVM RBF), and **deep learning** (zero-peek PyTorch 1D CNN) inside a checksum-verified **FastAPI + React + Three.js** application.

---

## Key Objectives & Contributions

1. **Leakage Quantification:** Measures how naive random epoch-level train/test splitting artificially inflates resting-state EEG accuracy compared with strict unseen-subject 5-fold cross-validation.
2. **Zero-Peek Deep Learning Benchmark:** Compares 47 handcrafted spectral/complexity biomarkers (**SVM RBF**) against an end-to-end raw-waveform **PyTorch 1D CNN** evaluated with a fixed stopping point (Epoch 12) to prevent peeking at test folds.
3. **Neuro-Symbolic & Cross-Paradigm Explainability:** Connects model behavior back to K-Means/Ward clustering, Apriori association rules, SVM permutation importance, 1D CNN input-gradient saliency, and TF-IDF mining across **199 PubMed abstracts**.
4. **Secure, Interactive Deployment:** Serves curated research artifacts through a SHA-256-verified FastAPI backend and visualizes them across a 6-page React dashboard featuring live SVM inference and a 3D anatomical cortical explorer.

---

## Dataset Summary

* **Source:** OpenNeuro `ds004504` — *A dataset of EEG recordings from: Alzheimer's disease, Frontotemporal dementia and Healthy subjects* (`CC0`)
* **Cohort:** 88 subjects (**36 AD**, **29 CN**, **23 FTD**), eyes-closed resting state
* **Montage & Processing:** 19 standard 10–20 channels (`Fp1, Fp2, F3, F4, F7, F8, Fz, C3, C4, Cz, T3, T4, T5, T6, P3, P4, Pz, O1, O2`), resampled to **128 Hz** and segmented into **13,160** clean 5-second epochs (`[19, 640]`)
* **Tabular Feature Set (47 features):** Delta, theta, alpha, beta, and gamma band powers; theta/alpha and delta/alpha ratios; spectral entropy; and Hjorth mobility across 5 cortical regions (*frontal, central, temporal, parietal, occipital*), plus `fp_alpha_diff` and `fp_theta_diff`.

---

## Six-Notebook Research Pipeline

| Notebook       | Stage              | Summary                                                                                                                                                                            |
| -------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **NB01** | Audit & Clean      | Quality audit, resampling to 128 Hz, and segmentation into 13,160 clean 5-second epochs.                                                                                           |
| **NB02** | EDA & Topomaps     | Group PSD curves, theta/alpha scalp topomaps, Kruskal-Wallis tests, top-6 boxplots, and PCA/t-SNE leakage visualization.                                                           |
| **NB03** | Rules & Clustering | K-Means (elbow/silhouette), Ward hierarchical dendrogram, and Apriori symbolic association rule mining.                                                                            |
| **NB04** | Classical ML Audit | Leaky random epoch split vs. strict unseen-subject 5-fold CV across 6 baselines (`SVM (RBF)`, `Random Forest`, `Grad Boosting`, `KNN (k=11)`, `LogReg (L2)`, `Dummy`). |
| **NB05** | 1D CNN Zero-Peek   | 5-fold PyTorch 1D CNN trained directly on raw `[19, 640]` EEG windows with fixed stopping at Epoch 12.                                                                           |
| **NB06** | Explain & PubMed   | SVM permutation importance, CNN channel/region input-gradient saliency, zero-peek confusion matrices, cross-paradigm alignment, and PubMed TF-IDF (199 abstracts).                 |

---

## Headline Results

### Master Pooled Out-of-Fold Scorecard (Unseen Subjects, `n = 88`)

| Model                                                     |       Acc       |     BalAcc     |    Macro-F1    |    CN Recall    |   FTD Recall   |    AD Recall    |
| --------------------------------------------------------- | :-------------: | :-------------: | :-------------: | :-------------: | :-------------: | :-------------: |
| **SVM (RBF) — 47 EEG Features (NB04)**             | **0.625** |      0.590      |      0.581      |      75.9%      |      26.1%      | **75.0%** |
| **PyTorch 1D CNN — Fixed Ep 12 (NB05 Zero-Peek)**  |      0.614      | **0.604** | **0.598** |      79.3%      | **43.5%** |      58.3%      |
| **50/50 Blend — SVM + Zero-Peek 1D CNN (Untuned)** |      0.602      |      0.581      |      0.572      | **82.8%** |      30.4%      |      61.1%      |

### Classical ML Leakage Audit Highlights (NB04, 3-Class Macro-F1)

Random epoch-level splitting inflates performance by up to **+22.1 percentage points** across the classical benchmark:

| Model                   | Leaky Epoch F1 | Strict Epoch F1 |   Inflation Gap   | Strict Subject F1 (± std) |
| ----------------------- | :------------: | :-------------: | :----------------: | :------------------------: |
| **SVM (RBF)**     |     0.660     |      0.481      | **+17.8 pp** |       0.581 ± 0.060       |
| **Random Forest** |     0.671     |      0.485      | **+18.6 pp** |       0.567 ± 0.043       |

> **Why this matters:** Handcrafted PSD features (**SVM**) excel on AD (`75.0%` recall), whereas raw-waveform **1D CNN** modeling boosts FTD recall from `26.1%` to `43.5%` and achieves the best balanced accuracy (`0.604`) and Macro-F1 (`0.598`).

---

## Dashboard Pages

| Route                  | Page                        | What It Shows                                                                                                                                                                                                                                                                   |
| ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                  | **Overview**          | Headline KPI cards, interactive **3D Cortical Brain Explorer**, 6-notebook pipeline strip, and live pooled OOF scorecard.                                                                                                                                                 |
| `/data-explorer`     | **Data Explorer**     | Scalp topomaps, group PSD, feature boxplots, PCA/t-SNE leakage visuals, and a searchable/filterable table of all 88 subjects.                                                                                                                                                   |
| `/symbolic-rules`    | **Symbolic Rules**    | K-Means elbow/silhouette chart, Ward dendrogram, clustering comparison metrics, and top Apriori association rules.                                                                                                                                                              |
| `/leakage-benchmark` | **Leakage Benchmark** | Interactive Recharts bar chart toggling **Leaky Random Split**, **Strict Subject CV**, and **Compare Gap**, plus the full audit table.                                                                                                                        |
| `/explainability`    | **Explainability**    | 1D CNN learning curves, channel/region gradient saliency, SVM permutation importance, zero-peek confusion matrices, and PubMed TF-IDF evidence.                                                                                                                                 |
| `/sandbox`           | **Live Sandbox**      | Load any subject (`sub-001`–`sub-088`), adjust 6 key spectral biomarkers, run **live SVM (RBF)** inference via `POST /api/v1/predict`, view matched **Apriori rules**, and compare against saved **1D CNN** and **50/50 Blend** OOF predictions. |

> **Note on Inference Modes:** The **SVM (RBF)** runs **live** in FastAPI on the 47 tabular features. The **PyTorch 1D CNN** displays its **precomputed** held-out raw-waveform predictions (`pred_cnn`, `pred_blend`) so the backend stays lightweight and slider edits never falsely imply raw-waveform re-inference.
> **Note on 3D Brain Explorer:** Displays conceptual regional patterns on a healthy reference anatomical mesh (with optional 19 EEG 10–20 sensor overlays and cranial nerve toggle)—it is an educational aid, **not** a patient MRI or inverse-solution source map.

---

## Architecture & Project Structure

```text
EEGDementia_Project-ds004504/
├── artifacts/
│   ├── data/                # dashboard_summary.json, features_person_region.csv
│   ├── figures/             # 13 curated PNG figures from NB02–NB06
│   ├── models/              # best_classical_3class.joblib, feature_cols.json, checksums.json
│   └── tables/              # 14 curated CSV tables from NB03–NB06
├── backend/
│   ├── app/
│   │   ├── api/v1/          # health.py, dashboard.py, predict.py
│   │   ├── core/            # config.py, security.py, artifacts.py
│   │   ├── schemas/         # predict.py (strict Pydantic validation)
│   │   ├── services/        # inference.py (SVM + Apriori matching)
│   │   └── main.py
│   ├── tests/
│   │   └── test_api.py      # 6/6 API, checksum, validation & security tests
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/
    │   ├── draco/           # Offline Three.js Draco glTF decoder
    │   └── models/
    │       └── brain.glb    # Anatomical brain mesh (CC BY-SA 4.0)
    ├── src/
    │   ├── api/client.js
    │   ├── components/      # Layout, MetricCard, StateViews, Brain3DViewer
    │   ├── pages/           # Overview, DataExplorer, SymbolicRules,
    │   │                    # LeakageBenchmark, Explainability, LiveSandbox
    │   ├── App.jsx
    │   ├── index.css        # Tailwind CSS v4 clinical-slate theme
    │   └── main.jsx
    ├── index.html
    └── vite.config.js
```

### Security & Integrity Controls (FastAPI)

* **Startup Checksum Verification:** Refuses to start if `best_classical_3class.joblib` (or any file listed in `artifacts/models/checksums.json`) fails SHA-256 verification.
* **Path-Traversal Prevention:** Tables and figures are served exclusively via hardcoded key allow-lists (`ALLOWED_TABLES`, `ALLOWED_FIGURES`) and strict regex validation for `participant_id`.
* **Strict Inference Validation:** `POST /api/v1/predict` enforces `extra="forbid"`, exact 47-feature key matching, finite numeric values, and realistic cohort min/max bounds with padding.
* **Abuse & Browser Hardening:** Rate limiting via `slowapi` (`30/minute` default on `/predict`), strict CORS origins, disabled OpenAPI docs when `APP_ENV=production`, generic 500 error masking, and security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

---

## API Reference (`/api/v1`)

| Method   | Endpoint                              | Description                                                                                               |
| -------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/v1/health`                    | Service status, model loaded flag, SHA-256 verification status, and feature count.                        |
| `GET`  | `/api/v1/summary`                   | Returns `dashboard_summary.json` cohort and experiment metadata.                                        |
| `GET`  | `/api/v1/subjects`                  | Lists all 88 subjects merged with out-of-fold predictions (`pred_svm`, `pred_cnn`, `pred_blend`).   |
| `GET`  | `/api/v1/subjects/{participant_id}` | Single subject record (e.g., `sub-001`); validated by regex.                                            |
| `GET`  | `/api/v1/tables/{table_key}`        | Returns an allow-listed CSV table as `{ key, columns, rows }`.                                          |
| `GET`  | `/api/v1/figures/{figure_key}`      | Streams an allow-listed PNG figure.                                                                       |
| `POST` | `/api/v1/predict`                   | Runs live SVM (RBF) inference on all 47 features and returns class probabilities + matched Apriori rules. |

---

## Local Setup

### Prerequisites

* **Python 3.11** (Conda environment `eeg-backend`)
* **Node.js** & **npm**

### 1. Clone the Repository

```powershell
git clone <your-repo-url>
cd EEGDementia_Project-ds004504
```

### 2. Backend Setup (FastAPI)

```powershell
cd backend
conda activate eeg-backend
pip install -r requirements.txt
copy .env.example .env
```

> **Reproducibility Tip:** If your serialized model was exported with `scikit-learn 1.6.1`, pin `scikit-learn==1.6.1` in `eeg-backend` to silence `InconsistentVersionWarning` and guarantee exact parity with training.

Run the test suite (`6/6 passed`):

```powershell
pytest -v
```

Start the API server:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Verify at `http://127.0.0.1:8000/api/v1/health` and inspect Swagger docs at `http://127.0.0.1:8000/docs` (development mode only).

### 3. Frontend Setup (React + Vite + Tailwind CSS v4)

Open a second terminal:

```powershell
cd frontend
npm install
```

Copy Three.js's offline Draco decoder so compressed `.glb` meshes load without external CDNs:

```powershell
New-Item -ItemType Directory -Force -Path "public\models", "public\draco" | Out-Null
Copy-Item "node_modules\three\examples\jsm\libs\draco\gltf\*" "public\draco\" -Force
```

Place the anatomical brain mesh (`brain.glb` from [itayinbarr/brainproject](https://github.com/itayinbarr/brainproject) or an equivalent CC-licensed `.glb`) inside `frontend/public/models/brain.glb`. You can also preview a local `.glb` directly from the **Load .glb** button in the UI.

Start the dev server:

```powershell
npm run dev
```

Open `http://localhost:5173`.

To verify a production build:

```powershell
npm run build
```

---

## Environment Variables

### `backend/.env`

```env
APP_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,[http://127.0.0.1:5173](http://127.0.0.1:5173)
ARTIFACTS_DIR=../artifacts
ENABLE_DOCS=true
RATE_LIMIT_PREDICT=30/minute
```

### `frontend/.env`

```env
VITE_API_BASE_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)
```

> Never commit `.env` files—only `.env.example` templates belong in version control.

---

## Deployment Notes (Optional Free Hosting)

* **Frontend (Vercel):** Set **Root Directory** to `frontend`, add `VITE_API_BASE_URL` pointing to your live backend HTTPS URL, and deploy.
* **Backend (Render Web Service):**
  * **Build Command:** `pip install -r requirements.txt`
  * **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port \$PORT`
  * Set `APP_ENV=production`, `ALLOWED_ORIGINS` to your Vercel domain, and ensure `ARTIFACTS_DIR` resolves correctly relative to the service working directory.

---

## Limitations & Future Work

* **Small Single-Site Cohort:** `n = 88` (`FTD = 23`) produces non-trivial fold variance; external multi-site and longitudinal datasets are required before any clinical generalization claim.
* **FTD vs. AD Overlap:** Summary PSD features struggle to distinguish FTD from AD. Future experiments should explore functional connectivity/graph metrics (coherence, phase-lag index, GNNs), Riemannian covariance methods, focal/class-balanced losses, and multimodal data.
* **Probability Calibration & Ensembling:** Replace the untuned 50/50 blend (`0.572` Macro-F1) with nested-CV temperature scaling and weighted stacking.
* **Live 1D CNN Inference:** Add the 5-fold `.pt` checkpoints, exact preprocessing/normalization code, and raw `[19, 640]` epoch upload/selection to serve real-time deep learning inference alongside SVM.
* **True Source Localization:** Project patient-specific inverse solutions (e.g., sLORETA/eLORETA) or per-subject CNN saliency directly onto the 3D cortex instead of conceptual educational overlays.

---

## Citations, Attribution & Licenses

### Dataset Citation (`ds004504`)

> Andreas Miltiadous, Katerina D. Tzimourta, Theodora Afrantou, Panagiotis Ioannidis, Nikolaos Grigoriadis, Dimitrios G. Tsalikakis, Pantelis Angelidis, Markos G. Tsipouras, Evripidis Glavas, Nikolaos Giannakeas, and Alexandros T. Tzallas (2023). *A dataset of EEG recordings from: Alzheimer's disease, Frontotemporal dementia and Healthy subjects.* OpenNeuro. `doi:10.18112/openneuro.ds004504.v1.0.9` (License: **CC0**).

Data descriptor paper:

> A. Miltiadous et al., *"A Dataset of Scalp EEG Recordings of Alzheimer's Disease, Frontotemporal Dementia and Healthy Subjects from Routine EEG,"* *Data*, vol. 8, no. 6, p. 95, May 2023. `doi:10.3390/data8060095`.

### 3D Brain Mesh Attribution

> 3D anatomical brain geometry (`frontend/public/models/brain.glb`) is sourced from [`itayinbarr/brainproject`](https://github.com/itayinbarr/brainproject) and licensed under **Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)**, **© Z-Anatomy contributors and BodyParts3D / DBCLS** (The Database Center for Life Science).
> Keep this attribution and CC BY-SA 4.0 notice with any redistributed copy or modified version of the `.glb` model; code licenses do **not** relicense the 3D model.

### Author

**Binyameen** — GitHub: [@binz1486](https://github.com/binz1486)

linked.com/in/binz1486
