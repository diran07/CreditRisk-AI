import os

import joblib
import numpy as np
import pandas as pd
import shap
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .schemas import ExplanationItem, PredictionRequest, PredictionResponse

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "artifacts", "model.pkl")

app = FastAPI(title="CreditRisk AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if not os.path.exists(MODEL_PATH):
    raise RuntimeError("Model file not found. Run train_model.py first.")

payload = joblib.load(MODEL_PATH)
model = payload["model"]
feature_names = payload["feature_names"]
explainer = shap.TreeExplainer(model)


@app.get("/")
def healthcheck() -> dict[str, str]:
    return {"message": "CreditRisk AI API is running"}


@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest) -> PredictionResponse:
    try:
        input_df = pd.DataFrame(
            [
                {
                    "age": request.age,
                    "annual_income": request.annual_income,
                    "debt_to_income_ratio": request.debt_to_income_ratio,
                    "credit_score": request.credit_score,
                    "years_at_job": request.years_at_job,
                    "prior_defaults": request.prior_defaults,
                }
            ]
        )[feature_names]

        probability = float(model.predict_proba(input_df)[0][1])
        status = "Rejected" if probability >= 0.5 else "Approved"

        shap_values = explainer.shap_values(input_df)
        if isinstance(shap_values, list):
            sample_impacts = shap_values[1][0]
        elif hasattr(shap_values, "values"):
            values = shap_values.values
            sample_impacts = values[0, :, 1] if values.ndim == 3 else values[0]
        elif isinstance(shap_values, np.ndarray) and shap_values.ndim == 3:
            sample_impacts = shap_values[0, :, 1]
        else:
            sample_impacts = shap_values[0]

        impacts = list(zip(feature_names, sample_impacts))
        top_impacts = sorted(impacts, key=lambda x: abs(x[1]), reverse=True)[:3]

        explanation = []
        for feature, impact in top_impacts:
            direction = "hurts" if impact > 0 else "helps"
            explanation.append(
                ExplanationItem(
                    feature=feature,
                    impact=round(float(impact), 4),
                    direction=direction,
                    reason=(
                        f"{feature.replace('_', ' ').title()} {direction} approval confidence"
                    ),
                )
            )

        return PredictionResponse(
            probability=round(probability, 4), status=status, explanation=explanation
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
