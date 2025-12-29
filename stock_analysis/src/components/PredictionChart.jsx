import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PredictionChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <p className="text-gray-500">Loading....</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="Date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="Close" stroke="#8884d8" name="Predicted Close" />
        <Line type="monotone" dataKey="Open" stroke="#82ca9d" name="Predicted Open" />
        <Line type="monotone" dataKey="High" stroke="#ff7300" name="Predicted High" />
        <Line type="monotone" dataKey="Low" stroke="#387908" name="Predicted Low" />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default PredictionChart;
