import os

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

RANDOM_STATE = 42
MODEL_PATH = os.path.join("artifacts", "model.pkl")


def generate_synthetic_data(rows: int = 1000) -> pd.DataFrame:
    rng = np.random.default_rng(RANDOM_STATE)

    df = pd.DataFrame(
        {
            "age": rng.integers(21, 70, rows),
            "annual_income": rng.integers(25000, 220000, rows),
            "debt_to_income_ratio": np.clip(rng.normal(0.35, 0.18, rows), 0.05, 0.95),
            "credit_score": rng.integers(300, 851, rows),
            "years_at_job": np.clip(rng.normal(6, 4, rows), 0, 40),
            "prior_defaults": rng.integers(0, 6, rows),
        }
    )

    risk_signal = (
        1.7 * df["debt_to_income_ratio"]
        + 0.35 * df["prior_defaults"]
        - 0.0014 * (df["credit_score"] - 300)
        - 0.000002 * (df["annual_income"] - 25000)
        - 0.03 * df["years_at_job"]
        + 0.004 * (35 - np.minimum(df["age"], 35))
    )

    noise = rng.normal(0, 0.12, rows)
    default_probability = 1 / (1 + np.exp(-(risk_signal + noise - 0.32)))
    df["defaulted"] = (default_probability > 0.5).astype(int)

    return df


def train_and_save_model() -> None:
    df = generate_synthetic_data(1000)

    feature_cols = [
        "age",
        "annual_income",
        "debt_to_income_ratio",
        "credit_score",
        "years_at_job",
        "prior_defaults",
    ]

    X = df[feature_cols]
    y = df["defaulted"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=300,
        max_depth=9,
        min_samples_split=6,
        random_state=RANDOM_STATE,
        class_weight="balanced",
    )
    model.fit(X_train, y_train)

    os.makedirs("artifacts", exist_ok=True)
    payload = {
        "model": model,
        "feature_names": feature_cols,
        "background_data": X_train.sample(min(100, len(X_train)), random_state=RANDOM_STATE),
        "validation_score": model.score(X_test, y_test),
    }
    joblib.dump(payload, MODEL_PATH)

    print(f"Model saved at {MODEL_PATH}")
    print(f"Validation accuracy: {payload['validation_score']:.4f}")


if __name__ == "__main__":
    train_and_save_model()
