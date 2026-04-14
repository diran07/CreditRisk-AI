import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function ShapImpactChart({ explanation }) {
  const chartData = explanation.map((item) => ({
    feature: item.feature.replaceAll("_", " "),
    impact: item.impact,
    fill: item.direction === "hurts" ? "#ef4444" : "#22c55e",
  }));

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
      <h3 className="mb-4 text-lg font-semibold text-white">Top SHAP Drivers</h3>
      <div className="h-72">
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="feature" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
            <YAxis tick={{ fill: "#cbd5e1", fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="impact" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
