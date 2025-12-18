import React from 'react';
import { GreetingCard } from './components/GreetingCard';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🌍 Enterprise Hello World</h1>
        <p>A production-ready example with Docker, Node.js, React, and PostgreSQL</p>
      </header>

      <main className="app-main">
        <GreetingCard />
      </main>

      <footer className="app-footer">
        <p>Powered by Express • React • PostgreSQL</p>
      </footer>
    </div>
  );
}

export default App;
