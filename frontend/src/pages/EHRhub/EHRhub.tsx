/**
 * EHRhub — NexusHealth EHR hospital/physician search page.
 *
 * Route: /ehr-hub
 *
 * Also embedded as the sec-ehr section on the Home page.
 * Restores real async fetch logic (was stubbed with console.log).
 */

import React, { useState } from 'react';

const API_BASE = 'http://localhost:3001';

interface SearchResult {
  id: string;
  name: string;
  type: string;
  location: string;
  meta: string;
  pilot?: boolean;
  fhir?: boolean;
}

export default function EHRhub(): React.ReactElement {
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchEmpty, setSearchEmpty] = useState(false);

  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  const runSearch = async (q?: string) => {
    const query = q ?? searchQ;
    if (!query.trim()) return;
    setSearchLoading(true);
    setSearchResults(null);
    setSearchEmpty(false);
    try {
      const res  = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}&limit=8`);
      const data = await res.json() as { results: SearchResult[] };
      if (!data.results?.length) { setSearchEmpty(true); return; }
      setSearchResults(data.results);
    } catch {
      setSearchEmpty(true);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div className="ctr">
      <div className="lbl">EHR Search</div>
      <h2>Find hospitals &amp; physicians</h2>
      <div style={{ display: 'flex', gap: '8px', margin: '24px 0' }}>
        <input
          id="search-inp"
          className="inp"
          placeholder="Search hospitals, physicians, locations…"
          style={{ flex: 1 }}
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') runSearch(); }}
        />
        <button className="btn btn-teal" onClick={() => runSearch()}>Search</button>
      </div>
      <div id="search-results">
        {searchLoading && (
          <div style={{ color: 'var(--text3)', fontSize: '.8rem', padding: '8px' }}>Searching…</div>
        )}
        {searchEmpty && !searchLoading && (
          <div style={{ color: 'var(--text3)', fontSize: '.8rem', padding: '8px' }}>No results found.</div>
        )}
        {searchResults?.map((r) => (
          <div
            key={r.id}
            className="sr-item"
            onClick={() => toast('info', r.name, `${r.type} · ${r.location}`)}
          >
            <div className="sr-name">
              {r.name}
              {r.pilot && (
                <span className="badge" style={{ fontSize: '.6rem', padding: '1px 5px', marginLeft: '6px' }}>
                  Pilot
                </span>
              )}
            </div>
            <div className="sr-meta">{r.meta}{r.fhir ? ' · FHIR R4' : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
