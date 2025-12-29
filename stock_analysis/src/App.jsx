import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StockPrediction from './pages/StockPrediction';
import TrendAnalysis from './pages/TrendAnalysis.jsx';
import StockComparison from './pages/StockComparison';
import Home from './pages/home.jsx';
import './App.css';

const App = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard/>} />
          <Route path="/prediction" element={<StockPrediction />} />
          <Route path="/trends" element={<TrendAnalysis />} />
          <Route path="/comparison" element={<StockComparison />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;

