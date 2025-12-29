// src/components/BarChartCard.jsx
import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function BarChartCard({ data }) {
  const transformed = data.map(d => ({
    Date: d.Date,
    Change: parseFloat((d.Actual_Close - d.Open).toFixed(3))

  }));

  return (
    <div className="bg-white p-4 rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-2">Daily Price Change</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={transformed}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="Date" tickFormatter={date => new Date(date).toLocaleDateString()} />
          <YAxis  domain={['dataMin - 0.01', 'dataMax + 0.01']}
  tickFormatter={(val) => val.toFixed(3)} />
          <Tooltip  formatter={(val) => val.toFixed(3)}/>
          <Bar dataKey="Change" fill="#0ea5e9" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
