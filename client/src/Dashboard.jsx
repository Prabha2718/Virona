import React from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

export default function Dashboard() {
    const navigate = useNavigate();
    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>PDF Handler</h1>
                <p>All your PDF tools in one place. Choose a feature below:</p>
            </header>
            <section className="dashboard-cards">
                <div className="dashboard-card feature-card" onClick={() => navigate('/merge')} style={{ cursor: 'pointer' }}>
                    <h2>Merge PDFs</h2>
                    <p>Combine multiple PDF files into one.</p>
                </div>
                <div className="dashboard-card feature-card" onClick={() => navigate('/split')} style={{ cursor: 'pointer' }}>
                    <h2>Split PDF</h2>
                    <p>Split a PDF into separate pages or files.</p>
                </div>
                <div className="dashboard-card feature-card" onClick={() => navigate('/compress')} style={{ cursor: 'pointer' }}>
                    <h2>Compress PDF</h2>
                    <p>Reduce the file size of your PDF.</p>
                </div>
                <div className="dashboard-card feature-card" onClick={() => navigate('/convert')} style={{ cursor: 'pointer' }}>
                    <h2>Convert to PDF</h2>
                    <p>Convert images or documents to PDF format.</p>
                </div>
            </section>
        </div>
    );
}
