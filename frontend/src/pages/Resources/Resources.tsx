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
    tag: 'Platform Update',
    tagCls: 'b-teal',
    date: 'Mar 14, 2026',
    title: "Fisher-Titus Medical Center Recovers $847K in First Month — Here's How",
    body: "A detailed breakdown of how NexusHealth's AI denial recovery engine performed in its first 30 days at Fisher-Titus, including denial classification accuracy, appeal assembly time, and payer-specific win rates.",
  },
  {
    tag: 'Technical',
    tagCls: 'b-patient',
    date: 'Feb 28, 2026',
    title: 'FHIR R4: Why the 21st Century Cures Act Created the Infrastructure NexusHealth Needed',
    body: "A deep dive into how federal interoperability mandates created the technical conditions that make NexusHealth's cross-system architecture possible — and why it couldn't have been built before 2023.",
  },
  {
    tag: 'Analysis',
    tagCls: 'b-hospital',
    date: 'Feb 14, 2026',
    title: 'The Change Healthcare Post-Mortem: Why Centralized Health Data Infrastructure Fails',
    body: "An analysis of the February 2024 Change Healthcare cyberattack, its $22B impact, and why NexusHealth's zero-knowledge distributed architecture is structurally immune to the same failure mode.",
  },
  {
    tag: 'Research',
    tagCls: 'b-amber',
    date: 'Jan 30, 2026',
    title: 'The $89B Denial Problem: Why 67% Is Recoverable and Most Hospitals Never Try',
    body: 'A comprehensive analysis of US hospital claim denial economics — including methodology, payer breakdown, and the documentation gap that makes 67% of denied claims technically recoverable.',
  },
] as const;

const REPORTS = [
  {
    icon: '📄',
    title: 'Oracle Cerner Millennium Integration Guide',
    body: 'FHIR R4, SMART on FHIR, enterprise security assumptions, and implementation sequencing for pilot hospitals.',
    meta: ['FHIR R4', 'PDF · 47 pages', '6–9 week go-live'],
  },
  {
    icon: '🛡',
    title: 'Security & Compliance Package',
    body: 'SOC 2 Type I controls, HIPAA posture, pen-test summary, and disaster recovery overview for technical buyers.',
    meta: ['SOC 2', 'HIPAA', 'NDA required'],
  },
  {
    icon: '🔌',
    title: 'EDI 835 ERA Denial Feed Configuration',
    body: 'Reference configuration for Availity, Waystar, and Change Healthcare denial workflows using X12 data.',
    meta: ['X12', 'Availity', 'Waystar'],
  },
] as const;

const PRESS = [
  {
    pub: 'Industry Analysis',
    title: 'The Denial Recovery Stack Hospitals Actually Need in 2026',
    quote: 'NexusHealth sits at the intersection of interoperability, denial recovery, and workflow automation — exactly where hospitals feel the sharpest pressure.',
    meta: 'Analyst memo · Mar 2026',
  },
  {
    pub: 'Operator Brief',
    title: 'Why Prior Authorization Friction Is Becoming a Data Infrastructure Problem',
    quote: 'The real bottleneck is no longer only staff time. It is fragmented records, payer-specific evidence assembly, and systems that were never built to collaborate.',
    meta: 'Healthcare systems briefing · Feb 2026',
  },
  {
    pub: 'Founder Letter',
    title: 'Building the Interoperability Layer Hospitals Wish Already Existed',
    quote: 'Our thesis is simple: if records move cleanly and evidence is assembled automatically, recoverable denials should not stay denied.',
    meta: 'NexusHealth letter · Jan 2026',
  },
] as const;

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
] as const;

const CLINIC_METRICS = [
  { n: '22.4%', l: 'Baseline denial rate' },
  { n: '9.2%', l: 'Month 1 denial rate' },
  { n: '79%', l: 'Appeal win rate' },
  { n: '$847K', l: 'Month 1 recovery' },
] as const;

const BENCH_MARKS = [
  { label: '$89B annual denial leakage', src: 'American Hospital Association, 2023' },
  { label: '22% average denial rate', src: 'Waystar Denial Management Report 2023' },
  { label: '67% technically recoverable', src: 'Change Healthcare Denial Index 2023' },
  { label: '37% industry appeal win rate', src: 'Waystar 2023 · MGMA benchmarking' },
  { label: '93M patients affected by prior auth denials', src: 'AMA Prior Authorization Survey 2023' },
] as const;

