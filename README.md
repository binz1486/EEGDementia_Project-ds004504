<div align="center">

<!-- ======================== HERO HEADER ======================== -->
<h1>🧠 Explainable & Leakage-Audited Resting-State EEG Dementia Research</h1>
<h3><i>Data Mining, Classical ML, Zero-Peek 1D CNN &amp; Interactive 3D Cortical Dashboard on OpenNeuro ds004504</i></h3>

<p>
  <a href="https://doi.org/10.18112/openneuro.ds004504.v1.0.9">
    <img src="https://img.shields.io/badge/OpenNeuro-ds004504-1e3a8a?style=flat-square" alt="OpenNeuro ds004504" />
  </a>
  <a href="https://doi.org/10.3390/data8060095">
    <img src="https://img.shields.io/badge/Paper-Data%202023%2C%208(6)%2C%2095-0f766e?style=flat-square" alt="Data Descriptor Paper" />
  </a>
  <img src="https://img.shields.io/badge/Validation-Zero--Peek%205--Fold%20Subject%20CV-0d9488?style=flat-square" alt="Zero-Peek CV" />
  <img src="https://img.shields.io/badge/pytest-6%2F6%20passed-15803d?style=flat-square" alt="Tests Passing" />
  <img src="https://img.shields.io/badge/Dataset-CC0--1.0-475569?style=flat-square" alt="Dataset License CC0" />
  <img src="https://img.shields.io/badge/3D%20Mesh-CC%20BY--SA%204.0-b45309?style=flat-square" alt="3D Mesh License" />
</p>

<p>
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.11" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/PyTorch-1D%20CNN-EE4C2C?style=flat-square&logo=pytorch&logoColor=white" alt="PyTorch" />
  <img src="https://img.shields.io/badge/scikit--learn-SVM%20(RBF)-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" alt="scikit-learn" />
  <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=0f172a" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Three.js-3D%20Cortex-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
</p>

<p>
  <a href="#-abstract"><b>Abstract</b></a> ·
  <a href="#-experimental-pipeline"><b>Pipeline</b></a> ·
  <a href="#-key-results--leakage-audit"><b>Results</b></a> ·
  <a href="#-visual-findings-gallery"><b>Figures</b></a> ·
  <a href="#-system-architecture"><b>Architecture</b></a> ·
  <a href="#-quick-start"><b>Quick Start</b></a> ·
  <a href="#-citations--attribution"><b>Cite</b></a>
</p>

</div>

> [!IMPORTANT]
> **Research & Educational Prototype — Not for Clinical Diagnosis.**  
> All model outputs, biomarker simulations, and 3D anatomical overlays are strictly for methodological research, reproducibility, and academic demonstration. No external clinical test set has been validated.

---

<!--
Optional: Once you save dashboard screenshots into docs/screenshots/, uncomment the block below
to showcase your live UI right under the header:

<p align="center">
  <img src="docs/screenshots/overview-3d-brain.png" alt="Overview Dashboard with Interactive 3D Cortical Brain Explorer" width="96%" />
  <br />
  <sub><i>Interactive Overview page featuring KPI cards, SHA-256-verified scorecard, and the 3D Cortical Brain Explorer mapped to 19 EEG 10–20 channels.</i></sub>
</p>
-->

## 📄 Abstract

Resting-state scalp electroencephalography (EEG) offers a low-cost, non-invasive window into neurodegenerative cortical slowing, yet automated classification studies frequently report overly optimistic metrics due to **subject-level data leakage** from random epoch-level train/test splitting. This repository presents a complete, reproducible, and explainable research pipeline on **OpenNeuro `ds004504`** (*n* = 88: **36 AD**, **29 CN**, **23 FTD**; **13,160** clean 5-second windows across 19 channels at 128 Hz).

We integrate three paradigms: (1) **unsupervised and symbolic data mining** (Kruskal-Wallis testing, PCA/t-SNE, K-Means, Ward hierarchical clustering, and Apriori association rules), (2) **classical machine learning** (6 baselines trained on 47 handcrafted spectral/complexity features), and (3) **end-to-end deep learning** (a 5-fold PyTorch 1D CNN trained directly on raw `[19, 640]` waveforms under a **zero-peek protocol** with fixed stopping at Epoch 12). Random epoch splitting inflates 3-class Macro-F1 by **+17.8 to +18.6 percentage points** on leading classical models (up to **+22.1 pp** across the benchmark). Under strict unseen-subject pooling (*n* = 88), **SVM (RBF)** achieves the highest accuracy (**0.625**) and AD recall (**75.0%**), while the **zero-peek 1D CNN** leads in Macro-F1 (**0.598**), Balanced Accuracy (**0.604**), and FTD recall (**43.5%** vs. **26.1%**). Model evidence is cross-checked via SVM permutation importance, CNN input-gradient saliency, and TF-IDF mining across **199 PubMed abstracts**, and deployed in a checksum-verified **FastAPI + React + Three.js** dashboard.

