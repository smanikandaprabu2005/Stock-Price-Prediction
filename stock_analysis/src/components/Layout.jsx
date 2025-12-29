import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1 className="app-title">Stock Trend Analysis</h1>
        <nav className="nav-bar">
          <ul>
            <li className={location.pathname === '/' ? 'active' : ''}>
              <Link to="/">Home</Link>
            </li>
            <li className={location.pathname === '/dashboard' ? 'active' : ''}>
              <Link to="/dashboard">Dashboard</Link>
            </li>
            <li className={location.pathname === '/prediction' ? 'active' : ''}>
              <Link to="/prediction">Stock Prediction</Link>
            </li>
            <li className={location.pathname === '/trends' ? 'active' : ''}>
              <Link to="/trends">Trend Analysis</Link>
            </li>
            {/* Uncomment if needed */}
            {/* <li className={location.pathname === '/comparison' ? 'active' : ''}>
              <Link to="/comparison">Stock Comparison</Link>
            </li> */}
          </ul>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;