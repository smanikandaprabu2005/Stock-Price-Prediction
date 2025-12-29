import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const ComparisonChart = ({ actualData, predictedData, dataKey, label }) => {
  // Merge actual and predicted data by date for tooltip
  const mergedData = [
    ...actualData.map(item => ({
      Date: item.Date,
      [`Actual${label}`]: item[dataKey]
    })),
    ...predictedData.map(item => ({
      Date: item.Date,
      [`Predicted${label}`]: item[dataKey]
    }))
  ];

  // Remove duplicates and merge actual/predicted for same date
  const dateMap = {};
  mergedData.forEach(item => {
    if (!dateMap[item.Date]) dateMap[item.Date] = { Date: item.Date };
    Object.assign(dateMap[item.Date], item);
  });
  const chartData = Object.values(dateMap).sort((a, b) => new Date(a.Date) - new Date(b.Date));

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold mb-2">{label} Price: Actual vs Predicted</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="Date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey={`Actual${label}`} stroke="#8884d8" name={`Actual ${label}`} dot={false} />
          <Line type="monotone" dataKey={`Predicted${label}`} stroke="#ff7300" name={`Predicted ${label}`} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComparisonChart;