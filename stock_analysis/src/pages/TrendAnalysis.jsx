import React, { useState } from "react";
import stockData from "../data/stockData.json";
import StockChart from "../dashboard/StockChart";
import AreaChartCard from "../dashboard/AreaChartCard.jsx";
import BarChartCard from "../dashboard/BarChartCard";
import ScatterChartCard from "../dashboard/ScatterChartCard";
import KpiCards from "../dashboard/KPICards";
import "./TrendAnalysis.css";

export default function Dashboard() {
  const symbols = [...new Set(stockData.map(item => item.Symbol))];
  const [selectedSymbol, setSelectedSymbol] = useState(symbols[0]);

  const parsedData = stockData
    .filter(item => item.Symbol === selectedSymbol)
    .map(item => ({
      ...item,
      Date: new Date(item.Date.split("-").reverse().join("-")),
    }))
    .sort((a, b) => a.Date - b.Date);

  const [startDate, setStartDate] = useState(parsedData[0]?.Date || new Date());
  const [endDate, setEndDate] = useState(parsedData[parsedData.length - 1]?.Date || new Date());

  const filteredData = parsedData.filter(item => item.Date >= startDate && item.Date <= endDate);

  return (
    <div className="p-6  min-h-screen space-y-6">
      <h1 className="text-3xl font-bold mb-4 text-center">TREND ANALYSIS</h1>

      <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-4">
        <select
          className="p-2 border rounded shadow"
          value={selectedSymbol}
          onChange={e => setSelectedSymbol(e.target.value)}
        >
          {symbols.map(symbol => (
            <option key={symbol} value={symbol}>{symbol}</option>
          ))}
        </select>

        <div className="flex gap-2 items-center">
          <label className="text-ss font-medium">Start Date</label>
          <input
            type="date"
            className="p-1 border rounded"
            value={startDate.toISOString().split('T')[0]}
            onChange={e => setStartDate(new Date(e.target.value))}
          />
        </div>

        <div className="flex gap-2 items-center">
          <label className="text-ss font-medium">End Date</label>
          <input
            type="date"
            className="p-1 border rounded"
            value={endDate.toISOString().split('T')[0]}
            onChange={e => setEndDate(new Date(e.target.value))}
          />
        </div>
      </div>

      <KpiCards data={filteredData} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StockChart data={filteredData} />
        <AreaChartCard data={filteredData} />
        <BarChartCard data={filteredData} />
        <ScatterChartCard data={filteredData} />
      </div>
    </div>
  );
}
