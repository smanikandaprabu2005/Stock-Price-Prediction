import React from "react";
//import "./KPICards.css"
export default function KpiCards({ data }) {
  const latest = data[data.length - 1] || {};
  const avgClose = data.reduce((acc, d) => acc + d.Actual_Close, 0) / data.length;
  const volatility = Math.sqrt(
    data.reduce((acc, d) => acc + Math.pow(d.Actual_Close - avgClose, 2), 0) / data.length
  );

  // Buy/Sell recommendation logic
  let recommendation = "Hold";  // Default recommendation
  if (latest.Close > avgClose) {
    recommendation = "Buy";  // Buy if the latest close is higher than the average
  } else if (latest.Close < avgClose) {
    recommendation = "Sell";  // Sell if the latest close is lower than the average
  }

  const metrics = [
    { label: "Latest Close", value: latest.Close?.toFixed(3), color: "text-green-600" },
    { label: "Avg Close", value: avgClose.toFixed(3), color: "text-blue-600" },
    { label: "Volatility", value: volatility.toFixed(3), color: "text-red-600" },
    { label: "Recommendation", value: recommendation, color: recommendation === "Buy" ? "text-green-600" : recommendation === "Sell" ? "text-red-600" : "text-gray-600" } // New recommendation metric
  ];

  return (
    <div className="grids grid-cols-1 md:grid-cols-5 gap-4 mb-6"> {/* Updated grid for 5 columns */}
      {metrics.map((m, i) => (
        <div key={i} className="bg-white p-4 rounded-xl shadow text-center">
          <p className="text-sm text-gray-500">{m.label}</p>
          <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
        </div>
      ))}
    </div>
  );
}
