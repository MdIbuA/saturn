import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { type Record } from '@saturn/core';
import { loadRecords, aggregateStats } from './data-loader';
import './index.css';

/**
 * SATURN Atlas
 * Requirements: saturn-atlas spec
 */

function App() {
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords().then(data => {
      setRecords(data);
      setLoading(false);
    });
  }, []);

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
            <Route path="/" element={<AtlasPage records={records} loading={loading} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/district/:state/:district" element={<DistrictPage records={records} />} />
            <Route path="/record/:id" element={<RecordPage records={records} />} />
          </Routes>
        </main>

        <TrustBanner />
      </div>
    </BrowserRouter>
  );
}

function AtlasPage({ records, loading }: { records: Record[], loading: boolean }) {
  const stats = aggregateStats(records);

  if (loading) {
    return (
      <div className="atlas-page">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="atlas-page">
      <div className="summary">
        <h2>Lead Findings in India</h2>
        <div className="stats">
          <div className="stat">
            <strong>{stats.verified}</strong>
            <span>Verified records</span>
          </div>
          <div className="stat">
            <strong>{stats.districts}</strong>
            <span>Districts covered</span>
          </div>
          <div className="stat">
            <strong>{stats.sources}</strong>
            <span>Sources</span>
          </div>
        </div>
      </div>
      
      {stats.totalRecords === 0 ? (
        <div className="placeholder">
          <p>🗺️ No data yet</p>
          <p className="note">Run: pnpm ingest sources/inbox/file.csv</p>
          <p className="note">Then: pnpm review (approve drafts)</p>
          <p className="note">Records will appear here after verification</p>
        </div>
      ) : (
        <div className="placeholder">
          <p>🗺️ Map coming soon</p>
          <p className="note">Task: atlas 3.1 (Leaflet map with markers)</p>
          <p className="note">{stats.totalRecords} records ready to plot</p>
        </div>
      )}
    </div>
  );
}

function DistrictPage({ records }: { records: Record[] }) {
  return (
    <div className="district-page">
      <h2>District View</h2>
      <p>Task: atlas 4.1</p>
      <p>{records.length} total records loaded</p>
    </div>
  );
}

function RecordPage({ records }: { records: Record[] }) {
  return (
    <div className="record-page">
      <h2>Record Detail</h2>
      <p>Task: atlas 4.2</p>
      <p>{records.length} total records loaded</p>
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
