import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, ComposedChart, Area } from 'recharts';
import './Dashboard.css'; // Make sure to create this CSS file

const Dashboard = () => {
  // Helper functions for date formatting
  const yyyymmdd_to_ddmmyyyy = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  };

  const ddmmyyyy_to_yyyymmdd = (dateStr) => {
    if (!dateStr) return '';
    const [day, month, year] = dateStr.split('-');
    return `${year}-${month}-${day}`;
  };

  // Market overview state
  const [marketOverview, setMarketOverview] = useState([]);
  const [topGainers, setTopGainers] = useState([]);
  const [topLosers, setTopLosers] = useState([]);
  
  // Data visualization state
  const [visualizationData, setVisualizationData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalPages, setTotalPages] = useState(1);
  const [ticker, setTicker] = useState('ADANIPORTS');
  const [startDate, setStartDate] = useState('01-01-2020');
  const [endDate, setEndDate] = useState('20-12-2025');
  const [chartType, setChartType] = useState('line');
  const [dataKey, setDataKey] = useState('Close');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Fetch market overview data
    fetchMarketData();
    
    // Fetch visualization data if on that tab
    if (activeTab === 'visualization') {
      fetchVisualizationData();
    }
  }, [activeTab, page, pageSize, ticker, startDate, endDate]);

  const fetchMarketData = async () => {
    setIsLoading(true);
    try {
      // First, fetch available tickers
      const tickersResponse = await fetch('http://localhost:5000/tickers');
      const tickersResult = await tickersResponse.json();
      if (!tickersResponse.ok || tickersResult.status !== 'success') {
        setError('Failed to fetch tickers');
        return;
      }
      const allTickers = tickersResult.tickers.slice(0, 10); // Limit to first 10 companies

      // Fetch data for each ticker
      const promises = allTickers.map(async (ticker) => {
        const yfTicker = ticker.endsWith('.NS') ? ticker : `${ticker}.NS`;
        const response = await fetch(`http://localhost:5000/stock-data?ticker=${yfTicker}&period=1wk&interval=1d`);
        const result = await response.json();
        if (response.ok && result.status === 'success' && result.data.length >= 2) {
          const data = result.data;
          const latest = data[data.length - 1];
          const previous = data[0]; // First day of the week
          const change = ((latest.Close - previous.Close) / previous.Close) * 100;
          return {
            symbol: ticker,
            close: latest.Close,
            change: change,
            changeAbs: Math.abs(change),
            volume: latest.Volume,
            date: latest.Date
          };
        }
        return null;
      });

      const results = await Promise.all(promises);
      const validData = results.filter(item => item !== null);

      if (validData.length === 0) {
        setError('No valid data found');
        return;
      }

      // Sort by change for gainers and losers
      const sortedData = validData.sort((a, b) => b.change - a.change);
      const gainersCount = Math.min(5, Math.floor(sortedData.length / 2));
      const losersCount = Math.min(5, sortedData.length - gainersCount);

      setTopGainers(sortedData.slice(0, gainersCount));
      setTopLosers(sortedData.slice(-losersCount).reverse());
      setMarketOverview(sortedData.slice(0, gainersCount));
    } catch (error) {
      console.error('Error fetching market data:', error);
      setError('Failed to fetch market data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchVisualizationData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!ticker) {
        setVisualizationData([]);
        setTotalPages(1);
        return;
      }

      const yfTicker = ticker.endsWith('.NS') ? ticker : `${ticker}.NS`;
      const response = await fetch(`http://localhost:5000/stock-data?ticker=${yfTicker}&start=${ddmmyyyy_to_yyyymmdd(startDate)}&end=${ddmmyyyy_to_yyyymmdd(endDate)}&interval=1d`);
      const result = await response.json();

      if (response.ok && result.status === 'success') {
        const parsedData = result.data.map(entry => ({
          Date: entry.Date,
          Ticker: ticker,
          Open: entry.Open,
          High: entry.High,
          Low: entry.Low,
          Close: entry.Close,
          Volume: entry.Volume
        }));

        setVisualizationData(parsedData);
        setTotalPages(Math.ceil(parsedData.length / pageSize));
      } else {
        setError('Failed to fetch data from server');
      }
    } catch (error) {
      console.error('Error fetching visualization data:', error);
      setError('Failed to fetch visualization data');
    } finally {
      setIsLoading(false);
    }
  };


  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Add these new state variables to store the form values separately from the actual filter values
  const [formTicker, setFormTicker] = useState(ticker);
  const [formStartDate, setFormStartDate] = useState(startDate);
  const [formEndDate, setFormEndDate] = useState(endDate);
  const [formChartType, setFormChartType] = useState(chartType);
  const [formDataKey, setFormDataKey] = useState(dataKey);

  useEffect(() => {
    // Fetch market overview data
    fetchMarketData();
    
    // Fetch visualization data if on that tab
    if (activeTab === 'visualization') {
      fetchVisualizationData();
    }
  }, [activeTab, page, pageSize, ticker, startDate, endDate, chartType, dataKey]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Apply the form values to the actual filter state variables
    setTicker(formTicker);
    setStartDate(formStartDate);
    setEndDate(formEndDate);
    setChartType(formChartType);
    setDataKey(formDataKey);
    setPage(1); // Reset to first page when applying new filters
  };

  const getChartColor = (ticker) => {
    if (!ticker || typeof ticker !== 'string') return '#8884d8'; // Default color if ticker is missing
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00C49F', '#FFBB28', '#FF8042'];
    const hash = ticker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Market Trends</h2>
      
      <div className="dashboard-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Market Overview
        </button>
        <button 
          className={`tab-button ${activeTab === 'visualization' ? 'active' : ''}`}
          onClick={() => setActiveTab('visualization')}
        >
         Visualization
        </button>
      </div>
      
      {activeTab === 'overview' && (
        <>
          <div className="dashboard-summary">
            <div className="summary-card">
              <h3 className="card-title">Market Overview - Top Gainers</h3>
              <div className="chart-container" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={marketOverview}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="symbol" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip 
                      formatter={(value, name, props) => {
                        if (name === 'volume') return [`${(value/1000000).toFixed(2)}M`, 'Volume'];
                        return [`$${value.toFixed(2)}`, name];
                      }}
                    />
                    <Legend />
                    <Area 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="close" 
                      name="Close Price" 
                      fill="#8884d8" 
                      stroke="#8884d8"
                      fillOpacity={0.3}
                    />
                    <Bar 
                      yAxisId="right" 
                      dataKey="volume" 
                      name="Volume" 
                      fill="#82ca9d" 
                      barSize={20}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="summary-card">
              <h3 className="card-title">Top Gainers</h3>
              <div className="chart-container" style={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topGainers}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="symbol" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value.toFixed(2)}%`, 'Change']} />
                    <Legend />
                    <Bar dataKey="changeAbs" name="Change %" fill="#4CAF50" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="summary-card">
              <h3 className="card-title">Top Losers</h3>
              <div className="chart-container" style={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topLosers}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="symbol" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value.toFixed(2)}%`, 'Change']} />
                    <Legend />
                    <Bar dataKey="changeAbs" name="Change %" fill="#F44336" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
      
      {activeTab === 'visualization' && (
        <div className="visualization-section">
          <div className="filter-container">
            <form onSubmit={handleSearch} className="filter-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ticker">Ticker Symbol:</label>
                  <input
                    type="text"
                    id="ticker"
                    value={formTicker}
                    onChange={(e) => setFormTicker(e.target.value)}
                    placeholder="e.g., AXISBANK"
                    className="form-control"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="startDate">Start Date:</label>
                  <input
                    type="date"
                    id="startDate"
                    value={ddmmyyyy_to_yyyymmdd(formStartDate)}
                    onChange={(e) => setFormStartDate(yyyymmdd_to_ddmmyyyy(e.target.value))}
                    className="form-control"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="endDate">End Date:</label>
                  <input
                    type="date"
                    id="endDate"
                    value={ddmmyyyy_to_yyyymmdd(formEndDate)}
                    onChange={(e) => setFormEndDate(yyyymmdd_to_ddmmyyyy(e.target.value))}
                    className="form-control"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="chartType">Chart Type:</label>
                  <select
                    id="chartType"
                    value={formChartType}
                    onChange={(e) => setFormChartType(e.target.value)}
                    className="form-control"
                  >
                    <option value="line">Line Chart</option>
                    <option value="bar">Bar Chart</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="dataKey">Data Field:</label>
                  <select
                    id="dataKey"
                    value={formDataKey}
                    onChange={(e) => setFormDataKey(e.target.value)}
                    className="form-control"
                  >
                    <option value="Close">Close Price</option>
                    <option value="Open">Open Price</option>
                    <option value="High">High Price</option>
                    <option value="Low">Low Price</option>
                    <option value="Volume">Volume</option>
                  </select>
                </div>
                
                <div className="form-group button-group">
                  <button type="submit" className="search-button">Apply Filters</button>
                </div>
              </div>
            </form>
            
            {/* Removing the duplicate chart controls section */}
            {/* <div className="chart-controls">
              <div className="form-group">
                <label htmlFor="chartType">Chart Type:</label>
                <select
                  id="chartType"
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                  className="form-control"
                >
                  <option value="line">Line Chart</option>
                  <option value="bar">Bar Chart</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="dataKey">Data Field:</label>
                <select
                  id="dataKey"
                  value={dataKey}
                  onChange={(e) => setDataKey(e.target.value)}
                  className="form-control"
                >
                  <option value="Close">Close Price</option>
                  <option value="Open">Open Price</option>
                  <option value="High">High Price</option>
                  <option value="Low">Low Price</option>
                  <option value="Volume">Volume</option>
                </select>
              </div>
            </div> */}
          </div>
          
          {isLoading ? (
            <div className="loading-indicator">Loading data...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : visualizationData.length === 0 ? (
            <div className="no-data-message">No data found. Try adjusting your filters.</div>
          ) : (
            <div className="visualization-content">
              <div className="chart-card">
                <h3>{ticker || 'All Stocks'} - {dataKey} Data</h3>
                <ResponsiveContainer width="100%" height={281}>
                  {chartType === 'line' ? (
                    <LineChart data={visualizationData.filter(item => !ticker || item.Ticker === ticker)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="Date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      {ticker ? (
                        <Line 
                          type="monotone" 
                          dataKey={dataKey} 
                          stroke={getChartColor(ticker)} 
                          name={ticker} 
                        />
                      ) : (
                        // Group data by ticker and create a line for each
                        [...new Set(visualizationData.map(item => item.Ticker))].map(ticker => (
                          <Line 
                            key={ticker}
                            type="monotone" 
                            dataKey={dataKey} 
                            data={visualizationData.filter(item => item.Ticker === ticker)}
                            stroke={getChartColor(ticker)} 
                            name={ticker} 
                          />
                        ))
                      )}
                    </LineChart>
                  ) : (
                    <BarChart data={visualizationData.filter(item => !ticker || item.Ticker === ticker)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="Date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      {ticker ? (
                        <Bar 
                          dataKey={dataKey} 
                          fill={getChartColor(ticker)} 
                          name={ticker} 
                        />
                      ) : (
                        // Group data by ticker and create a bar for each
                        [...new Set(visualizationData.map(item => item.Ticker))].map(ticker => (
                          <Bar 
                            key={ticker}
                            dataKey={dataKey} 
                            data={visualizationData.filter(item => item.Ticker === ticker)}
                            fill={getChartColor(ticker)} 
                            name={ticker} 
                          />
                        ))
                      )}
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
              
              
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

