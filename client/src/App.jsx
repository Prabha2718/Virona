import React from 'react';
import { pdfjs } from 'react-pdf';
import Dashboard from './Dashboard';
import ErrorBoundary from './components/ErrorBoundary';
import '../src/styles/App.css';

// Set up the PDF.js worker using CDN (recommended approach)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}

export default App;
