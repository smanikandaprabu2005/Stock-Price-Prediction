// src/components/StockChart.jsx
import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from "recharts";

export default function StockChart({ data }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-2">Close vs Predicted Close</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="Date" tickFormatter={date => new Date(date).toLocaleDateString()} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="Actual_Close" stroke="#22c55e" name="Actual Close" />
          <Line type="monotone" dataKey="Predicted_Close" stroke="#ef4444" name="Predicted Close" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
