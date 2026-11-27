import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './index.css';

/**
 * SATURN Atlas
 * Requirements: saturn-atlas spec
 */

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <div className="header-content">
            <h1 className="title">
              <span className="saturn-symbol">♄</span> SATURN
            </h1>
            <p className="tagline">The lead hunter</p>
            <nav className="nav">
              <Link to="/">Atlas</Link>
              <Link to="/about">About</Link>
            </nav>
          </div>
        </header>

        <main className="main">
          <Routes>
            <Route path="/" element={<AtlasPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/district/:state/:district" element={<DistrictPage />} />
            <Route path="/record/:id" element={<RecordPage />} />
          </Routes>
        </main>

        <TrustBanner />
      </div>
    </BrowserRouter>
  );
}

function AtlasPage() {
  return (
    <div className="atlas-page">
      <div className="summary">
        <h2>Lead Findings in India</h2>
        <div className="stats">
          <div className="stat">
            <strong>0</strong>
            <span>Verified records</span>
          </div>
          <div className="stat">
            <strong>0</strong>
            <span>Districts covered</span>
          </div>
          <div className="stat">
            <strong>0</strong>
            <span>Sources</span>
          </div>
        </div>
      </div>
      
      <div className="placeholder">
        <p>🗺️ Map coming soon</p>
        <p className="note">Task: atlas 1-3 (map, filters, district aggregation)</p>
        <p className="note">
          Once data/records.jsonl has verified records, they will appear here.
        </p>
      </div>
    </div>
  );
}

function DistrictPage() {
  return (
    <div className="district-page">
      <h2>District View</h2>
      <p>Task: atlas 4.1</p>
    </div>
  );
}

function RecordPage() {
  return (
    <div className="record-page">
      <h2>Record Detail</h2>
      <p>Task: atlas 4.2</p>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="about-page">
      <h2>About SATURN</h2>
      
      <section>
        <h3>The Problem</h3>
        <p>
          Around 1 in 3 children worldwide has blood lead at or above 5 µg/dL. 
          Over 275 million of them are in India.
        </p>
        <p>
          Lead damages developing brains permanently and drives adult heart disease. 
          The test results that show <em>where</em> lead is are scattered across PDFs, 
          papers, and slide decks.
        </p>
        <p>
          Bangladesh proved detection works: when testing was tied to enforcement, 
          lead-adulterated turmeric fell from 47% to 0% in 2 years.
        </p>
      </section>

      <section>
        <h3>What SATURN Does</h3>
        <p>
          SATURN stitches together published research, field instrument readings, 
          and human verification into an open atlas. Every value is traceable to 
          its source.
        </p>
      </section>

      <section>
        <h3>Data Rules</h3>
        <ul>
          <li>✅ Every record carries its source URL, page, and evidence snippet</li>
          <li>✅ LLM output is only a draft—nothing reaches the map without human verification</li>
          <li>✅ Values are never invented</li>
          <li>✅ Vendors are never named unless the source named them</li>
          <li>✅ Original units and values are preserved</li>
          <li>✅ Below-detection-limit is not zero</li>
        </ul>
      </section>

      <section>
        <h3>Licence & Attribution</h3>
        <p>
          SATURN © 2026 Mohamed Ibrahim Abdullah. MIT License.
        </p>
        <p>
          Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors.
        </p>
        <p>
          Built with <a href="https://kiro.dev" target="_blank" rel="noopener">Kiro</a> for 
          Kiroween 2026 (Frankenstein category).
        </p>
      </section>

      <section>
        <h3>Not Medical Advice</h3>
        <p className="disclaimer">
          SATURN is not medical advice and never certifies any product or place as safe. 
          If you are concerned about lead exposure, consult a healthcare provider 
          and get a blood lead test.
        </p>
      </section>
    </div>
  );
}

function TrustBanner() {
  return (
    <div className="trust-banner">
      ⚠️ SATURN is not medical advice. We never say a product or place is "safe."
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
