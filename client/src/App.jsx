import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import ToolPage from './components/ToolPage';
import PricingPage from './components/PricingPage';
import ErrorBoundary from './components/ErrorBoundary';
import usePlan from './hooks/usePlan';
import './index.css';

function App() {
  const [activeTool, setActiveTool] = useState(null); // null = home
  const [showPricing, setShowPricing] = useState(false);
  const plan = usePlan();

  const goHome = () => { setActiveTool(null); setShowPricing(false); };
  const goPricing = () => { setActiveTool(null); setShowPricing(true); };
  const goTool = (t) => { setShowPricing(false); setActiveTool(t); };

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar onHome={goHome} onSelectTool={goTool} onPricing={goPricing} isPro={plan.isPro} />
        {showPricing
          ? <PricingPage onBack={goHome} plan={plan.plan} activatePro={plan.activatePro} />
          : activeTool
            ? <ToolPage tool={activeTool} onBack={goHome} onPricing={goPricing} plan={plan} />
            : <HomePage onSelectTool={goTool} isPro={plan.isPro} remaining={plan.remaining} limit={plan.limit} onPricing={goPricing} />
        }
      </div>
    </ErrorBoundary>
  );
}

export default App;
