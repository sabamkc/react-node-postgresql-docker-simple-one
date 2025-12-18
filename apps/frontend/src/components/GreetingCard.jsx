import React, { useState, useEffect } from 'react';
import './GreetingCard.css';

export function GreetingCard() {
  const [greeting, setGreeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGreeting = async () => {
      try {
        setLoading(true);
        setError(null);

        // Dynamically import apiService
        const { apiService } = await import('../services/apiService');
        const data = await apiService.getGreeting();
        setGreeting(data);
      } catch (err) {
        console.error('Error fetching greeting:', err);
        setError(err.message || 'Failed to fetch greeting');
      } finally {
        setLoading(false);
      }
    };

    fetchGreeting();
  }, []);

  if (loading) {
    return (
      <div className="greeting-card loading">
        <div className="spinner"></div>
        <p>Loading greeting...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="greeting-card error">
        <div className="icon">⚠️</div>
        <h2>Error</h2>
        <p>{error}</p>
        <p className="hint">Make sure the backend is running at http://localhost:3000</p>
      </div>
    );
  }

  return (
    <div className="greeting-card success">
      <div className="icon">✅</div>
      <h1>{greeting?.appName || 'Enterprise Hello World'}</h1>
      <div className="greeting-content">
        <p className="greeting-text">{greeting?.greeting?.text || 'No greeting available'}</p>
        {greeting?.greeting?.createdAt && (
          <p className="timestamp">
            {new Date(greeting.greeting.createdAt).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}
