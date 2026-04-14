import { RadialBar, RadialBarChart, PolarAngleAxis, ResponsiveContainer } from "recharts";

export default function RiskMeter({ probability }) {
  const percentage = Math.round(probability * 100);

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
      <h3 className="mb-4 text-lg font-semibold text-white">Risk Meter</h3>
      <div className="h-56 w-full">
        <ResponsiveContainer>
          <RadialBarChart
            cx="50%"
            cy="100%"
            innerRadius="70%"
            outerRadius="100%"
            barSize={20}
            data={[{ name: "Risk", value: percentage, fill: percentage >= 50 ? "#ef4444" : "#22c55e" }]}
            startAngle={180}
            endAngle={0}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar background dataKey="value" cornerRadius={10} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <p className="-mt-2 text-center text-3xl font-bold text-white">{percentage}%</p>
      <p className="text-center text-sm text-slate-300">Probability of default</p>
    </div>
  );
}
