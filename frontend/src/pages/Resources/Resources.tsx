/**
 * Resources page — Blog, Technical Docs, Clinical Evidence, Investor Materials
 * Route: /resources
 */
import React, { useState } from 'react';

type ResTab = 'blog' | 'docs' | 'clinical' | 'investor';

const TABS: { id: ResTab; label: string }[] = [
  { id: 'blog', label: 'Blog & Updates' },
  { id: 'docs', label: 'Technical Docs' },
  { id: 'clinical', label: 'Clinical Evidence' },
  { id: 'investor', label: 'Investor Resources' },
];

const POSTS = [
  {
    tag: 'Platform Update', tagCls: 'b-teal', date: 'Mar 14, 2026',
    title: 'Fisher-Titus Medical Center Recovers $847K in First Month — Here\'s How',
    body: 'A detailed breakdown of how NexusHealth\'s AI denial recovery engine performed in its first 30 days at Fisher-Titus, including denial classification accuracy, appeal assembly time, and payer-specific win rates.',
  },
  {
    tag: 'Technical', tagCls: 'b-patient', date: 'Feb 28, 2026',
    title: 'FHIR R4: Why the 21st Century Cures Act Created the Infrastructure NexusHealth Needed',
    body: 'A deep dive into how federal interoperability mandates created the technical conditions that make NexusHealth\'s cross-system architecture possible — and why it couldn\'t have been built before 2023.',
  },
  {
    tag: 'Analysis', tagCls: 'b-hospital', date: 'Feb 14, 2026',
    title: 'The Change Healthcare Post-Mortem: Why Centralized Health Data Infrastructure Fails',
    body: 'An analysis of the February 2024 Change Healthcare cyberattack, its $22B impact, and why NexusHealth\'s zero-knowledge distributed architecture is structurally immune to the same failure mode.',
  },
  {
    tag: 'Research', tagCls: 'b-amber', date: 'Jan 30, 2026',
    title: 'The $89B Denial Problem: Why 67% Is Recoverable and Most Hospitals Never Try',
    body: 'A comprehensive analysis of US hospital claim denial economics — including methodology, payer breakdown, and the documentation gap that makes 67% of denied claims technically recoverable.',
  },
];

const API_ENDPOINTS = [
  'GET /Patient/{id}/$everything',
  'POST /Claim',
  'GET /ClaimResponse?claim={id}',
  'POST /CoverageEligibilityRequest',
  'GET /ExplanationOfBenefit',
];

const GUIDES = [
  { title: 'Oracle Cerner Millennium Integration Guide', sub: 'FHIR R4 · SMART on FHIR · 6–9 week go-live · PDF, 47 pages', id: 'guide-cerner' },
  { title: 'Epic MyChart Integration Guide', sub: 'FHIR R4 · App Orchard · Cohort 2 (Q1 2027) · Coming soon', id: 'guide-epic' },
  { title: 'EDI 835 ERA Denial Feed Configuration', sub: 'Availity · Waystar · Change Healthcare · X12 specification', id: 'guide-edi' },
  { title: 'Security & Compliance Package', sub: 'SOC 2 Type I · HIPAA · Pen test summary · RTO/RPO · NDA required', id: 'guide-sec' },
];

const CLINIC_METRICS = [
  { n: '22.4%', l: 'Baseline denial rate' },
  { n: '9.2%', l: 'Month 1 denial rate' },
  { n: '79%', l: 'Appeal win rate' },
  { n: '$847K', l: 'Month 1 recovery' },
];

const BENCH_MARKS = [
  { label: '$89B annual denial leakage', src: 'American Hospital Association, 2023' },
  { label: '22% average denial rate', src: 'Waystar Denial Management Report 2023' },
  { label: '67% technically recoverable', src: 'Change Healthcare Denial Index 2023' },
  { label: '37% industry appeal win rate', src: 'Waystar 2023 · MGMA benchmarking' },
  { label: '93M patients affected by prior auth denials', src: 'AMA Prior Authorization Survey 2023' },
];

const PUBLIC_DOCS = [
  { title: '2-Page Executive Summary', sub: 'Problem · Solution · Traction · Ask · Contact', id: 'demo-request' },
  { title: 'Hospital Pipeline Overview', sub: '5 pilot hospitals · LOI status · Revenue potential', id: 'demo-request' },
];

const NDA_DOCS = [
  { title: 'Full Financial Model', sub: 'Bottom-up ARR · Unit economics · Scenario analysis · Cap table' },
  { title: 'Comparable Company Analysis', sub: 'Veeva · Flatiron · Health Catalyst · exit multiples' },
  { title: 'Full Pilot Analysis Document', sub: 'Live denial rate data · Recovery metrics · Hospital ROI verification' },
];

