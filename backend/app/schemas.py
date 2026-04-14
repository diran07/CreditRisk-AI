from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    age: int = Field(..., ge=18, le=100)
    annual_income: float = Field(..., ge=0)
    debt_to_income_ratio: float = Field(..., ge=0, le=1)
    credit_score: int = Field(..., ge=300, le=850)
    years_at_job: float = Field(..., ge=0, le=60)
    prior_defaults: int = Field(..., ge=0, le=20)


class ExplanationItem(BaseModel):
    feature: str
    impact: float
    direction: str
    reason: str


class PredictionResponse(BaseModel):
    probability: float
    status: str
    explanation: list[ExplanationItem]