---

## 📊 Cohort & Signal Snapshot

| Diagnostic Group | Code | Subjects (*n*) | Share | Dominant Resting-State EEG Literature Pattern |
| :--- | :---: | :---: | :---: | :--- |
| **Alzheimer's Disease** | ![AD](https://img.shields.io/badge/AD-dc2626?style=flat-square) | **36** | 40.9% | Diffuse background slowing: elevated theta/delta power &amp; reduced posterior alpha. |
| **Cognitively Normal** | ![CN](https://img.shields.io/badge/CN-0d9488?style=flat-square) | **29** | 33.0% | Strong, organized eyes-closed posterior (occipital–parietal) alpha rhythm. |
| **Frontotemporal Dementia** | ![FTD](https://img.shields.io/badge/FTD-d97706?style=flat-square) | **23** | 26.1% | Fronto-temporal shifts &amp; reduced alpha; substantial PSD overlap with AD. |
| **Total Cohort (`ds004504`)** | — | **88** | **100.0%** | **19 channels (10–20) · 128 Hz · 13,160 clean 5-second windows (`[19, 640]`)** |

<details>
<summary><b>🔬 Inspect the 47 Engineered EEG Features (Click to expand)</b></summary>
<br />

| Cortical Region | Mapped 10–20 Channels | Features Extracted (9 per region) | Subtotal |
| :--- | :--- | :--- | :---: |
| **Frontal** | `Fp1, Fp2, F3, F4, F7, F8, Fz` | δ, θ, α, β, γ band powers; θ/α &amp; δ/α ratios; spectral entropy; Hjorth mobility | 9 |
| **Central** | `C3, C4, Cz` | δ, θ, α, β, γ band powers; θ/α &amp; δ/α ratios; spectral entropy; Hjorth mobility | 9 |
| **Temporal** | `T3, T4, T5, T6` | δ, θ, α, β, γ band powers; θ/α &amp; δ/α ratios; spectral entropy; Hjorth mobility | 9 |
| **Parietal** | `P3, P4, Pz` | δ, θ, α, β, γ band powers; θ/α &amp; δ/α ratios; spectral entropy; Hjorth mobility | 9 |
| **Occipital** | `O1, O2` | δ, θ, α, β, γ band powers; θ/α &amp; δ/α ratios; spectral entropy; Hjorth mobility | 9 |
| **Fronto-Posterior Diff** | `Frontal − Occipital/Posterior` | `fp_alpha_diff`, `fp_theta_diff` | 2 |
| **Total Tabular Features** | **19 EEG Electrodes** | — | **47** |

</details>

---

## 🧪 Experimental Pipeline

```mermaid
flowchart LR
    A["<b>NB01</b><br/>Audit &amp; Clean<br/>13,160 epochs @ 128 Hz"] --> B["<b>NB02</b><br/>EDA &amp; Topomaps<br/>PSD · t-SNE · KW tests"]
    B --> C["<b>NB03</b><br/>Data Mining<br/>K-Means · Ward · Apriori"]
    B --> D["<b>NB04</b><br/>Classical ML Audit<br/>Leaky vs. Strict CV"]
    A --> E["<b>NB05</b><br/>PyTorch 1D CNN<br/>Zero-Peek (Fixed Ep 12)"]
    D --> F["<b>NB06</b><br/>Explain &amp; Ground<br/>Perm · Saliency · PubMed"]
    E --> F
    C --> G["<b>FastAPI + React</b><br/>Interactive Dashboard<br/>&amp; 3D Brain Explorer"]
    F --> G
```

---

## 📈 Key Results & Leakage Audit

### Evaluation Metrics (Formal Definitions)

$$\Delta_{\text{leak}} = \left(\text{Macro-F1}_{\text{leaky}} - \text{Macro-F1}_{\text{strict}}\right) \times 100 \text{ pp} \qquad\qquad \text{Macro-F1} = \frac{1}{3} \sum_{c \in \{\text{CN}, \text{FTD}, \text{AD}\}} \frac{2 \cdot \text{Precision}_c \cdot \text{Recall}_c}{\text{Precision}_c + \text{Recall}_c}$$

### 1. Master Pooled Out-of-Fold Scorecard (Unseen Subjects, *n* = 88)

| Model Paradigm | Accuracy | Balanced Acc | Macro-F1 | CN Recall | FTD Recall | AD Recall | Deployment Mode |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **SVM (RBF) — 47 EEG Features (NB04)** | **0.625** | 0.590 | 0.581 | 75.9% | 26.1% | **75.0%** | 🟢 Live API (`/predict`) |
| **PyTorch 1D CNN — Fixed Ep 12 (NB05)** | 0.614 | **0.604** | **0.598** | 79.3% | **43.5%** | 58.3% | 🔵 Saved Zero-Peek OOF |
| **50/50 Blend — SVM + 1D CNN (Untuned)** | 0.602 | 0.581 | 0.572 | **82.8%** | 30.4% | 61.1% | 🔵 Saved Zero-Peek OOF |

### 2. Classical ML Leakage Audit (`04_leakage_audit_3class.csv`, 5-Fold CV)

| Model | Leaky Ep Acc | Leaky Ep F1 | Strict Ep Acc | Strict Ep F1 (± std) | Inflation Gap | Strict Subj F1 (± std) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **SVM (RBF)** | 0.669 | 0.660 | 0.529 | 0.481 ± 0.025 | **+17.8 pp** | **0.581 ± 0.060** |
| **Random Forest** | 0.690 | 0.671 | 0.530 | 0.485 ± 0.035 | **+18.6 pp** | 0.567 ± 0.043 |

> **Key Takeaway:** Random epoch-level splitting leaks subject identity across train and test folds, inflating Macro-F1 by **+17.8 to +18.6 pp** on SVM/RF (and up to **+22.1 pp** across the full 6-baseline classical audit). Once leakage is eliminated, handcrafted spectral features (**SVM**) excel at **AD recall (75.0%)**, whereas raw-waveform **1D CNN** modeling boosts **FTD recall from 26.1% to 43.5%**—demonstrating complementary signal capture across paradigms.

---

## 🖼️ Visual Findings Gallery

### 1. Leakage Quantification & Zero-Peek Performance (NB04–NB06)

<table align="center" width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/04_leakage_gap_chart.png" width="100%" alt="Classical ML Leakage Gap Chart" />
      <br /><sub><b>Figure 1a.</b> Inflation gap between leaky random epoch CV and strict unseen-subject CV (NB04).</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/06_zero_peek_confusion_matrices.png" width="100%" alt="Zero-Peek Confusion Matrices" />
      <br /><sub><b>Figure 1b.</b> Pooled unseen-subject confusion matrices across SVM, 1D CNN, and 50/50 Blend (<i>n</i> = 88).</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/05_cnn_learning_curves.png" width="100%" alt="PyTorch 1D CNN Learning Curves" />
      <br /><sub><b>Figure 1c.</b> 5-fold PyTorch 1D CNN learning curves evaluated at fixed stopping Epoch 12 (NB05).</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/04_confusion_matrices_strict.png" width="100%" alt="Strict Classical ML Confusion Matrices" />
      <br /><sub><b>Figure 1d.</b> Strict subject-level confusion matrices for classical ML baselines (NB04).</sub>
    </td>
  </tr>
</table>

### 2. Cross-Paradigm Explainability & PubMed Grounding (NB06)

<table align="center" width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/06_cnn_saliency_channels_regions.png" width="100%" alt="1D CNN Input-Gradient Saliency" />
      <br /><sub><b>Figure 2a.</b> 1D CNN input-gradient saliency aggregated across 19 channels and 5 cortical regions.</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/06_svm_permutation_importance.png" width="100%" alt="SVM Permutation Feature Importance" />
      <br /><sub><b>Figure 2b.</b> Permutation importance ranking of the 47 spectral &amp; complexity biomarkers (SVM RBF).</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="artifacts/figures/06_pubmed_tfidf_biomarkers.png" width="76%" alt="PubMed TF-IDF Biomarker Evidence" />
      <br /><sub><b>Figure 2c.</b> Top TF-IDF terms and biomarker mentions mined from 199 PubMed resting-state dementia EEG abstracts.</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>📂 Expand Spectral EDA &amp; Unsupervised Data-Mining Figures (NB02–NB03)</b></summary>
<br />

<table align="center" width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/02_scalp_topomaps_theta_alpha.png" width="100%" alt="Scalp Topomaps Theta vs Alpha" />
      <br /><sub><b>Figure 3a.</b> Group-averaged theta &amp; alpha scalp topomaps (<i>n</i> = 88).</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/02_group_psd_all_subjects.png" width="100%" alt="Group PSD Across All Subjects" />
      <br /><sub><b>Figure 3b.</b> Group power spectral density (PSD) curves showing slowing in AD/FTD vs. CN.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/02_top6_feature_boxplots.png" width="100%" alt="Top 6 Feature Boxplots" />
      <br /><sub><b>Figure 3c.</b> Distribution of the top 6 discriminative EEG biomarkers across CN, FTD, and AD.</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/02_pca_and_tsne_leakage_visual.png" width="100%" alt="PCA and t-SNE Leakage Visualization" />
      <br /><sub><b>Figure 3d.</b> PCA &amp; t-SNE projection revealing strong subject-identity clustering (why random splits leak).</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="artifacts/figures/03_kmeans_elbow_silhouette.png" width="100%" alt="K-Means Elbow and Silhouette" />
      <br /><sub><b>Figure 3e.</b> K-Means elbow and silhouette analysis (NB03).</sub>
    </td>
    <td width="50%" align="center">
      <img src="artifacts/figures/03_hierarchical_dendrogram_ward.png" width="100%" alt="Hierarchical Dendrogram Ward" />
      <br /><sub><b>Figure 3f.</b> Ward-linkage hierarchical clustering dendrogram (NB03).</sub>
    </td>
  </tr>
</table>

</details>

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend · React + Vite + Tailwind CSS v4 (port 5173)"]
        UI1["Overview + 3D Cortical Brain<br/>(Three.js · GLTFLoader · Draco)"]
        UI2["Data Explorer &amp; Symbolic Rules<br/>(Searchable Cohort · Apriori)"]
        UI3["Leakage Benchmark &amp; Explainability<br/>(Recharts · Curated Figures)"]
        UI4["Live Patient Sandbox<br/>(47 Features · Dual Model Compare)"]
    end

    subgraph API["Backend · FastAPI (Python 3.11 · port 8000)"]
        SEC["Security Layer<br/>CORS · Security Headers · slowapi (30/min)<br/>Allow-lists · Pydantic Bounds"]
        CHK["Startup Integrity Gate<br/>SHA-256 Checksum Check"]
        RT["/api/v1 Endpoints<br/>health · summary · subjects<br/>tables · figures · predict"]
    end

    subgraph Store["Curated Artifacts (artifacts/)"]
        M["models/<br/>best_classical_3class.joblib<br/>feature_cols.json · checksums.json"]
        D["data/<br/>dashboard_summary.json<br/>features_person_region.csv"]
        T["tables/ (14 CSVs) &amp; figures/ (13 PNGs)"]
    end

    Client <-->|"JSON / PNG over HTTP"| SEC
    SEC --> RT
    CHK --> M
    RT --> M
    RT --> D
    RT --> T
```

### Interactive Dashboard Routes

| Route | View | Key Interactive Capabilities |
| :--- | :--- | :--- |
| `/` | **Overview** | KPI cards, **3D Cortical Brain Explorer** (360° orbit, zoom, 19 EEG sensors, AD/FTD/CN pattern toggle, anatomical hover tooltips), 6-step pipeline strip, live OOF scorecard. |
| `/data-explorer` | **Data Explorer** | Spectral EDA PNG gallery + searchable, group-filterable table of all 88 subjects merged with out-of-fold predictions. |
| `/symbolic-rules` | **Symbolic Rules** | K-Means elbow/silhouette, Ward dendrogram, clustering comparison table, and top Apriori association rules. |
| `/leakage-benchmark` | **Leakage Benchmark** | Interactive Recharts bar chart (*Leaky Random Split* / *Strict Subject CV* / *Compare Gap*) + full audit metrics table. |
| `/explainability` | **Explainability** | CNN learning curves, gradient saliency, SVM permutation importance, zero-peek confusion matrices, and PubMed TF-IDF evidence. |
| `/sandbox` | **Live Sandbox** | Select any cohort subject (`sub-001`–`sub-088`), tweak 6 key spectral biomarkers, invoke **live SVM (RBF)** inference (`POST /api/v1/predict`), inspect matched **Apriori rules**, and compare against saved **1D CNN** &amp; **50/50 Blend** outputs. |

> [!NOTE]
> **Honest Visualization & Inference Scope:**  
> - **Live vs. Precomputed:** Only **SVM (RBF)** runs live on the 47 tabular features; the **PyTorch 1D CNN** serves precomputed unseen-subject predictions (`pred_cnn`, `pred_blend`) so slider edits never falsely imply raw-waveform re-inference.  
> - **3D Brain Explorer:** Displays conceptual regional overlays on a healthy reference anatomical mesh (with optional cranial-nerve toggle) rather than a patient MRI or inverse-solution source map.

### Security & Integrity Controls
* **Startup SHA-256 Gate:** Aborts server startup if any serialized artifact in `artifacts/models/checksums.json` is missing or tampered with.
* **Path-Traversal Prevention:** CSVs and PNGs are served strictly through hardcoded allow-lists (`ALLOWED_TABLES`, `ALLOWED_FIGURES`) plus regex validation on `participant_id` (`^sub-[A-Za-z0-9_-]{1,20}$`).
* **Strict Payload Validation:** `POST /api/v1/predict` enforces `extra="forbid"`, exact 47-key matching, finite floats, and padded cohort min/max bounds.
* **Browser & Abuse Hardening:** `slowapi` rate limiting (`30/minute` default), strict CORS origins, masked 500 errors, disabled Swagger docs when `APP_ENV=production`, and standard security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`).

---

## 🚀 Quick Start

### Prerequisites
* **Python 3.11** (Conda environment `eeg-backend`)
* **Node.js** &amp; **npm**

### 1. Clone &amp; Configure Backend (`FastAPI`)
```powershell
git clone [https://github.com/binz1486/EEGDementia_Project-ds004504.git](https://github.com/binz1486/EEGDementia_Project-ds004504.git)
cd EEGDementia_Project-ds004504\backend
conda activate eeg-backend
pip install -r requirements.txt
copy .env.example .env
```

> [!TIP]
> **Exact Training Parity:** If `best_classical_3class.joblib` was serialized with `scikit-learn 1.6.1`, run `pip install scikit-learn==1.6.1` inside `eeg-backend` to eliminate `InconsistentVersionWarning` and match training predictions exactly.

Verify tests (`6/6 passed`) and start the API server:
```powershell
pytest -v
uvicorn app.main:app --reload --port 8000
```
Health check: `http://127.0.0.1:8000/api/v1/health` · Dev Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Configure &amp; Run Frontend (`React + Vite + Tailwind v4`)
In a second terminal:
```powershell
cd EEGDementia_Project-ds004504\frontend
npm install

# Copy Three.js offline Draco decoder for compressed .glb meshes
New-Item -ItemType Directory -Force -Path "public\models", "public\draco" | Out-Null
Copy-Item "node_modules\three\examples\jsm\libs\draco\gltf\*" "public\draco\" -Force

# Place brain.glb (from itayinbarr/brainproject) into frontend\public\models\brain.glb
npm run dev
```
Open **`http://localhost:5173`** (or preview any local `.glb` using the **Load .glb** button in the 3D Explorer). Build check: `npm run build`.

<details>
<summary><b>🔌 REST API Reference &amp; Example Request</b></summary>
<br />

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service status, model loaded flag, SHA-256 verification status, feature count. |
| `GET` | `/api/v1/summary` | Returns `dashboard_summary.json` metadata. |
| `GET` | `/api/v1/subjects` | Lists all 88 subjects merged with OOF predictions. |
| `GET` | `/api/v1/subjects/{participant_id}` | Single subject record (e.g., `sub-001`). |
| `GET` | `/api/v1/tables/{table_key}` | Allow-listed CSV table as `{ key, columns, rows }`. |
| `GET` | `/api/v1/figures/{figure_key}` | Streams an allow-listed PNG figure. |
| `POST` | `/api/v1/predict` | Live SVM (RBF) inference (47 features) + matched Apriori rules. |

```powershell
Invoke-RestMethod -Uri "[http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health)" | ConvertTo-Json
```

</details>

<details>
<summary><b>🗂️ Repository Structure</b></summary>
<br />

```text
EEGDementia_Project-ds004504/
├── artifacts/
│   ├── data/                # dashboard_summary.json, features_person_region.csv
│   ├── figures/             # 13 curated PNG figures (NB02–NB06)
│   ├── models/              # best_classical_3class.joblib, feature_cols.json, checksums.json
│   └── tables/              # 14 curated CSV tables (NB03–NB06)
├── backend/
│   ├── app/
│   │   ├── api/v1/          # health.py, dashboard.py, predict.py
│   │   ├── core/            # config.py, security.py, artifacts.py
│   │   ├── schemas/         # predict.py (strict Pydantic validation)
│   │   ├── services/        # inference.py (SVM + Apriori matching)
│   │   └── main.py
│   ├── tests/test_api.py    # 6/6 API, checksum, validation & security tests
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/
    │   ├── draco/           # Offline Three.js Draco glTF decoder
    │   └── models/brain.glb # Anatomical brain mesh (CC BY-SA 4.0)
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

</details>

---

## 🔭 Limitations & Future Directions

* **Cohort Size & External Generalization:** *n* = 88 (`FTD = 23`) from a single recording site yields notable fold variance (e.g., ±0.060 Macro-F1 std on strict SVM). Multi-site, cross-device, and longitudinal cohorts (including MCI-to-dementia) are required next steps.
* **Resolving the FTD Bottleneck:** AD vs. FTD overlap limits summary PSD models. Explore functional connectivity & graph representations (coherence, phase-lag index, GNNs), Riemannian covariance geometry, class-balanced/focal losses, and multimodal fusion.
* **Calibrated Ensembling:** Replace the untuned 50/50 blend (`0.572` Macro-F1) with nested-CV temperature scaling and weighted stacking to capture both SVM's AD recall and the 1D CNN's FTD recall.
* **Live 1D CNN Inference & Source Localization:** Add the 5-fold `.pt` checkpoints for raw `[19, 640]` epoch inference alongside SVM, and project inverse solutions (e.g., sLORETA/eLORETA) or per-subject CNN saliency directly onto the 3D cortex.

---

## 📚 Citations & Attribution

### Dataset & Data Descriptor (`OpenNeuro ds004504`)
<details>
<summary><b>Show BibTeX citations</b></summary>

```bibtex
@misc{miltiadous2023ds004504,
  author       = {Miltiadous, Andreas and Tzimourta, Katerina D. and Afrantou, Theodora and
                  Ioannidis, Panagiotis and Grigoriadis, Nikolaos and Tsalikakis, Dimitrios G. and
                  Angelidis, Pantelis and Tsipouras, Markos G. and Glavas, Evripidis and
                  Giannakeas, Nikolaos and Tzallas, Alexandros T.},
  title        = {A dataset of EEG recordings from: Alzheimer's disease, Frontotemporal dementia and Healthy subjects},
  year         = {2023},
  publisher    = {OpenNeuro},
  doi          = {10.18112/openneuro.ds004504.v1.0.9}
}

@article{miltiadous2023data,
  author       = {Miltiadous, Andreas and Tzimourta, Katerina D. and Afrantou, Theodora and
                  Ioannidis, Panagiotis and Grigoriadis, Nikolaos and Tsalikakis, Dimitrios G. and
                  Angelidis, Pantelis and Tsipouras, Markos G. and Glavas, Evripidis and
                  Giannakeas, Nikolaos and Tzallas, Alexandros T.},
  title        = {A Dataset of Scalp EEG Recordings of Alzheimer's Disease, Frontotemporal Dementia and Healthy Subjects from Routine EEG},
  journal      = {Data},
  volume       = {8},
  number       = {6},
  pages        = {95},
  year         = {2023},
  doi          = {10.3390/data8060095}
}
```

</details>

### 3D Brain Mesh Attribution
3D anatomical brain geometry (`frontend/public/models/brain.glb`) is sourced from [`itayinbarr/brainproject`](https://github.com/itayinbarr/brainproject) and licensed under **Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)**, **© Z-Anatomy contributors and BodyParts3D / DBCLS** (The Database Center for Life Science). Keep this attribution and share-alike notice with any redistributed or modified copy of the `.glb` asset; source-code licenses do not relicense the 3D model.

---

<div align="center">

### Author

**Binyameen** · Department of Computer Science, University of Narowal  

<p>
  <a href="https://github.com/binz1486">
    <img src="https://img.shields.io/badge/GitHub-binz1486-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://linkedin.com/in/binz1486">
    <img src="https://img.shields.io/badge/LinkedIn-binz1486-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://orcid.org/0009-0009-6395-063X">
    <img src="https://img.shields.io/badge/ORCID-0009--0009--6395--063X-A6CE39?style=flat-square&logo=orcid&logoColor=white" alt="ORCID" />
  </a>
</p>

<sub>Built with methodological rigor for honest, explainable resting-state EEG dementia research.</sub>

</div>
