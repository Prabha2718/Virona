import React from 'react';
import Dashboard from './Dashboard';

function App() {
  return (
    <React.Fragment>
      <div className="app-header">Smart PDF Assistant</div>
      <div className="app-container">
        <Dashboard />
      </div>
    </React.Fragment>
  );
}

export default App;
