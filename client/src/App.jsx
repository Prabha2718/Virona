import React from 'react';
import { pdfjs } from 'react-pdf';
import Dashboard from './Dashboard';
import '../src/styles/App.css';

// Set up the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

function App() {
  return <Dashboard />;
}

export default App;