const PUBLIC_DOCS = [
  { title: '2-Page Executive Summary', sub: 'Problem · Solution · Traction · Ask · Contact', id: 'demo-request' },
  { title: 'Hospital Pipeline Overview', sub: '5 pilot hospitals · LOI status · Revenue potential', id: 'demo-request' },
] as const;

const NDA_DOCS = [
  { title: 'Full Financial Model', sub: 'Bottom-up ARR · Unit economics · Scenario analysis · Cap table' },
  { title: 'Comparable Company Analysis', sub: 'Veeva · Flatiron · Health Catalyst · exit multiples' },
  { title: 'Full Pilot Analysis Document', sub: 'Live denial rate data · Recovery metrics · Hospital ROI verification' },
] as const;

const tabClass =
  'rounded-soft px-[18px] py-[7px] text-[0.82rem] font-medium text-text-2 transition hover:bg-bg-4 hover:text-text';
const panelCardClass = 'rounded-card border border-border bg-bg-2 p-6';

export default function Resources(): React.ReactElement {
  const [tab, setTab] = useState<ResTab>('blog');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-resources" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Resources</div>
        <h2 className="rv">
          Everything you need to
          <br />
          <span className="teal-t">understand NexusHealth.</span>
        </h2>
        <p className="sub rv mb-10 mt-3">
          Technical documentation, clinical references, investor materials, and educational content for every stakeholder.
        </p>

        <div className="rv mb-8 flex flex-wrap gap-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              className={`${tabClass} ${tab === item.id ? 'bg-bg-4 text-text' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'blog' && (
          <div className="space-y-10">
            <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(320px,1fr))]">
              {POSTS.map((post) => (
                <button
                  key={post.title}
                  type="button"
                  className="flex min-h-full flex-col gap-3 rounded-card border border-border bg-bg-2 p-6 text-left transition hover:border-border-2"
                  onClick={() => toast('info', 'Coming Soon', 'Full blog post view launching Q3 2026.')}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className={`badge ${post.tagCls}`}>{post.tag}</span>
                    <span className="font-mono-ui text-[0.72rem] text-text-3">{post.date}</span>
                  </div>
                  <div className="font-heading text-[0.95rem] font-bold leading-[1.45]">{post.title}</div>
                  <p className="flex-1 text-[0.8rem] leading-[1.75] text-text-2">{post.body}</p>
                  <div className="mt-auto flex items-center gap-2 text-[0.8rem] text-teal-2">Read more →</div>
                </button>
              ))}
            </div>

            <div>
              <div className="mb-5 font-mono-ui text-[0.68rem] uppercase tracking-[0.1em] text-text-3">
                Featured Reports
              </div>
              <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
                {REPORTS.map((report) => (
                  <div key={report.title} className="flex min-h-full flex-col gap-[14px] rounded-card border border-border bg-bg-2 p-7">
                    <div className="text-[2rem] leading-none">{report.icon}</div>
                    <div className="font-heading text-[0.95rem] font-bold leading-[1.45]">{report.title}</div>
                    <p className="flex-1 text-[0.8rem] leading-[1.75] text-text-2">{report.body}</p>
                    <div className="flex flex-wrap gap-2">
                      {report.meta.map((item) => (
                        <span
                          key={item}
                          className="rounded-xl border border-border bg-bg-3 px-2.5 py-1 font-mono-ui text-[0.65rem] text-text-3"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-5 font-mono-ui text-[0.68rem] uppercase tracking-[0.1em] text-text-3">
                Press & Commentary
              </div>
              <div className="mb-8 grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
                {PRESS.map((item) => (
                  <div key={item.title} className="flex min-h-full flex-col gap-3 rounded-card border border-border bg-bg-2 p-6">
                    <div className="font-mono-ui text-[0.7rem] font-bold tracking-[0.06em] text-teal-2">{item.pub}</div>
                    <div className="font-heading text-[0.88rem] font-bold leading-[1.45]">{item.title}</div>
                    <div className="flex-1 border-l-[3px] border-teal pl-3 text-[0.78rem] italic leading-[1.75] text-text-2">
                      {item.quote}
                    </div>
                    <div className="font-mono-ui text-[0.65rem] text-text-3">{item.meta}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'docs' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className={`${panelCardClass} rv`}>
              <div className="mb-3 text-[0.9rem] font-bold">🔗 FHIR R4 API Reference</div>
              <div className="flex flex-col gap-2 text-[0.8rem]">
                {API_ENDPOINTS.map((endpoint) => (
                  <div
                    key={endpoint}
                    className="flex items-center justify-between rounded-md bg-bg-3 p-2"
                  >
                    <span className="font-mono-ui text-teal-2">{endpoint}</span>
                    <span className="badge b-green">Active</span>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-ghost btn-sm mt-3.5 w-full justify-center"
                onClick={() => toast('info', 'API Docs', 'Full API documentation available to pilot hospitals.')}
              >
                View Full API Docs →
              </button>
            </div>

            <div className={`${panelCardClass} rv`}>
              <div className="mb-3 text-[0.9rem] font-bold">📋 Integration Guides</div>
              <div className="flex flex-col gap-2.5">
                {GUIDES.map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    className="rounded-lg bg-bg-3 p-3 text-left"
                    onClick={() => toast('info', guide.title, 'Available to pilot hospitals and integration partners.')}
                  >
                    <div className="mb-1 text-[0.85rem] font-medium">{guide.title}</div>
                    <div className="text-[0.72rem] text-text-3">{guide.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'clinical' && (
          <div className="flex flex-col gap-4">
            <div className={`${panelCardClass} rv`}>
              <div className="mb-2.5 flex items-start justify-between gap-4">
                <div className="text-[0.9rem] font-bold">Denial Rate Reduction — Fisher-Titus Medical Center</div>
                <span className="badge b-teal">LIVE DATA</span>
              </div>
              <div className="mb-3 grid grid-cols-4 gap-3 max-md:grid-cols-2 max-[480px]:grid-cols-1">
                {CLINIC_METRICS.map((metric) => (
                  <div key={metric.l} className="rounded-lg bg-bg-3 p-3 text-center">
                    <div className="text-[1.2rem] font-extrabold text-teal-3">{metric.n}</div>
                    <div className="text-[0.65rem] text-text-3">{metric.l}</div>
                  </div>
                ))}
              </div>
              <p className="text-[0.8rem] text-text-3">
                Data from live Fisher-Titus Medical Center (Norwalk, OH) pilot. Appeal win rate vs. 37% industry average (Waystar 2023).
              </p>
            </div>

            <div className={`${panelCardClass} rv`}>
              <div className="mb-2.5 text-[0.9rem] font-bold">Industry Benchmarks & Citations</div>
              <div className="flex flex-col gap-2 text-[0.82rem] text-text-2">
                {BENCH_MARKS.map((item) => (
                  <div key={item.label} className="rounded-md bg-bg-3 px-3 py-2">
                    📊 <strong>{item.label}</strong> — {item.src}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'investor' && (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <div className={`${panelCardClass} rv`}>
                <div className="mb-3 text-[0.9rem] font-bold">📁 Available Now (Public)</div>
                <div className="flex flex-col gap-2.5">
                  {PUBLIC_DOCS.map((doc) => (
                    <button
                      key={doc.title}
                      type="button"
                      className="rounded-lg bg-bg-3 p-3 text-left"
                      onClick={() => openModal(doc.id)}
                    >
                      <div className="mb-1 text-[0.85rem] font-medium">{doc.title}</div>
                      <div className="text-[0.72rem] text-text-3">{doc.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className={`${panelCardClass} rv`}>
                <div className="mb-3 text-[0.9rem] font-bold">🔒 Under NDA (Request Access)</div>
                <div className="flex flex-col gap-2.5">
                  {NDA_DOCS.map((doc) => (
                    <div key={doc.title} className="rounded-lg bg-bg-3 p-3 opacity-70">
                      <div className="mb-1 text-[0.85rem] font-medium">{doc.title}</div>
                      <div className="text-[0.72rem] text-text-3">{doc.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button className="btn btn-teal btn-lg" onClick={() => openModal('investor-nda')}>
                Request Seed Materials
              </button>
              <p className="mt-2.5 text-[0.75rem] text-text-3">Seed round · $4M · Q2 2026 · investors@nexushealth.io</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
