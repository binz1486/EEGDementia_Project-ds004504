# Project Context — EEG Dementia Research Dashboard (ds004504)

## Hard Rules
- NEVER modify or delete anything inside existing notebooks or `artifacts/`.
- NEVER hardcode research metrics in React components — fetch everything from FastAPI `/api/v1/*`.
- Use `npm` only for the frontend (never Yarn).
- Security requirements:
  - No wildcard CORS (`*`); load `ALLOWED_ORIGINS` strictly from `.env`.
  - Verify SHA-256 checksums against `artifacts/models/checksums.json` before `joblib.load`.
  - Use hardcoded allow-list dictionaries for CSV table keys and PNG figure keys (no raw filenames from URLs).
  - Use Pydantic v2 with `extra="forbid"` and finite-float validation on `POST /api/v1/predict`.
  - No Python tracebacks or local disk paths in API error responses.
  - No file-upload endpoints for model files.
- Display a subtle non-clinical disclaimer: "Research & Educational Prototype — Not for Clinical Diagnosis."
- Color semantics: CN = #0d9488 (teal), FTD = #d97706 (amber), AD = #dc2626 (coral/red).

## Locked Research Facts (Read Dynamically From Artifacts)
- Dataset: OpenNeuro ds004504 v1.0.9 (88 subjects: AD=36, CN=29, FTD=23; 13,160 clean 5s epochs @ 128 Hz, 19 channels, 47 features).
- Winning zero-peek models (pooled n=88):
  - SVM (RBF) on 47 EEG features: Acc 0.625, BalAcc 0.590, Macro-F1 0.581 (AD recall 75.0%, FTD recall 26.1%, CN recall 75.9%).
  - PyTorch 1D CNN fixed epoch 12 on raw EEG: Acc 0.614, BalAcc 0.604, Macro-F1 0.598 (FTD recall 43.5%, AD recall 58.3%, CN recall 79.3%).
- Leakage & validation findings:
  - Random epoch splitting inflated classical ML Macro-F1 by +12.0 pp to +22.1 pp.
  - Early-stopping peeking inflated 1D CNN 5-fold mean Macro-F1 by +8.4 pp (0.678 vs 0.594).
