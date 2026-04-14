# CreditRisk AI - Explainable Lending Dashboard

CreditRisk AI is a full-stack FinTech application that predicts loan default risk and provides transparent, per-applicant explanations using SHAP.

This project demonstrates production-style AI engineering: model training, API serving, explainability, modern frontend UX, containerization, and CI automation.

## Why This Project Matters

Traditional lending models are often black boxes. CreditRisk AI shows how to combine predictive performance with decision transparency so underwriting teams can justify outcomes to stakeholders and applicants.

## Demo

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- Endpoint: `POST /predict`

> Add your hosted links here after deployment:
>
> - Live App: `https://your-frontend-url`
> - Live API Docs: `https://your-backend-url/docs`

## Tech Stack

- **Backend:** FastAPI, Pydantic, Uvicorn
- **ML:** Scikit-learn (Random Forest Classifier), NumPy, Pandas
- **Explainability:** SHAP (top feature impact per prediction)
- **Frontend:** React (Vite), Tailwind CSS, Lucide React, Recharts
- **DevOps:** Docker, Docker Compose, GitHub Actions CI

## Key Features

- Synthetic borrower dataset generation (`1,000` records) via `backend/train_model.py`
- Random Forest training and artifact persistence (`backend/artifacts/model.pkl`)
- Explainable predictions through SHAP for each individual applicant
- Risk decision output:
  - `probability` of default
  - `status` (`Approved` / `Rejected`) with `0.5` threshold
  - top 3 SHAP drivers with direction (`helps` / `hurts`)
- Multi-step borrower intake form for structured data entry
- Results dashboard with risk gauge, SHAP chart, and plain-language "Why?" insights

## System Architecture

```text
React + Tailwind UI
       |
       |  POST /predict
       v
FastAPI Inference Service
       |
       |  load model.pkl + run SHAP
       v
Scikit-learn RandomForest + SHAP Explainer
```

## Project Structure

```text
creditrisk AI/
  backend/
    app/
      main.py
      schemas.py
    artifacts/
    requirements.txt
    train_model.py
  frontend/
    src/
      components/
        RiskMeter.jsx
        ShapImpactChart.jsx
      App.jsx
      main.jsx
      index.css
    package.json
  assets/
    screenshots/
      .gitkeep
  .github/
    workflows/
      ci.yml
  docker-compose.yml
  Dockerfile.backend
  Dockerfile.frontend
  .gitignore
  README.md
```

## Local Setup

### 1) Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python train_model.py
uvicorn app.main:app --reload --port 8000
```

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

## Run with Docker

```bash
docker compose up --build
```

Services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

## API Example

### POST `/predict`

Request:

```json
{
  "age": 32,
  "annual_income": 72000,
  "debt_to_income_ratio": 0.29,
  "credit_score": 690,
  "years_at_job": 4,
  "prior_defaults": 0
}
```

Response:

```json
{
  "probability": 0.273,
  "status": "Approved",
  "explanation": [
    {
      "feature": "credit_score",
      "impact": -0.108,
      "direction": "helps",
      "reason": "Credit Score helps approval confidence"
    }
  ]
}
```

## CI/CD

GitHub Actions workflow: `.github/workflows/ci.yml`

Pipeline includes:
- backend dependency install
- model training in CI
- FastAPI import smoke check
- frontend dependency install
- production build validation

## Screenshots

Add images to `assets/screenshots/` and keep these references:

```md
![Dashboard Overview](assets/screenshots/dashboard-overview.png)
![Risk Meter](assets/screenshots/risk-meter.png)
![SHAP Drivers](assets/screenshots/shap-drivers.png)
```

## Resume-Ready Impact (Suggested Metrics)

After a few runs, add measurable outcomes here:
- Model quality (Accuracy, ROC-AUC, Precision, Recall)
- Latency (`p95` API response time)
- Reliability (CI pass rate, build time)
- UX (form completion flow, error handling coverage)

## Future Enhancements

- Add real dataset integration + drift monitoring
- Add authentication and role-based analyst dashboards
- Add model registry/versioning and A/B model comparison
- Add comprehensive unit/integration tests (`pytest`, `vitest`)

## GitHub Quick Start

```bash
git init
git add .
git commit --trailer "Made-with: Cursor" -m "Initial commit: CreditRisk AI dashboard"
```