export default function Resources(): React.ReactElement {
  const [tab, setTab] = useState<ResTab>('blog');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-resources" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Resources</div>
        <h2 className="rv">Everything you need to<br /><span className="teal-t">understand NexusHealth.</span></h2>
        <p className="sub rv" style={{ marginTop: '12px', marginBottom: '40px' }}>
          Technical documentation, clinical references, investor materials, and educational content for every stakeholder.
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '32px', flexWrap: 'wrap' }} className="rv">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`ptab${tab === t.id ? ' a' : ''}`}
              onClick={() => setTab(t.id)}
              style={{ borderRadius: 'var(--r2)' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* BLOG */}
        {tab === 'blog' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {POSTS.map((p) => (
              <div key={p.title} className="card rv" style={{ cursor: 'pointer' }}
                onClick={() => toast('info', 'Coming Soon', 'Full blog post view launching Q3 2026.')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <span className={`badge ${p.tagCls}`}>{p.tag}</span>
                  <span style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>{p.date}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: '1.05rem', marginBottom: '8px' }}>{p.title}</div>
                <p style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.7 }}>{p.body}</p>
                <div style={{ marginTop: '14px', fontSize: '.8rem', color: 'var(--teal2)' }}>Read more →</div>
              </div>
            ))}
          </div>
        )}

        {/* TECHNICAL DOCS */}
        {tab === 'docs' && (
          <div className="grid2 rv" style={{ gap: '20px' }}>
            <div className="card">
              <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>🔗 FHIR R4 API Reference</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '.8rem' }}>
                {API_ENDPOINTS.map((ep) => (
                  <div key={ep} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: 'var(--bg3)', borderRadius: '6px' }}>
                    <span style={{ fontFamily: 'monospace', color: 'var(--teal2)' }}>{ep}</span>
                    <span className="badge b-green">Active</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: '14px', width: '100%', justifyContent: 'center' }}
                onClick={() => toast('info', 'API Docs', 'Full API documentation available to pilot hospitals.')}>
                View Full API Docs →
              </button>
            </div>
            <div className="card">
              <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>📋 Integration Guides</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {GUIDES.map((g) => (
                  <div key={g.id} style={{ padding: '12px', background: 'var(--bg3)', borderRadius: '8px', cursor: 'pointer' }}
                    onClick={() => toast('info', g.title, 'Available to pilot hospitals and integration partners.')}>
                    <div style={{ fontWeight: 500, fontSize: '.85rem', marginBottom: '4px' }}>{g.title}</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>{g.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CLINICAL EVIDENCE */}
        {tab === 'clinical' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="card rv">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ fontWeight: 700, fontSize: '.9rem' }}>Denial Rate Reduction — Fisher-Titus Medical Center</div>
                <span className="badge b-teal">LIVE DATA</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '12px' }}>
                {CLINIC_METRICS.map((m) => (
                  <div key={m.l} style={{ background: 'var(--bg3)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--teal3)' }}>{m.n}</div>
                    <div style={{ fontSize: '.65rem', color: 'var(--text3)' }}>{m.l}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '.8rem', color: 'var(--text3)' }}>
                Data from live Fisher-Titus Medical Center (Norwalk, OH) pilot. Appeal win rate vs. 37% industry average (Waystar 2023).
              </p>
            </div>
            <div className="card rv">
              <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '10px' }}>Industry Benchmarks &amp; Citations</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '.82rem', color: 'var(--text2)' }}>
                {BENCH_MARKS.map((b) => (
                  <div key={b.label} style={{ padding: '8px 12px', background: 'var(--bg3)', borderRadius: '6px' }}>
                    📊 <strong>{b.label}</strong> — {b.src}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* INVESTOR */}
        {tab === 'investor' && (
          <>
            <div className="grid2 rv" style={{ gap: '20px' }}>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>📁 Available Now (Public)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {PUBLIC_DOCS.map((d) => (
                    <div key={d.title} style={{ padding: '12px', background: 'var(--bg3)', borderRadius: '8px', cursor: 'pointer' }}
                      onClick={() => openModal(d.id)}>
                      <div style={{ fontWeight: 500, fontSize: '.85rem', marginBottom: '4px' }}>{d.title}</div>
                      <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>{d.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>🔒 Under NDA (Request Access)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {NDA_DOCS.map((d) => (
                    <div key={d.title} style={{ padding: '12px', background: 'var(--bg3)', borderRadius: '8px', opacity: 0.7 }}>
                      <div style={{ fontWeight: 500, fontSize: '.85rem', marginBottom: '4px' }}>{d.title}</div>
                      <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>{d.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button className="btn btn-teal btn-lg" onClick={() => openModal('investor-nda')}>Request Seed Materials</button>
              <p style={{ fontSize: '.75rem', color: 'var(--text3)', marginTop: '10px' }}>
                Seed round · $4M · Q2 2026 · investors@nexushealth.io
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
