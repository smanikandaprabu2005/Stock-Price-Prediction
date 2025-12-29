import React, { useEffect, useState } from 'react';
import ComparisonChart from '../components/ComparisonChart';
import './Prediction.css';
const StockPrediction = () => {
  const [stockData, setStockData] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [ticker, setTicker] = useState('');
  const [predictionDays, setPredictionDays] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [availableTickers, setAvailableTickers] = useState([]);
  const [tickersLoading, setTickersLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch available tickers on component mount
  useEffect(() => {
    const fetchTickers = async () => {
      setTickersLoading(true);
      try {
        const response = await fetch('http://localhost:5000/tickers');
        const result = await response.json();
        
        if (response.ok && result.status === 'success') {
          setAvailableTickers(result.tickers);
          // Set default ticker if available
          if (result.tickers.length > 0) {
            setTicker(result.tickers[0]);
          }
        } else {
          console.error('Failed to fetch tickers:', result.message);
          setError('Failed to load ticker symbols');
        }
      } catch (err) {
        console.error('Error fetching tickers:', err);
        setError('Failed to connect to server');
      } finally {
        setTickersLoading(false);
      }
    };
    
    fetchTickers();
  }, []);

  // Fetch stock data when ticker changes
  useEffect(() => {
    if (ticker) {
      fetchStockData();
    }
  }, [ticker]);

  const fetchStockData = async () => {
    // Prevent sending invalid ticker
    if (!ticker || ticker === '.NS') {
      return;
    }
    setError(null); // Clear error if ticker is valid
    try {
      const yfTicker = ticker.endsWith('.NS') ? ticker : `${ticker}.NS`;
      const res = await fetch(`http://localhost:5000/stock-data?ticker=${yfTicker}&period=1mo`);

      const json = await res.json();
      if (json.status === 'success') {
        const formattedData = json.data.map(entry => ({
          ...entry,
          Date: new Date(entry.Date).toLocaleDateString()
        }));
        setStockData(formattedData);
      }
    } catch (err) {
      console.error('Error fetching stock data:', err);
    }
  };

  const fetchPredictions = async () => {
    try {
      const yfTicker = ticker.endsWith('.NS') ? ticker : `${ticker}.NS`;
      const res = await fetch(`http://localhost:5000/predict?ticker=${yfTicker}&days=${predictionDays}`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const json = await res.json();
      if (json.status === 'success') {
        setPredictions(json.predictions);
      } else {
        setPredictions([]);
      }
    } catch (err) {
      console.error('Error fetching predictions:', err);
    }
  };

  // Initial load - just fetch stock data once
  useEffect(() => {
    fetchStockData();
  }, []);

  const handlePredict = async () => {
    setIsLoading(true);
    try {
      await fetchStockData();
      await fetchPredictions();
    } catch (error) {
      console.error("Prediction failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="stock-prediction-container">
      <h2>STOCK PREDICTION</h2>
      
      {error && <div className="error-message">{error}</div>}

      <div className="controls-container">
        <div className="flex items-center">
          <label className="mr-2 font-larger text-lg">Select Company:</label>
         
          <select
            onChange={(e) => {
              setTicker(e.target.value);
              if (e.target.value && e.target.value !== '.NS') setError(null);
            }}
            value={ticker}
            className="border border-gray-300 p-2 rounded"
            disabled={tickersLoading}
          >
            {tickersLoading ? (
              <option>Loading symbols...</option>
            ) : availableTickers.length > 0 ? (
              availableTickers.map((symbol) => (
                <option key={symbol} value={symbol}>
                  {symbol}
                </option>
              ))
            ) : (
              <option>No symbols available</option>
            )}
          </select>
        </div>
        
        <div className="flex items-center">
          <label className="mr-2 font-medium text-lg">Prediction Days:</label>
          <select
            onChange={(e) => setPredictionDays(Number(e.target.value))}
            value={predictionDays}
            className="border border-gray-300 p-2 rounded"
          >
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
            <option value="60">60 Days</option>
            <option value="90">90 Days</option>
          </select>
        </div>
        
        <button 
          className={`predict-button ${isLoading ? 'loading' : ''}`}
          onClick={handlePredict}
          disabled={isLoading || !ticker}
        >
          {isLoading ? 'Predicting...' : 'Predict'}
        </button>
      </div>

      <div className="charts-corner-grid">
        <div className="chart-card">
          <ComparisonChart
            actualData={stockData}
            predictedData={predictions}
            dataKey="Close"
            label="Close"
          />
        </div>
        <div className="chart-card">
          <ComparisonChart
            actualData={stockData}
            predictedData={predictions}
            dataKey="Open"
            label="Open"
          />
        </div>
        <div className="chart-card">
          <ComparisonChart
            actualData={stockData}
            predictedData={predictions}
            dataKey="High"
            label="High"
          />
        </div>
        <div className="chart-card">
          <ComparisonChart
            actualData={stockData}
            predictedData={predictions}
            dataKey="Low"
            label="Low"
          />
        </div>
      </div>
    </div>
  );
};

export default StockPrediction;
