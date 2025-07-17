import React from 'react';
import { pdfjs } from 'react-pdf';
import Dashboard from './Dashboard';
import ErrorBoundary from './components/ErrorBoundary';
import '../src/styles/App.css';

// Set up the PDF.js worker to use local file
const setupPDFWorker = () => {
  try {
    // Use local worker file that's in the public folder
    const localWorkerPath = `${process.env.PUBLIC_URL || ''}/pdf.worker.js`;
    pdfjs.GlobalWorkerOptions.workerSrc = localWorkerPath;
    console.log('✅ Using local PDF worker:', localWorkerPath);

  } catch (error) {
    console.error('❌ Failed to setup PDF worker:', error);
    // Fallback to relative path
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';
    console.log('🔄 Using fallback local PDF worker: /pdf.worker.js');
  }
};

setupPDFWorker();

console.log('PDF.js version:', pdfjs.version);
console.log('PDF.js worker source:', pdfjs.GlobalWorkerOptions.workerSrc);

function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}

export default App;
