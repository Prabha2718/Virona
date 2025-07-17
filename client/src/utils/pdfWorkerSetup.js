// PDF.js worker setup for better compatibility
import { pdfjs } from 'react-pdf';

// Use local worker file for better reliability (no external dependencies)
pdfjs.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.js`;

// Optionally, you can export pdfjs if needed elsewhere
export { pdfjs };
