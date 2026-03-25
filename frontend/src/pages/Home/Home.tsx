/**
 * Home page — NexusHealth landing page content sections.
 *
 * Route: /
 *
 * AppShell (navbar, mobile nav, modal, cursor, toasts, floating CTA) is
 * provided by the Providers wrapper in layout/providers/index.tsx.
 *
 * This component owns:
 *  - Hero section with canvas particle animation
 *  - Animated stat counters
 *  - ROI Calculator section
 *  - Outreach / Contact section
 *  - EHR FHIR demo section
 *  - EHR Search section
 *  - Investor materials section
 *  - Stub sections for pages that have standalone routes
 *  - ChatWidget
 */

import React, { useEffect, useRef, useState } from 'react';
import { ChatWidget } from '../../components/ChatWidget/ChatWidget';

// const API_BASE = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) || 'http://localhost:3001';

// ── Hero floating chips ──────────────────────────────────────────────────────
const CHIPS = [
  { dot: 'var(--teal3)', right: '9%', dur: '17s', delay: '0s', text: 'FHIR R4 EVENT · Lab result → Quest Diagnostics' },
  { dot: 'var(--red)', right: '20%', dur: '22s', delay: '5s', text: 'DENIAL ALERT · Prior auth rejected → AI appeal queued' },
  { dot: 'var(--patient2)', right: '6%', dur: '18s', delay: '11s', text: 'RECORD SYNC · Epic ↔ Oracle Cerner · 3 new records' },
  { dot: 'var(--gold2)', right: '24%', dur: '20s', delay: '8s', text: 'CLAIM RECOVERED · $4,280 reversal · Fisher-Titus MC' },
  { dot: 'var(--hospital2)', right: '12%', dur: '25s', delay: '15s', text: 'PATIENT JOINED · 8 providers · 142 records unified' },
];



export default function Home(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Counter display values
  const [ctrDenial, setCtrDenial] = useState('$0B');
  const [ctrEhr, setCtrEhr] = useState('0');
  const [ctrArr, setCtrArr] = useState('$0M');

  // ROI calculator — now managed inside <ROICalculator> component
  // Outreach      — now managed inside <Contact> component
  // FHIR demo     — now managed inside <Integration> component
  // EHR search    — now managed inside <EHRhub> component

  // ── Canvas particle animation ──────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; a: number };
    const particles: Particle[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5, a: Math.random(),
    }));

    let rafId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(10,185,147,${p.a * 0.4})`;
        ctx.fill();
      });
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(rafId); };
  }, []);

  // ── IntersectionObserver reveal ────────────────────────────────────────────
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────


  return (
    <div id="nexus-page">
      {/* ── Canvas hero background ─────────────────────── */}
      <canvas ref={canvasRef} id="hero-cv" />

      {/* ─────────────────── HERO ─────────────────────── */}
      <div id="sec-home" className="sec active">
        <div className="hero-grid-bg" />
        <div className="hero-wrap">
          {/* Floating chips */}
          {CHIPS.map((c) => (
            <div
              key={c.text}
              className="chip"
              style={{ right: c.right, animationDuration: c.dur, animationDelay: c.delay }}
            >
              <span className="c-dot" style={{ background: c.dot }} />
              {c.text}
            </div>
          ))}

          <div style={{ maxWidth: '860px' }}>
            <div className="hero-badge">
              <div className="blink-dot" />
              LIVE PILOT — 5 ORACLE CERNER HOSPITALS IN INTEGRATION
            </div>
            <h1 className="h-title">
              <span className="l1">Every health record.</span>
              <span className="l2">One intelligent platform.</span>
              <span className="l3">Real denied revenue, recovered.</span>
            </h1>
            <p className="sub h-sub" style={{ marginBottom: '40px' }}>
              NexusHealth is the AI layer connecting patient records across every EHR — and the
              denial recovery engine that reduces hospital claim rejection rates from 22% to 9%,
              recovering millions in lost revenue.
            </p>
            <div className="h-actions">
              <button
                className="btn btn-patient btn-lg"
                onClick={(e) => window._show?.('patient', e.currentTarget)}
              >
                🧑‍⚕️ I'm a Patient — Unify My Records
              </button>
              <button
                className="btn btn-hospital btn-lg"
                onClick={(e) => window._show?.('hospital', e.currentTarget)}
              >
                🏥 I'm a Hospital — Recover Revenue
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => window._openModal?.('demo')}>

                Watch Demo
              </button>
            </div>
          </div>

          {/* Stat counters */}
          <div className="h-stats">
            <div>
              <div className="hs-num">{ctrDenial}</div>
              <div className="hs-lbl">Annual US hospital<br />claim denial leakage</div>
            </div>
            <div>
              <div className="hs-num">22→9%</div>
              <div className="hs-lbl">
                Projected denial rate reduction<br />with NexusHealth AI
                <sup style={{ fontSize: '.5em', color: 'var(--text3)' }}>¹</sup>
              </div>
            </div>
            <div>
              <div className="hs-num">{ctrEhr}</div>
              <div className="hs-lbl">EHR system API<br />integrations built</div>
            </div>
            <div>
              <div className="hs-num">{ctrArr}</div>
              <div className="hs-lbl">ARR target<br />end of 2027</div>
            </div>
            <div>
              <div className="hs-num">2.6–5.8×</div>
              <div className="hs-lbl">
                Projected hospital ROI<br />across pilot cohort
                <sup style={{ fontSize: '.5em', color: 'var(--text3)' }}>¹</sup>
              </div>
            </div>
          </div>
          <p style={{ fontSize: '.62rem', color: 'var(--text3)', marginTop: '14px', textAlign: 'center' }}>
            <sup>¹</sup> Projected based on pilot modeling and industry benchmarks. Individual hospital results vary by claim volume, payer mix, and EHR configuration.
          </p>
        </div>
      </div>

      {/* Stub sections — content is on standalone routes */}
      <div id="sec-patient" className="sec" />
      <div id="sec-hospital" className="sec" />
      <div id="sec-pilots" className="sec" />

      

     


      {/* Stub sections with standalone routes */}
      <div id="sec-marketing" className="sec" />

     

      {/* Stub sections */}
      <div id="sec-about" className="sec" />
      <div id="sec-security" className="sec" />
      <div id="sec-pricing" className="sec" />

      


      {/* Stub sections */}
      <div id="sec-resources" className="sec" />
      <div id="sec-growth" className="sec" />

    


      {/* ── Chat widget ─────────────────────────────── */}
      <ChatWidget />
    </div>
  );
}
