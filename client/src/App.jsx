import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import ToolPage from './components/ToolPage';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

function App() {
  const [activeTool, setActiveTool] = useState(null); // null = home

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar onHome={() => setActiveTool(null)} />
        {activeTool
          ? <ToolPage tool={activeTool} onBack={() => setActiveTool(null)} />
          : <HomePage onSelectTool={setActiveTool} />
        }
      </div>
    </ErrorBoundary>
  );
}

export default App;
