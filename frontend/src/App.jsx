import { useMemo, useState } from "react";
import axios from "axios";
import { CircleHelp, ShieldCheck, ShieldX } from "lucide-react";

import RiskMeter from "./components/RiskMeter";
import ShapImpactChart from "./components/ShapImpactChart";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const formSteps = [
  {
    title: "Profile",
    fields: ["age", "annual_income"],
  },
  {
    title: "Credit Health",
    fields: ["credit_score", "debt_to_income_ratio"],
  },
  {
    title: "History",
    fields: ["years_at_job", "prior_defaults"],
  },
];

const initialForm = {
  age: 30,
  annual_income: 65000,
  debt_to_income_ratio: 0.32,
  credit_score: 680,
  years_at_job: 5,
  prior_defaults: 0,
};

const labels = {
  age: "Age",
  annual_income: "Annual Income ($)",
  debt_to_income_ratio: "Debt-to-Income Ratio",
  credit_score: "Credit Score",
  years_at_job: "Years at Current Job",
  prior_defaults: "Prior Defaults",
};

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentFields = useMemo(() => formSteps[step].fields, [step]);

  const onChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: Number(value) }));
  };

  const onSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, form);
      setResult(response.data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Prediction request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-fintech-900 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wider text-fintech-100">Transparent Lending</p>
            <h1 className="text-3xl font-bold">CreditRisk AI Dashboard</h1>
          </div>
          <CircleHelp className="text-fintech-100" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-semibold">Applicant Intake</h2>
            <p className="mb-6 text-sm text-slate-300">
              Step {step + 1} of {formSteps.length}: {formSteps[step].title}
            </p>

            <div className="space-y-4">
              {currentFields.map((field) => (
                <label key={field} className="block text-sm">
                  <span className="mb-1 block text-slate-300">{labels[field]}</span>
                  <input
                    type="number"
                    step={field === "debt_to_income_ratio" ? "0.01" : "1"}
                    value={form[field]}
                    onChange={(e) => onChange(field, e.target.value)}
                    className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-white outline-none focus:border-fintech-500"
                  />
                </label>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setStep((prev) => Math.max(prev - 1, 0))}
                disabled={step === 0}
                className="rounded-xl border border-slate-600 px-4 py-2 disabled:opacity-40"
              >
                Back
              </button>

              {step < formSteps.length - 1 ? (
                <button
                  onClick={() => setStep((prev) => Math.min(prev + 1, formSteps.length - 1))}
                  className="rounded-xl bg-fintech-500 px-4 py-2 font-medium text-white"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={onSubmit}
                  disabled={loading}
                  className="rounded-xl bg-emerald-500 px-4 py-2 font-medium text-white disabled:opacity-40"
                >
                  {loading ? "Scoring..." : "Predict Risk"}
                </button>
              )}
            </div>

            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-semibold">Results Dashboard</h2>

            {!result ? (
              <p className="text-slate-300">Submit the applicant profile to view risk prediction and explanation.</p>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4">
                  {result.status === "Approved" ? (
                    <ShieldCheck className="text-emerald-400" />
                  ) : (
                    <ShieldX className="text-red-400" />
                  )}
                  <div>
                    <p className="text-sm text-slate-300">Decision</p>
                    <p className="text-2xl font-bold">{result.status}</p>
                  </div>
                </div>

                <RiskMeter probability={result.probability} />
              </div>
            )}
          </div>
        </div>

        {result && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ShapImpactChart explanation={result.explanation} />

            <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
              <h3 className="mb-4 text-lg font-semibold text-white">Why this decision?</h3>
              <ul className="space-y-3">
                {result.explanation.map((item) => (
                  <li key={item.feature} className="rounded-xl border border-slate-700 bg-slate-800 p-3">
                    <p className="font-medium capitalize text-white">{item.feature.replaceAll("_", " ")}</p>
                    <p className={`text-sm ${item.direction === "hurts" ? "text-red-400" : "text-emerald-400"}`}>
                      {item.direction === "hurts" ? "Negative impact" : "Positive impact"} ({item.impact})
                    </p>
                    <p className="text-sm text-slate-300">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
