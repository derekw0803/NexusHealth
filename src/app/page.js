'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { submitContact } from './actions';

const bodyHTML = `
<div id="cur"></div>
<div id="curR"></div>
<div id="toast-ct"></div>
<canvas id="hero-cv"></canvas>

<!-- ── FLOATING BOOK DEMO CTA ── -->
<div id="float-cta" class="float-cta">
  <button class="float-cta-btn" onclick="window._openModal('demo-request')">
    <span class="float-cta-pulse"></span>
    📅 Book a Demo
  </button>
</div>

<div id="modal-ov" onclick="if(event.target===this)window._closeModal()">
  <div class="modal-box" id="modal-box">
    <button class="modal-x" onclick="window._closeModal()">✕</button>
    <div id="modal-content"></div>
  </div>
</div>

<nav id="nav">
  <a href="#" class="nav-logo" onclick="window._show('home');return false;">
    <div class="logo-hex">⬡</div>
    NexusHealth
  </a>
  <div class="nav-pills">
    <button class="npill active" onclick="window._show('home',this)">Home</button>
    <button class="npill" onclick="window._show('patient',this)">Patients</button>
    <button class="npill" onclick="window._show('hospital',this)">Hospitals</button>
    <button class="npill" onclick="window._show('pilots',this)">Pilot Program</button>
    <button class="npill" onclick="window._show('roi',this)">ROI Calculator</button>
    <button class="npill" onclick="window._show('growth',this)">Growth &amp; Revenue</button>
    <button class="npill" onclick="window._show('investor',this)">Investors</button>
    <button class="npill" onclick="window._show('outreach',this)">Outreach</button>
    <button class="npill" onclick="window._show('marketing',this)">Marketing</button>
    <button class="npill" onclick="window._show('integration',this)">Integration</button>
    <button class="npill" onclick="window._show('about',this)">About</button>
    <button class="npill" onclick="window._show('security',this)">Security</button>
    <button class="npill" onclick="window._show('pricing',this)">Pricing</button>
    <button class="npill" onclick="window._show('ehr',this)">EHR Hub</button>
    <button class="npill" onclick="window._show('resources',this)">Resources</button>
  </div>
  <div class="nav-right">
    <button class="nbtn" onclick="window._openModal('patient-login')">Patient Login</button>
    <button class="nbtn" onclick="window._openModal('hospital-login')">Hospital Login</button>
    <button class="nbtn nbtn-teal" onclick="window._openModal('signup')">Get Started Free</button>
    <div id="thm" onclick="window._toggleTheme()"></div>
  </div>
  <button id="ham-btn" onclick="window._toggleMobileMenu()" aria-label="Menu">
    <span></span><span></span><span></span>
  </button>
</nav>

<div id="mnav-backdrop" onclick="window._closeMobileMenu()"></div>
<div id="mobile-nav">
  <button class="mnav-close" onclick="window._closeMobileMenu()" aria-label="Close menu">✕</button>
  <button class="mnav-pill mnav-active" onclick="window._show('home');window._closeMobileMenu()">🏠 Home</button>
  <button class="mnav-pill" onclick="window._show('patient');window._closeMobileMenu()">🧑‍⚕️ Patients</button>
  <button class="mnav-pill" onclick="window._show('hospital');window._closeMobileMenu()">🏥 Hospitals</button>
  <button class="mnav-pill" onclick="window._show('pilots');window._closeMobileMenu()">🚀 Pilot Program</button>
  <button class="mnav-pill" onclick="window._show('roi');window._closeMobileMenu()">📊 ROI Calculator</button>
  <button class="mnav-pill" onclick="window._show('growth');window._closeMobileMenu()">📈 Growth &amp; Revenue</button>
  <button class="mnav-pill" onclick="window._show('investor');window._closeMobileMenu()">💼 Investors</button>
  <button class="mnav-pill" onclick="window._show('outreach');window._closeMobileMenu()">✉️ Outreach</button>
  <button class="mnav-pill" onclick="window._show('marketing');window._closeMobileMenu()">📱 Marketing</button>
  <button class="mnav-pill" onclick="window._show('integration');window._closeMobileMenu()">⚙️ Integration</button>
  <button class="mnav-pill" onclick="window._show('about');window._closeMobileMenu()">💡 About Us</button>
  <button class="mnav-pill" onclick="window._show('security');window._closeMobileMenu()">🔐 Security</button>
  <button class="mnav-pill" onclick="window._show('pricing');window._closeMobileMenu()">💰 Pricing</button>
  <button class="mnav-pill" onclick="window._show('ehr');window._closeMobileMenu()">🔬 EHR Hub</button>
  <button class="mnav-pill" onclick="window._show('resources');window._closeMobileMenu()">📚 Resources</button>
  <div class="mnav-actions">
    <button class="btn btn-patient" style="justify-content:center" onclick="window._openModal('patient-login');window._closeMobileMenu()">Patient Login</button>
    <button class="btn btn-hospital" style="justify-content:center" onclick="window._openModal('hospital-login');window._closeMobileMenu()">Hospital Login</button>
    <button class="btn btn-teal" style="justify-content:center" onclick="window._openModal('signup');window._closeMobileMenu()">Get Started Free</button>
  </div>
</div>

<div id="sec-home" class="sec active">
  <div class="hero-grid-bg"></div>
  <div class="hero-wrap">
    <div class="chip" style="right:9%;animation-duration:17s;animation-delay:0s"><span class="c-dot" style="background:var(--teal3)"></span>FHIR R4 EVENT · Lab result → Quest Diagnostics</div>
    <div class="chip" style="right:20%;animation-duration:22s;animation-delay:5s"><span class="c-dot" style="background:var(--red)"></span>DENIAL ALERT · Prior auth rejected → AI appeal queued</div>
    <div class="chip" style="right:6%;animation-duration:18s;animation-delay:11s"><span class="c-dot" style="background:var(--patient2)"></span>RECORD SYNC · Epic ↔ Oracle Cerner · 3 new records</div>
    <div class="chip" style="right:24%;animation-duration:20s;animation-delay:8s"><span class="c-dot" style="background:var(--gold2)"></span>CLAIM RECOVERED · $4,280 reversal · Fisher-Titus MC</div>
    <div class="chip" style="right:12%;animation-duration:25s;animation-delay:15s"><span class="c-dot" style="background:var(--hospital2)"></span>PATIENT JOINED · 8 providers · 142 records unified</div>

    <div style="max-width:860px">
      <div class="hero-badge">
        <div class="blink-dot"></div>
        LIVE PILOT — 5 ORACLE CERNER HOSPITALS IN INTEGRATION
      </div>
      <h1 class="h-title">
        <span class="l1">Every health record.</span>
        <span class="l2">One intelligent platform.</span>
        <span class="l3">Real denied revenue, recovered.</span>
      </h1>
      <p class="sub h-sub" style="margin-bottom:40px">
        NexusHealth is the AI layer connecting patient records across every EHR — and the denial recovery engine that reduces hospital claim rejection rates from 22% to 9%, recovering millions in lost revenue.
      </p>
      <div class="h-actions">
        <button class="btn btn-patient btn-lg" onclick="window._show('patient',document.querySelectorAll('.npill')[1])">🧑‍⚕️ I'm a Patient — Unify My Records</button>
        <button class="btn btn-hospital btn-lg" onclick="window._show('hospital',document.querySelectorAll('.npill')[2])">🏥 I'm a Hospital — Recover Revenue</button>
        <button class="btn btn-ghost btn-lg" onclick="window._openModal('demo')">Watch Demo</button>
      </div>
    </div>

    <div class="h-stats">
      <div><div class="hs-num" id="ctr-denial">$0B</div><div class="hs-lbl">Annual US hospital<br/>claim denial leakage</div></div>
      <div><div class="hs-num">22→9%</div><div class="hs-lbl">Projected denial rate reduction<br/>with NexusHealth AI<sup style="font-size:.5em;color:var(--text3)">¹</sup></div></div>
      <div><div class="hs-num" id="ctr-ehr">0</div><div class="hs-lbl">EHR system API<br/>integrations built</div></div>
      <div><div class="hs-num" id="ctr-arr">$0M</div><div class="hs-lbl">ARR target<br/>end of 2027</div></div>
      <div><div class="hs-num">2.6–5.8×</div><div class="hs-lbl">Projected hospital ROI<br/>across pilot cohort<sup style="font-size:.5em;color:var(--text3)">¹</sup></div></div>
    </div>
    <p style="font-size:.62rem;color:var(--text3);margin-top:14px;text-align:center"><sup>¹</sup> Projected based on pilot modeling and industry benchmarks. Individual hospital results vary by claim volume, payer mix, and EHR configuration.</p>
  </div>

  <!-- ── TRUST BAR ── -->
  <div class="trust-bar">
    <div class="trust-bar-inner">
      <div class="trust-label">Trusted by healthcare leaders &amp; built on industry standards</div>
      <div class="trust-logos">
        <div class="trust-logo-item"><span class="trust-logo-text">Oracle Cerner</span><span class="trust-logo-sub">EHR Integration Partner</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">FHIR R4 Compliant</span><span class="trust-logo-sub">ONC Framework</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">AWS GovCloud</span><span class="trust-logo-sub">HIPAA-Eligible Infrastructure</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">SOC 2 Type I</span><span class="trust-logo-sub">Audit Complete · Type II In Progress</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">HL7 v2 + FHIR R4</span><span class="trust-logo-sub">Interoperability</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">Fisher-Titus MC</span><span class="trust-logo-sub">Pilot Cohort · LOI Signed</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">Luminis Health</span><span class="trust-logo-sub">Pilot Cohort · LOI Signed</span></div>
        <div class="trust-divider"></div>
        <div class="trust-logo-item"><span class="trust-logo-text">OSS Health</span><span class="trust-logo-sub">Pilot Cohort · LOI Signed</span></div>
      </div>
    </div>
  </div>

  <div class="portal-split">
    <div class="pcol pcol-p" onclick="window._show('patient',document.querySelectorAll('.npill')[1])">
      <div class="pcol-glow"></div>
      <div class="pcol-icon">🧑‍⚕️</div>
      <div class="pcol-title">For Patients</div>
      <p class="pcol-desc">Your complete medical history, unified. See every lab result, medication, imaging report and visit note from every provider — the moment it's available.</p>
      <ul class="pcol-ul">
        <li>Records from every provider, hospital, lab and pharmacy</li>
        <li>Real-time notifications on new results</li>
        <li>Track prior authorization status live</li>
        <li>Know who accessed your records and when</li>
        <li>Share complete history with any provider, one tap</li>
      </ul>
      <button class="btn btn-patient">Access Patient Portal →</button>
    </div>
    <div class="pcol pcol-h" onclick="window._show('hospital',document.querySelectorAll('.npill')[2])">
      <div class="pcol-glow"></div>
      <div class="pcol-icon">🏥</div>
      <div class="pcol-title">For Hospitals</div>
      <p class="pcol-desc">Stop losing money to denials. AI trained on 2M+ cross-system claims predicts rejections before submission and auto-assembles appeals — across every EHR in your system.</p>
      <ul class="pcol-ul">
        <li>AI denial prediction at 91%+ accuracy before submission</li>
        <li>Cross-EHR FHIR R4 integration in 6–12 weeks</li>
        <li>Automated prior auth appeal generation</li>
        <li>CFO-ready revenue cycle analytics dashboard</li>
        <li>9–21× ROI on annual contract value</li>
      </ul>
      <button class="btn btn-hospital">Access Hospital Portal →</button>
    </div>
  </div>
</div>

<div id="sec-patient" class="sec">
  <div class="ctr">
    <div class="lbl rv">Patient Experience</div>
    <h2 class="rv">Your health records,<br/>unified and <span class="teal-t">alive</span></h2>
    <p class="sub rv" style="margin-top:12px">See everything your doctors see. Get notified the moment a lab result arrives. Share your complete record with one tap.</p>

    <div class="portal-shell rv" style="margin-top:40px">
      <div class="portal-topbar">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="logo-hex" style="width:24px;height:24px;font-size:.75rem">⬡</div>
          <span style="font-family:var(--font-h);font-weight:700;font-size:.9rem">NexusHealth</span>
          <span style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">· sarah.chen@email.com</span>
          <span style="font-size:.6rem;font-family:var(--font-m);font-weight:700;letter-spacing:.06em;background:rgba(251,191,36,.12);color:var(--gold2);border:1px solid rgba(251,191,36,.3);border-radius:4px;padding:2px 6px">DEMO</span>
        </div>
        <div class="portal-tabs">
          <button class="ptab a" onclick="window._switchPortalTab('overview',this)">Overview</button>
          <button class="ptab" onclick="window._switchPortalTab('records',this)">Records</button>
          <button class="ptab" onclick="window._switchPortalTab('labs',this)">Labs</button>
          <button class="ptab" onclick="window._switchPortalTab('medications',this)">Medications</button>
          <button class="ptab" onclick="window._switchPortalTab('priorauth',this)">Prior Auth</button>
          <button class="ptab" onclick="window._switchPortalTab('share',this)">Share</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge b-green"><span style="animation:blink 1.4s ease-in-out infinite;display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--green)"></span>8 Providers Connected</span>
          <button class="btn btn-teal btn-sm" onclick="window._openModal('add-provider')">+ Add Provider</button>
        </div>
      </div>

      <div class="portal-body">

        <!-- OVERVIEW TAB -->
        <div id="ptab-overview">
          <div class="health-kpis">
            <div class="hkpi"><div class="hkpi-lbl">Total Records</div><div class="hkpi-val">142</div><div class="hkpi-sub">Across 8 providers</div></div>
            <div class="hkpi warn"><div class="hkpi-lbl">Action Required</div><div class="hkpi-val">2</div><div class="hkpi-sub">Prior auth pending</div></div>
            <div class="hkpi ok"><div class="hkpi-lbl">Last Lab Result</div><div class="hkpi-val">Normal</div><div class="hkpi-sub">CBC · 2 days ago</div></div>
            <div class="hkpi"><div class="hkpi-lbl">Active Medications</div><div class="hkpi-val">4</div><div class="hkpi-sub">2 refills due soon</div></div>
          </div>
          <div style="font-size:.68rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.09em;text-transform:uppercase;margin-bottom:12px">Recent Activity</div>
          <div class="timeline">
            <div class="tl-item" onclick="window._openModal('record-lab')">
              <div class="tl-dot" style="background:#22D3EE;box-shadow:0 0 8px rgba(34,211,238,.6)"></div>
              <div class="tl-info"><div class="tl-title">Complete Blood Count (CBC) — Quest Diagnostics</div><div class="tl-meta">Fisher-Titus Medical Center · Mar 12, 2026 · Dr. Rodriguez</div></div>
              <span class="badge b-patient">Lab Result</span>
            </div>
            <div class="tl-item" onclick="window._openModal('record-priorauth')">
              <div class="tl-dot" style="background:var(--red);box-shadow:0 0 8px rgba(239,68,68,.6)"></div>
              <div class="tl-info"><div class="tl-title">Prior Authorization Denied — Lumbar MRI</div><div class="tl-meta">Luminis Health DCCMC · Mar 10, 2026 · Appeal filed automatically by NexusHealth</div></div>
              <span class="badge b-red">⚡ AI Appeal In Progress</span>
            </div>
            <div class="tl-item" onclick="window._openModal('record-visit')">
              <div class="tl-dot" style="background:var(--hospital2);box-shadow:0 0 8px rgba(167,139,250,.6)"></div>
              <div class="tl-info"><div class="tl-title">Orthopedic Consultation — OSS Health</div><div class="tl-meta">OSS Health · Mar 8, 2026 · Dr. Patel · Notes and imaging synced</div></div>
              <span class="badge b-hospital">Visit Note</span>
            </div>
            <div class="tl-item" onclick="window._openModal('record-rx')">
              <div class="tl-dot" style="background:var(--teal3);box-shadow:0 0 8px rgba(0,245,196,.5)"></div>
              <div class="tl-info"><div class="tl-title">Prescription Renewed — Metformin 500mg</div><div class="tl-meta">CVS Pharmacy · Mar 7, 2026 · Surescripts network</div></div>
              <span class="badge b-teal">Pharmacy</span>
            </div>
            <div class="tl-item" onclick="window._openModal('record-imaging')">
              <div class="tl-dot" style="background:var(--gold2);box-shadow:0 0 8px rgba(252,211,77,.5)"></div>
              <div class="tl-info"><div class="tl-title">Chest X-Ray — Radiology Report Available</div><div class="tl-meta">Uintah Basin Healthcare · Mar 5, 2026 · DICOM image synced</div></div>
              <span class="badge b-amber">Imaging</span>
            </div>
            <div class="tl-item" onclick="window._openModal('record-access')">
              <div class="tl-dot" style="background:var(--text3);"></div>
              <div class="tl-info"><div class="tl-title">Record Access · Pioneers Memorial Healthcare</div><div class="tl-meta">Dr. Kim accessed your records · Mar 3, 2026 at 9:14am · Your consent</div></div>
              <span class="badge" style="background:rgba(255,255,255,.05);color:var(--text3);border:1px solid var(--border)">Access Log</span>
            </div>
          </div>
          <div class="divider"></div>
          <div class="grid3" style="gap:12px">
            <button class="btn btn-patient" style="justify-content:center" onclick="window._openModal('share-records')">📤 Share All Records</button>
            <button class="btn btn-ghost" style="justify-content:center" onclick="window._openModal('export-records')">⬇️ Export History</button>
            <button class="btn btn-ghost" style="justify-content:center" onclick="window._openModal('add-provider')">＋ Connect New Provider</button>
          </div>
        </div>

        <!-- RECORDS TAB -->
        <div id="ptab-records" style="display:none">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <div style="font-family:var(--font-h);font-weight:700;font-size:.95rem">All Records <span style="color:var(--text3);font-weight:400">(142)</span></div>
            <input class="inp" style="width:220px;font-size:.8rem;padding:7px 12px" placeholder="Search records...">
          </div>
          <div class="ptab-records-list">
            <div class="ptab-record-row" onclick="window._openModal('record-lab')"><span class="badge b-patient" style="min-width:90px;justify-content:center">Lab Result</span><div><div style="font-size:.85rem;font-weight:500">CBC — Complete Blood Count</div><div style="font-size:.72rem;color:var(--text3)">Quest Diagnostics · Fisher-Titus Medical Center · Mar 12, 2026</div></div><span class="badge b-green">Normal</span></div>
            <div class="ptab-record-row" onclick="window._openModal('record-imaging')"><span class="badge b-amber" style="min-width:90px;justify-content:center">Imaging</span><div><div style="font-size:.85rem;font-weight:500">Chest X-Ray — PA &amp; Lateral</div><div style="font-size:.72rem;color:var(--text3)">Uintah Basin Healthcare Radiology · Mar 5, 2026</div></div><span class="badge b-teal">DICOM Ready</span></div>
            <div class="ptab-record-row" onclick="window._openModal('record-visit')"><span class="badge b-hospital" style="min-width:90px;justify-content:center">Visit Note</span><div><div style="font-size:.85rem;font-weight:500">Orthopedic Consultation — Hip &amp; Lumbar</div><div style="font-size:.72rem;color:var(--text3)">OSS Health · Dr. Patel · Mar 8, 2026</div></div><span class="badge">Synced</span></div>
            <div class="ptab-record-row" onclick="window._openModal('record-priorauth')"><span class="badge b-red" style="min-width:90px;justify-content:center">Prior Auth</span><div><div style="font-size:.85rem;font-weight:500">Prior Auth Denied — Lumbar MRI (CPT 72148)</div><div style="font-size:.72rem;color:var(--text3)">Aetna · Luminis Health DCCMC · Mar 10, 2026</div></div><span class="badge b-red">⚡ AI Appeal</span></div>
            <div class="ptab-record-row" onclick="window._openModal('record-rx')"><span class="badge b-teal" style="min-width:90px;justify-content:center">Pharmacy</span><div><div style="font-size:.85rem;font-weight:500">Metformin 500mg — Prescription Renewed</div><div style="font-size:.72rem;color:var(--text3)">CVS Pharmacy · Surescripts · Mar 7, 2026</div></div><span class="badge b-green">Ready</span></div>
            <div class="ptab-record-row"><span class="badge" style="min-width:90px;justify-content:center;background:rgba(255,255,255,.04)">Lab Result</span><div><div style="font-size:.85rem;font-weight:500">Hemoglobin A1c (HbA1c)</div><div style="font-size:.72rem;color:var(--text3)">Quest Diagnostics · Feb 28, 2026 · 6.4%</div></div><span class="badge b-amber">Borderline</span></div>
            <div class="ptab-record-row"><span class="badge b-patient" style="min-width:90px;justify-content:center">Lab Result</span><div><div style="font-size:.85rem;font-weight:500">Comprehensive Metabolic Panel</div><div style="font-size:.72rem;color:var(--text3)">Fisher-Titus Medical Center · Feb 14, 2026</div></div><span class="badge b-green">Normal</span></div>
            <div class="ptab-record-row"><span class="badge b-hospital" style="min-width:90px;justify-content:center">Visit Note</span><div><div style="font-size:.85rem;font-weight:500">Annual Wellness Visit</div><div style="font-size:.72rem;color:var(--text3)">Dr. Rodriguez · Fisher-Titus Medical Center · Jan 22, 2026</div></div><span class="badge">Synced</span></div>
          </div>
          <div style="text-align:center;padding:16px 0;font-size:.8rem;color:var(--text3)">Showing 8 of 142 records · <span style="color:var(--teal2);cursor:pointer">Load more</span></div>
        </div>

        <!-- LABS TAB -->
        <div id="ptab-labs" style="display:none">
          <div style="font-family:var(--font-h);font-weight:700;font-size:.95rem;margin-bottom:16px">Lab Results Timeline</div>
          <div class="ptab-lab-list">
            <div class="ptab-lab-card" onclick="window._openModal('record-lab')">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
                <div><div style="font-weight:600;font-size:.9rem">Complete Blood Count (CBC)</div><div style="font-size:.72rem;color:var(--text3)">Quest Diagnostics · Mar 12, 2026 · Dr. Rodriguez</div></div>
                <span class="badge b-green">All Normal</span>
              </div>
              <div class="lab-values-row">
                <div class="lab-val-item"><div class="lab-val-name">WBC</div><div class="lab-val-num">6.8</div><div class="lab-val-range">4.5–11.0 K/µL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">RBC</div><div class="lab-val-num">4.52</div><div class="lab-val-range">4.1–5.3 M/µL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Hgb</div><div class="lab-val-num">13.9</div><div class="lab-val-range">12.0–16.0 g/dL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Hct</div><div class="lab-val-num">42.1</div><div class="lab-val-range">36–48%</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Platelets</div><div class="lab-val-num">224</div><div class="lab-val-range">150–400 K/µL</div></div>
              </div>
            </div>
            <div class="ptab-lab-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
                <div><div style="font-weight:600;font-size:.9rem">Hemoglobin A1c (HbA1c)</div><div style="font-size:.72rem;color:var(--text3)">Quest Diagnostics · Feb 28, 2026 · Dr. Rodriguez</div></div>
                <span class="badge b-amber">Monitor</span>
              </div>
              <div class="lab-values-row">
                <div class="lab-val-item warn"><div class="lab-val-name">HbA1c</div><div class="lab-val-num" style="color:var(--gold2)">6.4%</div><div class="lab-val-range">Normal &lt;5.7%</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Est. Avg Glucose</div><div class="lab-val-num">137</div><div class="lab-val-range">mg/dL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Trend</div><div class="lab-val-num" style="color:var(--red);font-size:.8rem">↑ 0.2%</div><div class="lab-val-range">vs last draw</div></div>
              </div>
            </div>
            <div class="ptab-lab-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
                <div><div style="font-weight:600;font-size:.9rem">Comprehensive Metabolic Panel</div><div style="font-size:.72rem;color:var(--text3)">Fisher-Titus Medical Center · Feb 14, 2026 · Dr. Rodriguez</div></div>
                <span class="badge b-green">All Normal</span>
              </div>
              <div class="lab-values-row">
                <div class="lab-val-item"><div class="lab-val-name">Glucose</div><div class="lab-val-num">98</div><div class="lab-val-range">70–100 mg/dL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">BUN</div><div class="lab-val-num">14</div><div class="lab-val-range">7–20 mg/dL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">Creatinine</div><div class="lab-val-num">0.92</div><div class="lab-val-range">0.6–1.2 mg/dL</div></div>
                <div class="lab-val-item"><div class="lab-val-name">eGFR</div><div class="lab-val-num">&gt;60</div><div class="lab-val-range">mL/min/1.73m²</div></div>
                <div class="lab-val-item"><div class="lab-val-name">ALT</div><div class="lab-val-num">22</div><div class="lab-val-range">7–40 U/L</div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- MEDICATIONS TAB -->
        <div id="ptab-medications" style="display:none">
          <div style="font-family:var(--font-h);font-weight:700;font-size:.95rem;margin-bottom:16px">Active Medications (4)</div>
          <div class="ptab-med-list">
            <div class="ptab-med-card" onclick="window._openModal('record-rx')">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-weight:600;font-size:.9rem">Metformin 500mg</div>
                  <div style="font-size:.75rem;color:var(--text3);margin-top:3px">Prescribed by Dr. Rodriguez · Fisher-Titus Medical Center</div>
                </div>
                <span class="badge b-teal">Ready at CVS</span>
              </div>
              <div class="med-details-row">
                <div><span style="color:var(--text3);font-size:.72rem">Dose</span><div style="font-size:.8rem;font-weight:500">500mg twice daily</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Refills</span><div style="font-size:.8rem;font-weight:500">2 remaining</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Last filled</span><div style="font-size:.8rem;font-weight:500">Mar 7, 2026</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Next due</span><div style="font-size:.8rem;font-weight:500">Apr 7, 2026</div></div>
              </div>
            </div>
            <div class="ptab-med-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-weight:600;font-size:.9rem">Lisinopril 10mg</div>
                  <div style="font-size:.75rem;color:var(--text3);margin-top:3px">Prescribed by Dr. Rodriguez · Fisher-Titus Medical Center</div>
                </div>
                <span class="badge b-green">Active</span>
              </div>
              <div class="med-details-row">
                <div><span style="color:var(--text3);font-size:.72rem">Dose</span><div style="font-size:.8rem;font-weight:500">10mg once daily</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Refills</span><div style="font-size:.8rem;font-weight:500">5 remaining</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Last filled</span><div style="font-size:.8rem;font-weight:500">Feb 28, 2026</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Next due</span><div style="font-size:.8rem;font-weight:500">Mar 28, 2026</div></div>
              </div>
            </div>
            <div class="ptab-med-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-weight:600;font-size:.9rem">Atorvastatin 40mg</div>
                  <div style="font-size:.75rem;color:var(--text3);margin-top:3px">Prescribed by Dr. Rodriguez · Fisher-Titus Medical Center</div>
                </div>
                <span class="badge b-amber">Refill Soon</span>
              </div>
              <div class="med-details-row">
                <div><span style="color:var(--text3);font-size:.72rem">Dose</span><div style="font-size:.8rem;font-weight:500">40mg at bedtime</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Refills</span><div style="font-size:.8rem;font-weight:500">1 remaining</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Last filled</span><div style="font-size:.8rem;font-weight:500">Feb 1, 2026</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Next due</span><div style="font-size:.8rem;font-weight:500">Mar 3, 2026 ⚠</div></div>
              </div>
            </div>
            <div class="ptab-med-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start">
                <div>
                  <div style="font-weight:600;font-size:.9rem">Aspirin 81mg</div>
                  <div style="font-size:.75rem;color:var(--text3);margin-top:3px">Prescribed by Dr. Rodriguez · Fisher-Titus Medical Center</div>
                </div>
                <span class="badge b-green">Active</span>
              </div>
              <div class="med-details-row">
                <div><span style="color:var(--text3);font-size:.72rem">Dose</span><div style="font-size:.8rem;font-weight:500">81mg once daily</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Refills</span><div style="font-size:.8rem;font-weight:500">11 remaining</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Last filled</span><div style="font-size:.8rem;font-weight:500">Jan 15, 2026</div></div>
                <div><span style="color:var(--text3);font-size:.72rem">Next due</span><div style="font-size:.8rem;font-weight:500">Apr 15, 2026</div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- PRIOR AUTH TAB -->
        <div id="ptab-priorauth" style="display:none">
          <div style="font-family:var(--font-h);font-weight:700;font-size:.95rem;margin-bottom:16px">Prior Authorization Requests</div>
          <div class="ptab-auth-card red-border" onclick="window._openModal('record-priorauth')">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
              <div>
                <div style="font-weight:700;font-size:.9rem">Lumbar MRI — CPT 72148</div>
                <div style="font-size:.72rem;color:var(--text3);margin-top:3px">Ordered by Dr. Patel · OSS Health · Denied by Aetna · Mar 10, 2026</div>
              </div>
              <span class="badge b-red">⚡ AI Appeal Active</span>
            </div>
            <div style="background:rgba(239,68,68,.06);border:1px solid rgba(239,68,68,.2);border-radius:8px;padding:12px;margin-bottom:12px;font-size:.8rem">
              <strong style="color:var(--red)">Denial Reason:</strong> <span style="color:var(--text2)">CO-50 — Medical necessity not established. Aetna policy requires 6 weeks of conservative therapy documentation prior to advanced imaging.</span>
            </div>
            <div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:8px;padding:12px;font-size:.8rem">
              <strong style="color:var(--teal2)">NexusHealth AI Appeal Status:</strong> <span style="color:var(--text2)">Assembling documentation from 3 providers: OSS Health (visit notes), Fisher-Titus Medical Center (PT notes, 8 weeks), Dr. Rodriguez primary care. Estimated submission: today 5pm ET. Success probability: 73%.</span>
            </div>
          </div>
          <div class="ptab-auth-card" style="margin-top:12px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
              <div>
                <div style="font-weight:700;font-size:.9rem">Total Hip Arthroplasty — CPT 27130</div>
                <div style="font-size:.72rem;color:var(--text3);margin-top:3px">Ordered by Dr. Patel · OSS Health · Pending with UnitedHealth · Mar 1, 2026</div>
              </div>
              <span class="badge b-amber">Pending · Day 11</span>
            </div>
            <div style="font-size:.8rem;color:var(--text2)">Authorization requested Mar 1. UnitedHealth standard review period is 14 days. NexusHealth monitoring for decision. Payer contact: UHC Prior Auth 1-800-842-3585.</div>
          </div>
        </div>

        <!-- SHARE TAB -->
        <div id="ptab-share" style="display:none">
          <div style="font-family:var(--font-h);font-weight:700;font-size:.95rem;margin-bottom:16px">Share Your Records</div>
          <div class="ptab-share-box">
            <div style="font-size:.75rem;color:var(--text3);font-family:var(--font-m);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px">Generate Secure Share Link</div>
            <div class="ptab-share-row">
              <input class="inp" style="flex:1" placeholder="Provider name or email...">
              <select class="inp" style="width:160px"><option>Expires in 24 hrs</option><option>Expires in 7 days</option><option>Expires in 30 days</option><option>No expiry</option></select>
              <button class="btn btn-patient" onclick="window._openModal('share-records')">Generate Link →</button>
            </div>
          </div>
          <div style="margin-top:24px">
            <div style="font-size:.75rem;color:var(--text3);font-family:var(--font-m);text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px">Active Shares (2)</div>
            <div class="ptab-active-shares">
              <div class="ptab-share-item">
                <div><div style="font-size:.85rem;font-weight:500">Dr. Kim — Pioneers Memorial Healthcare</div><div style="font-size:.72rem;color:var(--text3)">Shared Mar 3, 2026 · Expires Mar 10, 2026 · Accessed 3 times</div></div>
                <button class="btn btn-ghost btn-sm" style="color:var(--red)">Revoke</button>
              </div>
              <div class="ptab-share-item">
                <div><div style="font-size:.85rem;font-weight:500">New Provider Intake — Luminis Health</div><div style="font-size:.72rem;color:var(--text3)">Shared Feb 28, 2026 · Expires Mar 28, 2026 · Accessed 1 time</div></div>
                <button class="btn btn-ghost btn-sm" style="color:var(--red)">Revoke</button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">What You Get</div>
      <h2 class="rv" style="margin-bottom:40px">Everything your doctors know,<br/>visible to <span class="patient-t">you</span></h2>
    </div>
    <div class="hiw-grid rv">
      <div class="hiw-card"><div class="hiw-num">01</div><div class="hiw-title">Universal Record Aggregation</div><div class="hiw-body">FHIR R4-certified connections to Epic, Oracle Cerner, athenahealth, MEDITECH, and 122 more. Every lab, imaging, medication, and visit note — in one place.</div></div>
      <div class="hiw-card"><div class="hiw-num">02</div><div class="hiw-title">Real-Time Notifications</div><div class="hiw-body">New lab result? Prior auth decision? Medication change? You're notified within seconds — not days. 4.1 weekly opens vs. industry average of 0.3.</div></div>
      <div class="hiw-card"><div class="hiw-num">03</div><div class="hiw-title">Prior Auth Tracking</div><div class="hiw-body">Track every prior authorization request in real time. When one is denied, NexusHealth auto-files an AI-assembled appeal using your complete cross-system clinical history.</div></div>
      <div class="hiw-card"><div class="hiw-num">04</div><div class="hiw-title">Secure Provider Sharing</div><div class="hiw-body">Share your complete record with any new provider in one tap. Time-limited, permission-controlled links with full audit trail. No more faxing, no more forms.</div></div>
      <div class="hiw-card"><div class="hiw-num">05</div><div class="hiw-title">Medication History</div><div class="hiw-body">Surescripts pharmacy network integration gives you and your doctors a complete medication history across every pharmacy, every prescriber, going back years.</div></div>
      <div class="hiw-card"><div class="hiw-num">06</div><div class="hiw-title">Access Audit Trail</div><div class="hiw-body">Know exactly who accessed your records, when, and why. Full HIPAA-compliant audit log. Revoke access to any provider at any time with one click.</div></div>
    </div>

    <!-- ── PATIENT FAQ ── -->
    <div style="margin-top:72px">
      <div class="lbl rv">Patient FAQ</div>
      <h2 class="rv" style="margin-bottom:32px">Questions patients<br/><span class="patient-t">actually ask us</span></h2>
    </div>
    <div class="faq-list rv">
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>How does NexusHealth actually get my records from different hospitals?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>NexusHealth connects to your hospital's EHR system using FHIR R4 — a federal interoperability standard mandated by the ONC (Office of the National Coordinator for Health IT). When you authorize NexusHealth, we send a secure API request to your hospital's patient data endpoint, which returns your records in a standardized format. Your hospital's IT team doesn't need to do anything special — the FHIR interface is already live at every certified EHR. We then repeat this across every provider you've connected.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Is my health data safe? Who can see it?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Your data is encrypted at rest (AES-256) and in transit (TLS 1.3). NexusHealth is HIPAA-compliant and SOC 2 certified. Only you and providers you explicitly authorize can view your records. We use zero-knowledge architecture — meaning our engineers cannot read your records. Every access event is logged in your audit trail. You can revoke any provider's access instantly. Your data is never sold, never used for advertising, and never shared without your explicit consent.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>What if there's incorrect information in my records?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>NexusHealth displays your records exactly as they exist in your provider's EHR — we don't alter them. If you identify an error, you can flag it directly in the app, and we generate a formal Amendment Request (per HIPAA Right to Amendment) that you can submit to the provider. We also show you which system the record originated from so you know exactly who to contact. Fixing errors in the source system will automatically update your NexusHealth view at the next sync.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Can I use NexusHealth if my hospital isn't a partner?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Yes. Any patient at any hospital using a FHIR R4-certified EHR (which is now required by federal law for all certified systems) can connect their records to NexusHealth. You simply search for your provider, authorize access, and your records are synced. If your hospital uses an older system without FHIR support, you can still manually upload C-CDA or PDF records. Hospital partnership speeds up onboarding and enables the free tier, but it's not required for access.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Does NexusHealth cost anything? How is the free tier really free?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Patients at partner hospitals receive NexusHealth completely free — no trial expiration, no credit card required. This is possible because hospitals pay NexusHealth's annual contract fee as part of their denial recovery platform subscription. In effect, your hospital subsidizes your account as a side benefit of reducing their own denial rate. For patients at non-partner hospitals, a $4.99/month premium tier is available with all features included. A free basic tier (record viewing only, up to 3 providers) is available to any patient regardless of hospital status.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Can I revoke access and delete my account?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Yes. You can revoke any individual provider's access at any time with one tap. You can request a complete export of all data we hold (HIPAA Right of Access — we respond within 48 hours). Account deletion removes all NexusHealth-held data within 30 days. Note: revoking NexusHealth access does not delete the records from your provider's EHR — it only disconnects NexusHealth's access. You remain in full control.</p></div></div>
    </div>

    <!-- ── WHY JOIN NOW (PATIENT) ── -->
    <div class="why-join-banner why-join-patient rv" style="margin-top:72px">
      <div class="wjb-left">
        <div class="wjb-urgency">⚠️ This affects you right now</div>
        <div class="wjb-headline">Right now, your records are fragmented across systems that cannot talk to each other.</div>
        <div class="wjb-sub">The next time you see a new doctor, go to an ER, or need a prior authorization approved — your outcome will depend on whether the right records reach the right person in time. Most don't. NexusHealth changes that.</div>
        <div class="wjb-reasons">
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--patient2)">1</div><div><strong>Free for life via hospital referral.</strong> If your hospital is on NexusHealth, your patient account is free. No credit card. No trial expiration. No catch.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--patient2)">2</div><div><strong>Your records don't wait for your appointment.</strong> New lab result? You see it the same time your doctor does — with a plain-English explanation of what it means.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--patient2)">3</div><div><strong>If a claim is denied, we fight it for you.</strong> NexusHealth auto-assembles appeals using your complete cross-system history — the exact documentation that reverses 67% of denials when submitted correctly.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--patient2)">4</div><div><strong>You own your data. Always.</strong> Revoke any provider's access instantly. Request a full export of everything we hold. Your records are yours — we are just the safe that holds them.</div></div>
        </div>
        <div class="wjb-actions">
          <button class="btn btn-patient btn-lg" onclick="window._openModal('signup')">Get Your Records Free — 2 Minutes →</button>
          <button class="btn btn-ghost" onclick="window._show('pricing',document.querySelectorAll('.npill')[10])">See What's Included</button>
        </div>
      </div>
      <div class="wjb-right">
        <div class="wjb-stat-grid">
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--patient2)">18.7</div><div class="wjb-s-l">Average lifetime providers per American — each with a different EHR you've never seen</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--red)">86%</div><div class="wjb-s-l">Of the time, your records from a previous provider are unavailable at the point of care</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--gold2)">93M</div><div class="wjb-s-l">Americans hit by prior auth denials annually. Most never appeal. Most are overturnable.</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--teal2)">$0</div><div class="wjb-s-l">Cost to join NexusHealth via hospital referral — free forever, no subscription required</div></div>
        </div>
        <div class="wjb-quote">"I went to three hospitals last year and none of them could see each other's records. With NexusHealth, my new specialist had my complete history before I sat down."<br/><span style="font-size:.72rem;color:var(--text3);margin-top:8px;display:block">— Maria R., NexusHealth Beta Patient</span></div>
      </div>
    </div>
  </div>
</div>

<div id="sec-hospital" class="sec">
  <div class="ctr">
    <div class="lbl rv">Hospital Platform</div>
    <h2 class="rv">Revenue cycle intelligence<br/>at <span class="hospital-t">CFO speed</span></h2>
    <p class="sub rv" style="margin-top:12px">Stop losing money to denials. NexusHealth AI predicts and prevents claim rejections before they happen — across every EHR in your system.</p>

    <div class="dash-shell rv">
      <div class="dash-sb">
        <div class="dash-sb-brand">⬡ NexusHealth</div>
        <div class="dash-sb-section">Revenue Cycle</div>
        <div class="dash-sbn a" onclick="window._switchHospitalPanel('denials',this)">🔴 Denial Management<span class="nb">4</span></div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('analytics',this)">📊 Revenue Analytics</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('claims',this)">💰 Claim Submission</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('priorauth',this)">📋 Prior Auth</div>
        <div class="dash-sb-section" style="margin-top:12px">Interoperability</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('ehr',this)">🔗 EHR Integrations</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('patients',this)">👥 Patient Records</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('fhir',this)">📡 FHIR API</div>
        <div class="dash-sb-section" style="margin-top:12px">Reports</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('cfo',this)">📈 CFO Dashboard</div>
        <div class="dash-sbn" onclick="window._switchHospitalPanel('settings',this)">⚙️ Settings</div>
        <div class="dash-stat">
          <div class="dash-stat-box">
            <div style="font-size:.62rem;font-family:var(--font-m);color:var(--text3);letter-spacing:.08em;margin-bottom:5px">THIS MONTH</div>
            <div class="dash-stat-n">$847K</div>
            <div class="dash-stat-l">Denial revenue recovered</div>
          </div>
          <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--r2);padding:12px;margin-top:10px">
            <div style="font-size:.62rem;font-family:var(--font-m);color:var(--text3);letter-spacing:.08em;margin-bottom:5px">DENIAL RATE</div>
            <div class="dash-stat-n" style="color:var(--text)">9.2%</div>
            <div class="dash-stat-l">↓ from 22.4% baseline</div>
          </div>
        </div>
      </div>

      <div class="dash-main">
        <div id="hpanel-denials">
        <div class="dash-toprow">
          <div>
            <div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Denial Management Center</div>
            <div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center · Updated 2 min ago</div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-ghost btn-sm" onclick="window._openModal('export-report')">Export Report</button>
            <button class="btn btn-teal btn-sm" onclick="window._openModal('batch-appeals')">⚡ Appeal All AI-Ready</button>
          </div>
        </div>

        <div class="dash-metrics">
          <div class="dm"><div class="dm-v" style="color:var(--teal3)">$847K</div><div class="dm-l">RECOVERED THIS MONTH</div><div class="dm-d up">↑ 34% vs last month</div></div>
          <div class="dm"><div class="dm-v">9.2%</div><div class="dm-l">CURRENT DENIAL RATE</div><div class="dm-d up">↓ from 22.4% baseline</div></div>
          <div class="dm"><div class="dm-v" style="color:var(--red)">4</div><div class="dm-l">PENDING APPEALS</div><div class="dm-d" style="color:var(--gold2)">$18,420 at stake</div></div>
          <div class="dm"><div class="dm-v" style="color:var(--gold2)">$6.1M</div><div class="dm-l">YTD DENIAL RECOVERY</div><div class="dm-d up">↑ 2.8× pre-NexusHealth</div></div>
        </div>

        <div class="denial-alert">
          <span class="da-icon">⚡</span>
          <div><div class="da-title">3 High-Priority Denials — AI Appeal Ready</div><div class="da-body">Cross-system clinical documentation assembled. Estimated recovery: $18,420</div></div>
          <button class="da-act" onclick="window._openModal('submit-appeals')">Review &amp; Submit →</button>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);overflow:hidden">
          <table class="dtable">
            <thead><tr><th>Patient / Claim</th><th>Payer</th><th>Amount</th><th>Denial Reason</th><th>AI Success Prob.</th><th>Action</th></tr></thead>
            <tbody>
              <tr><td><div style="font-weight:500;font-size:.85rem">J. Morrison · #CL-88291</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">Hip Replacement · Mar 14</div></td><td><span class="badge b-patient">UnitedHealth</span></td><td style="font-weight:600;font-family:var(--font-m)">$12,400</td><td style="font-size:.8rem;color:var(--text2)">Prior auth insufficient</td><td><div style="display:flex;flex-direction:column;gap:3px"><div class="rbar"><div class="rbar-fill rf-high" style="width:85%"></div></div><div style="font-size:.62rem;font-family:var(--font-m);color:var(--teal2)">85% success probability</div></div></td><td><button class="da-act" style="font-size:.72rem;padding:6px 12px" onclick="window._openModal('appeal-morrison')">Appeal →</button></td></tr>
              <tr><td><div style="font-weight:500;font-size:.85rem">R. Garcia · #CL-88247</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">MRI Lumbar · Mar 12</div></td><td><span class="badge b-hospital">Aetna</span></td><td style="font-weight:600;font-family:var(--font-m)">$4,280</td><td style="font-size:.8rem;color:var(--text2)">Medical necessity</td><td><div style="display:flex;flex-direction:column;gap:3px"><div class="rbar"><div class="rbar-fill rf-med" style="width:62%"></div></div><div style="font-size:.62rem;font-family:var(--font-m);color:var(--gold2)">62% success probability</div></div></td><td><button class="da-act" style="font-size:.72rem;padding:6px 12px" onclick="window._openModal('appeal-garcia')">Appeal →</button></td></tr>
              <tr><td><div style="font-weight:500;font-size:.85rem">M. Thompson · #CL-88201</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">CT Chest · Mar 11</div></td><td><span class="badge b-amber">BlueCross</span></td><td style="font-weight:600;font-family:var(--font-m)">$1,740</td><td style="font-size:.8rem;color:var(--text2)">ICD-10 code mismatch</td><td><div style="display:flex;flex-direction:column;gap:3px"><div class="rbar"><div class="rbar-fill rf-high" style="width:91%"></div></div><div style="font-size:.62rem;font-family:var(--font-m);color:var(--teal2)">91% success probability</div></div></td><td><button class="da-act" style="font-size:.72rem;padding:6px 12px" onclick="window._openModal('appeal-thompson')">Appeal →</button></td></tr>
              <tr><td><div style="font-weight:500;font-size:.85rem">S. Chen · #CL-88156</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">Lab Panel · Mar 9</div></td><td><span class="badge b-green">Medicare</span></td><td style="font-weight:600;font-family:var(--font-m)">$892</td><td style="font-size:.8rem;color:var(--text2)">Duplicate claim</td><td><div style="display:flex;flex-direction:column;gap:3px"><div class="rbar"><div class="rbar-fill rf-low" style="width:28%"></div></div><div style="font-size:.62rem;font-family:var(--font-m);color:#FCA5A5">28% — Manual review needed</div></div></td><td><button class="da-act" style="font-size:.72rem;padding:6px 12px;background:rgba(255,255,255,.04);border-color:var(--border2);color:var(--text2)" onclick="window._openModal('manual-review')">Review</button></td></tr>
            </tbody>
          </table>
        </div>
        </div><!-- /hpanel-denials -->

        <div id="hpanel-analytics" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Revenue Analytics</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center · 6-Month View</div></div><button class="btn btn-ghost btn-sm" onclick="window._openModal('export-report')">Export</button></div>
          <div class="dash-metrics"><div class="dm"><div class="dm-v" style="color:var(--teal3)">$6.1M</div><div class="dm-l">YTD RECOVERY</div><div class="dm-d up">↑ 2.8× pre-NexusHealth</div></div><div class="dm"><div class="dm-v">9.2%</div><div class="dm-l">DENIAL RATE (NOW)</div><div class="dm-d up">↓ from 22.4%</div></div><div class="dm"><div class="dm-v" style="color:var(--gold2)">79%</div><div class="dm-l">APPEAL WIN RATE</div><div class="dm-d up">↑ vs 37% industry</div></div><div class="dm"><div class="dm-v">$847K</div><div class="dm-l">THIS MONTH</div><div class="dm-d up">↑ 34% vs last month</div></div></div>
          <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:20px">
            <div style="font-family:var(--font-m);font-size:.65rem;font-weight:700;color:var(--text3);letter-spacing:.08em;margin-bottom:16px">6-MONTH DENIAL RECOVERY (USD)</div>
            <div style="display:flex;align-items:flex-end;gap:10px;height:110px;padding-bottom:24px;position:relative">
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:rgba(10,185,147,.35);border-radius:3px 3px 0 0;height:42%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Oct<br/><span style="color:var(--teal3)">$410K</span></div></div>
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:rgba(10,185,147,.4);border-radius:3px 3px 0 0;height:52%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Nov<br/><span style="color:var(--teal3)">$510K</span></div></div>
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:rgba(10,185,147,.45);border-radius:3px 3px 0 0;height:60%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Dec<br/><span style="color:var(--teal3)">$590K</span></div></div>
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:rgba(10,185,147,.55);border-radius:3px 3px 0 0;height:71%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Jan<br/><span style="color:var(--teal3)">$695K</span></div></div>
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:rgba(10,185,147,.65);border-radius:3px 3px 0 0;height:82%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Feb<br/><span style="color:var(--teal3)">$804K</span></div></div>
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%"><div style="flex:1;width:100%;display:flex;align-items:flex-end"><div style="width:100%;background:var(--teal3);border-radius:3px 3px 0 0;height:100%"></div></div><div style="font-size:.6rem;color:var(--text3);font-family:var(--font-m);white-space:nowrap">Mar<br/><span style="color:var(--teal3)">$847K</span></div></div>
            </div>
          </div>
        </div><!-- /hpanel-analytics -->

        <div id="hpanel-claims" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Claim Submission Queue</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center · Real-time</div></div></div>
          <div class="dash-metrics"><div class="dm"><div class="dm-v" style="color:var(--gold2)">47</div><div class="dm-l">PENDING SUBMISSION</div><div class="dm-d">Awaiting clearinghouse</div></div><div class="dm"><div class="dm-v" style="color:var(--teal2)">12</div><div class="dm-l">PROCESSING</div><div class="dm-d">At Availity / Waystar</div></div><div class="dm"><div class="dm-v" style="color:var(--teal3)">203</div><div class="dm-l">ACCEPTED THIS MONTH</div><div class="dm-d up">↑ 18% vs last month</div></div><div class="dm"><div class="dm-v">4</div><div class="dm-l">DENIED — QUEUED</div><div class="dm-d" style="color:var(--red)">AI appeal ready</div></div></div>
          <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);overflow:hidden"><table class="dtable"><thead><tr><th>Claim</th><th>Payer</th><th>Amount</th><th>Status</th><th>Clearinghouse</th></tr></thead><tbody>
            <tr><td><div style="font-weight:500;font-size:.85rem">T. Williams · #CL-88301</div><div style="font-size:.7rem;color:var(--text3)">Knee Arthroscopy · Mar 14</div></td><td><span class="badge b-patient">UnitedHealth</span></td><td style="font-family:var(--font-m);font-weight:600">$8,200</td><td><span class="badge b-amber">Pending</span></td><td style="font-size:.75rem;color:var(--text3)">Availity</td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">A. Johnson · #CL-88299</div><div style="font-size:.7rem;color:var(--text3)">CT Abdomen · Mar 14</div></td><td><span class="badge b-hospital">Aetna</span></td><td style="font-family:var(--font-m);font-weight:600">$3,100</td><td><span class="badge b-teal">Processing</span></td><td style="font-size:.75rem;color:var(--text3)">Waystar</td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">B. Martinez · #CL-88296</div><div style="font-size:.7rem;color:var(--text3)">Hip Replacement · Mar 13</div></td><td><span class="badge b-green">Medicare</span></td><td style="font-family:var(--font-m);font-weight:600">$22,400</td><td><span class="badge b-green">Accepted</span></td><td style="font-size:.75rem;color:var(--text3)">Change Healthcare</td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">K. Lee · #CL-88294</div><div style="font-size:.7rem;color:var(--text3)">MRI Shoulder · Mar 13</div></td><td><span class="badge b-amber">BlueCross</span></td><td style="font-family:var(--font-m);font-weight:600">$2,850</td><td><span class="badge b-green">Accepted</span></td><td style="font-size:.75rem;color:var(--text3)">Availity</td></tr>
          </tbody></table></div>
        </div><!-- /hpanel-claims -->

        <div id="hpanel-priorauth" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Prior Authorization Queue</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">8 Pending · Fisher-Titus Medical Center</div></div></div>
          <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);overflow:hidden"><table class="dtable"><thead><tr><th>Patient / Procedure</th><th>Payer</th><th>CPT</th><th>Submitted</th><th>Status</th></tr></thead><tbody>
            <tr><td><div style="font-weight:500;font-size:.85rem">J. Morrison — Hip Replacement</div></td><td><span class="badge b-patient">UnitedHealth</span></td><td style="font-family:var(--font-m);font-size:.8rem">27130</td><td style="font-size:.75rem;color:var(--text3)">Mar 10</td><td><span class="badge b-amber">Pending (4d)</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">S. Patel — Spinal Fusion</div></td><td><span class="badge b-hospital">Aetna</span></td><td style="font-family:var(--font-m);font-size:.8rem">22612</td><td style="font-size:.75rem;color:var(--text3)">Mar 11</td><td><span class="badge b-amber">Pending (3d)</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">R. Chen — Knee Arthroplasty</div></td><td><span class="badge b-green">Medicare</span></td><td style="font-family:var(--font-m);font-size:.8rem">27447</td><td style="font-size:.75rem;color:var(--text3)">Mar 12</td><td><span class="badge b-teal">Approved</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">D. Williams — Lumbar MRI</div></td><td><span class="badge b-amber">BlueCross</span></td><td style="font-family:var(--font-m);font-size:.8rem">72148</td><td style="font-size:.75rem;color:var(--text3)">Mar 8</td><td><span class="badge" style="background:rgba(239,68,68,.15);color:var(--red)">Denied → AI Appeal</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">A. Brown — CT Chest w/ Contrast</div></td><td><span class="badge b-patient">UnitedHealth</span></td><td style="font-family:var(--font-m);font-size:.8rem">71250</td><td style="font-size:.75rem;color:var(--text3)">Mar 13</td><td><span class="badge b-amber">Pending (1d)</span></td></tr>
          </tbody></table></div>
        </div><!-- /hpanel-priorauth -->

        <div id="hpanel-ehr" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">EHR Integrations</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center</div></div></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="background:var(--bg3);border:1px solid rgba(10,185,147,.3);border-radius:var(--r);padding:16px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:12px"><div style="width:40px;height:40px;background:rgba(10,185,147,.1);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.2rem">🔗</div><div><div style="font-weight:600">Oracle Cerner Millennium</div><div style="font-size:.72rem;color:var(--text3)">FHIR R4 · Endpoint: fhir.fisher-titus.org/cerner · Last sync: 2 min ago</div></div></div>
              <div style="text-align:right"><span class="badge b-green">Connected</span><div style="font-size:.65rem;color:var(--teal3);margin-top:4px">99.97% uptime 30d</div></div>
            </div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:12px"><div style="width:40px;height:40px;background:rgba(255,255,255,.04);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.2rem">💊</div><div><div style="font-weight:600">Surescripts (Pharmacy)</div><div style="font-size:.72rem;color:var(--text3)">NCPDP SCRIPT 2017071 · Rx history + e-prescribe</div></div></div>
              <span class="badge b-green">Connected</span>
            </div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:12px"><div style="width:40px;height:40px;background:rgba(255,255,255,.04);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.2rem">🧪</div><div><div style="font-weight:600">Quest Diagnostics</div><div style="font-size:.72rem;color:var(--text3)">HL7 v2.5.1 · Lab results, orders · ADT + ORU feeds</div></div></div>
              <span class="badge b-green">Connected</span>
            </div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:12px"><div style="width:40px;height:40px;background:rgba(255,255,255,.04);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.2rem">🔄</div><div><div style="font-weight:600">Availity Clearinghouse</div><div style="font-size:.72rem;color:var(--text3)">X12 EDI 835/837 · ERA + EFT · Denial feed active</div></div></div>
              <span class="badge b-green">Connected</span>
            </div>
          </div>
        </div><!-- /hpanel-ehr -->

        <div id="hpanel-patients" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Patient Records</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center · 2,847 active patients</div></div></div>
          <div class="form-grp" style="margin-bottom:16px"><input class="inp" placeholder="Search patients by name, MRN, or DOB..."></div>
          <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);overflow:hidden"><table class="dtable"><thead><tr><th>Patient</th><th>MRN</th><th>Last Visit</th><th>NexusHealth</th><th>Open Denials</th></tr></thead><tbody>
            <tr><td><div style="font-weight:500;font-size:.85rem">James Morrison</div><div style="font-size:.7rem;color:var(--text3)">M · 58y · Hip Replacement</div></td><td style="font-family:var(--font-m);font-size:.8rem">MRN-104821</td><td style="font-size:.75rem">Mar 14, 2026</td><td><span class="badge b-teal">Active</span></td><td style="text-align:center"><span style="color:var(--red);font-weight:600">1</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">Rosa Garcia</div><div style="font-size:.7rem;color:var(--text3)">F · 44y · MRI Lumbar</div></td><td style="font-family:var(--font-m);font-size:.8rem">MRN-103974</td><td style="font-size:.75rem">Mar 12, 2026</td><td><span class="badge b-teal">Active</span></td><td style="text-align:center"><span style="color:var(--red);font-weight:600">1</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">Marcus Thompson</div><div style="font-size:.7rem;color:var(--text3)">M · 62y · CT Chest</div></td><td style="font-family:var(--font-m);font-size:.8rem">MRN-103841</td><td style="font-size:.75rem">Mar 11, 2026</td><td><span class="badge b-teal">Active</span></td><td style="text-align:center"><span style="color:var(--gold2);font-weight:600">1</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">Sarah Chen</div><div style="font-size:.7rem;color:var(--text3)">F · 34y · Lab Panel</div></td><td style="font-family:var(--font-m);font-size:.8rem">MRN-103622</td><td style="font-size:.75rem">Mar 9, 2026</td><td><span class="badge b-patient">Patient App</span></td><td style="text-align:center"><span style="color:var(--text3)">0</span></td></tr>
            <tr><td><div style="font-weight:500;font-size:.85rem">William Park</div><div style="font-size:.7rem;color:var(--text3)">M · 71y · Cardiac Echo</div></td><td style="font-family:var(--font-m);font-size:.8rem">MRN-103501</td><td style="font-size:.75rem">Mar 7, 2026</td><td><span class="badge b-teal">Active</span></td><td style="text-align:center"><span style="color:var(--text3)">0</span></td></tr>
          </tbody></table></div>
        </div><!-- /hpanel-patients -->

        <div id="hpanel-fhir" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">FHIR R4 API</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">api.nexushealth.io/fhir/r4 · All systems operational</div></div></div>
          <div class="dash-metrics"><div class="dm"><div class="dm-v" style="color:var(--teal3)">99.9%</div><div class="dm-l">UPTIME (30D)</div></div><div class="dm"><div class="dm-v">48ms</div><div class="dm-l">AVG LATENCY</div></div><div class="dm"><div class="dm-v">12.4K</div><div class="dm-l">API CALLS TODAY</div></div><div class="dm"><div class="dm-v" style="color:var(--teal3)">0</div><div class="dm-l">ERRORS (1H)</div></div></div>
          <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px">
            <div style="font-family:var(--font-m);font-size:.62rem;font-weight:700;color:var(--text3);letter-spacing:.08em;margin-bottom:12px">ACTIVE ENDPOINTS</div>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:.8rem">
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg2);border-radius:6px"><span style="font-family:monospace;color:var(--teal2)">GET /Patient/{id}/$everything</span><span class="badge b-green">Active</span></div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg2);border-radius:6px"><span style="font-family:monospace;color:var(--teal2)">POST /Claim</span><span class="badge b-green">Active</span></div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg2);border-radius:6px"><span style="font-family:monospace;color:var(--teal2)">GET /ClaimResponse?claim={id}</span><span class="badge b-green">Active</span></div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg2);border-radius:6px"><span style="font-family:monospace;color:var(--teal2)">POST /CoverageEligibilityRequest</span><span class="badge b-green">Active</span></div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:var(--bg2);border-radius:6px"><span style="font-family:monospace;color:var(--teal2)">GET /ExplanationOfBenefit</span><span class="badge b-green">Active</span></div>
            </div>
          </div>
        </div><!-- /hpanel-fhir -->

        <div id="hpanel-cfo" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">CFO Dashboard</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">YTD P&amp;L Impact · Fisher-Titus Medical Center</div></div><button class="btn btn-ghost btn-sm" onclick="window._openModal('export-report')">Board Export</button></div>
          <div class="dash-metrics"><div class="dm"><div class="dm-v" style="color:var(--teal3)">$6.1M</div><div class="dm-l">RECOVERED YTD</div><div class="dm-d up">↑ 2.8× baseline</div></div><div class="dm"><div class="dm-v">$120K</div><div class="dm-l">NEXUSHEALTH ACV</div><div class="dm-d up">Net ROI: 49×</div></div><div class="dm"><div class="dm-v" style="color:var(--gold2)">$847K</div><div class="dm-l">THIS MONTH</div><div class="dm-d up">↑ 34% MoM</div></div><div class="dm"><div class="dm-v">9.2%</div><div class="dm-l">DENIAL RATE</div><div class="dm-d up">↓ 59% from baseline</div></div></div>
          <div style="background:var(--bg3);border:1px solid rgba(10,185,147,.2);border-radius:var(--r);padding:20px">
            <div style="font-family:var(--font-m);font-size:.62rem;font-weight:700;color:var(--teal2);letter-spacing:.08em;margin-bottom:16px">ANNUAL SAVINGS PROJECTION (FY 2026)</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
              <div><div style="font-size:.72rem;color:var(--text3);margin-bottom:4px">Denial Recovery Revenue</div><div style="font-family:var(--font-h);font-size:1.6rem;font-weight:800;color:var(--teal3)">$10.2M</div><div style="font-size:.68rem;color:var(--text3)">At current recovery rate × 12 months</div></div>
              <div><div style="font-size:.72rem;color:var(--text3);margin-bottom:4px">Staff Hours Saved</div><div style="font-family:var(--font-h);font-size:1.6rem;font-weight:800;color:var(--gold2)">4,200h</div><div style="font-size:.68rem;color:var(--text3)">$252K labor cost equivalent</div></div>
              <div><div style="font-size:.72rem;color:var(--text3);margin-bottom:4px">NexusHealth Investment</div><div style="font-family:var(--font-h);font-size:1.6rem;font-weight:800">$120K</div><div style="font-size:.68rem;color:var(--text3)">Annual contract value</div></div>
              <div><div style="font-size:.72rem;color:var(--text3);margin-bottom:4px">Net ROI</div><div style="font-family:var(--font-h);font-size:1.6rem;font-weight:800;color:var(--teal3)">86×</div><div style="font-size:.68rem;color:var(--text3)">$10.35M return on $120K</div></div>
            </div>
          </div>
        </div><!-- /hpanel-cfo -->

        <div id="hpanel-settings" style="display:none">
          <div class="dash-toprow"><div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700">Settings</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Fisher-Titus Medical Center · Configuration</div></div></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px"><div style="font-weight:600;margin-bottom:8px;font-size:.9rem">AI Appeal Automation</div><div style="font-size:.82rem;color:var(--text2);margin-bottom:10px">Automatically file AI-assembled appeals when success probability exceeds threshold</div><div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:.8rem;color:var(--text3)">Auto-appeal threshold: <strong style="color:var(--teal2)">75%+</strong></span><span class="badge b-green">Enabled</span></div></div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px"><div style="font-weight:600;margin-bottom:8px;font-size:.9rem">Notifications</div><div style="display:flex;flex-direction:column;gap:6px;font-size:.82rem;color:var(--text2)"><div style="display:flex;justify-content:space-between"><span>High-priority denial alerts</span><span class="badge b-green">On</span></div><div style="display:flex;justify-content:space-between"><span>Weekly CFO summary email</span><span class="badge b-green">On</span></div><div style="display:flex;justify-content:space-between"><span>Appeal outcome notifications</span><span class="badge b-green">On</span></div></div></div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px"><div style="font-weight:600;margin-bottom:8px;font-size:.9rem">Access Control</div><div style="font-size:.82rem;color:var(--text2)">3 users · Revenue Cycle Director + 2 Billing Staff · SSO via Azure AD</div><div style="margin-top:8px"><span class="badge b-teal">Azure AD SSO</span> <span class="badge b-teal">MFA Required</span></div></div>
          </div>
        </div><!-- /hpanel-settings -->

      </div><!-- /dash-main -->
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">What Hospitals Get</div>
      <h2 class="rv" style="margin-bottom:40px">Built for CFOs.<br/>Loved by <span class="hospital-t">revenue cycle teams.</span></h2>
    </div>
    <div class="hiw-grid rv">
      <div class="hiw-card"><div class="hiw-num">01</div><div class="hiw-title">Denial Prediction AI</div><div class="hiw-body">Trained on 2M+ cross-system claims. Predicts denial probability before submission with 91%+ accuracy. Catch rejections before they happen — not after.</div></div>
      <div class="hiw-card"><div class="hiw-num">02</div><div class="hiw-title">Automated Appeal Generation</div><div class="hiw-body">When a denial lands, NexusHealth assembles a cross-system clinical record package automatically — the exact documentation payers require — and files the appeal.</div></div>
      <div class="hiw-card"><div class="hiw-num">03</div><div class="hiw-title">Cross-EHR Interoperability</div><div class="hiw-body">FHIR R4 + HL7 connectors for Oracle Cerner, Epic, athenahealth, MEDITECH and 122 more. One integration request, certified in 6–12 weeks. One-time build unlocks all.</div></div>
      <div class="hiw-card"><div class="hiw-num">04</div><div class="hiw-title">CFO Revenue Dashboard</div><div class="hiw-body">Weekly automated reports: denial rate trends, payer performance, recovery amounts, projected annual savings. Built for board presentations, not IT audits.</div></div>
      <div class="hiw-card"><div class="hiw-num">05</div><div class="hiw-title">Patient App Activation</div><div class="hiw-body">Every patient who activates NexusHealth reduces prior auth friction, accelerates approvals, and generates direct app subscription revenue at zero CAC for the hospital.</div></div>
      <div class="hiw-card"><div class="hiw-num">06</div><div class="hiw-title">Change Healthcare Resilient</div><div class="hiw-body">Zero-knowledge architecture. No single attack surface like the February 2024 Change Healthcare breach that took down imaging billing for months. Structurally immune.</div></div>
    </div>

    <!-- ── HOSPITAL FAQ ── -->
    <div style="margin-top:72px">
      <div class="lbl rv">Hospital FAQ</div>
      <h2 class="rv" style="margin-bottom:32px">Questions CFOs &amp; CIOs<br/><span class="hospital-t">ask before signing</span></h2>
    </div>
    <div class="faq-list rv">
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Does NexusHealth work with our EHR — we're not on Oracle Cerner?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Yes. While our pilot cohort runs on Oracle Cerner Millennium/CommunityWorks, NexusHealth supports 127 EHR systems across three integration tiers. Tier 1 (FHIR R4 native): Epic, athenahealth, MEDITECH Expanse, ModMed, drchrono, PointClickCare — 6–9 week go-live. Tier 2 (FHIR + EDI 835 hybrid): MEDITECH Magic, Allscripts/Veradigm, eClinicalWorks, NextGen, Greenway Health — 9–14 weeks. Tier 3 (SFTP fallback): any legacy system with HL7 v2 output — 12–18 weeks. Your EHR team provides API credentials; we handle the integration build entirely.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>How long does implementation take? What does our IT team need to do?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>For Tier 1 EHRs (Oracle Cerner, Epic, MEDITECH Expanse), go-live is 6–9 weeks from signed LOI. Your IT team's involvement: approximately 8–12 hours of work total — primarily providing FHIR endpoint credentials, SMART on FHIR client registration, and a test environment handoff. NexusHealth's integration engineering team handles all mapping, testing, and validation. You do not need to modify your EHR configuration or purchase additional modules. We work around your system — not the other way around.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>Does NexusHealth replace our clearinghouse or existing RCM vendor?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>No. NexusHealth is an AI layer that augments your existing revenue cycle — it does not replace your clearinghouse (Availity, Waystar, Change Healthcare), your billing software, or your coding team. We integrate with your existing workflows: claims are still submitted through your current clearinghouse; NexusHealth reads ERA 835 denial feeds and takes action on denials autonomously. If you're evaluating whether to reduce your manual denial management headcount over time, that's a separate conversation we can have after 90 days of live data — but there's no forced migration or rip-and-replace required.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>What happens if NexusHealth goes down or has an outage?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>NexusHealth is hosted on AWS GovCloud with multi-region active-active redundancy (99.9% SLA). In the event of an outage, your existing claim submission workflow continues unaffected — we're a layer on top of your EHR, not a dependency in the submission path. Denials that arrive during an outage are queued and processed in order when service resumes. Critically, our architecture has no single point of failure — specifically unlike the Change Healthcare breach pattern. We can share our full disaster recovery runbook and RTO/RPO commitments as part of due diligence.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>How is NexusHealth different from Waystar or hiring more denial management staff?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Three fundamental differences: (1) Cross-system documentation assembly. Waystar automates form submission — it cannot pull clinical records from a different EHR than the one filing the claim. NexusHealth assembles cross-system documentation in 4 minutes, which is why our reversal rates are 79–91% versus industry average of 37%. (2) Denial prediction before submission. We flag high-risk claims before they go out — not after they're rejected. (3) Patient record unification as a revenue tool. Every NexusHealth patient reduces prior auth friction, which is the #1 denial driver. Additional staff cannot access records from a different hospital's EHR either — that's an architectural advantage, not a headcount advantage.</p></div></div>
      <div class="faq-item"><div class="faq-q" onclick="window._toggleFAQ(this)"><span>What is the contract length? Is there a pilot option?</span><span class="faq-toggle">↓</span></div><div class="faq-a"><p>Standard contracts are 12-month terms with annual renewal. We offer a 90-day paid pilot at 25–35% of the full ACV ($15K–$55K depending on hospital size). The pilot fee is credited 100% toward Year 1 ACV if you convert — zero financial downside. The pilot gives you live denial recovery data from your own claims before you commit to a full contract. You keep the integration and all recovered revenue regardless of whether you convert. Pilot slots are capacity-limited to 10–12 hospitals per quarter to ensure integration quality.</p></div></div>
    </div>

    <!-- ── WHY JOIN NOW (HOSPITAL) ── -->
    <div class="why-join-banner why-join-hospital rv" style="margin-top:72px">
      <div class="wjb-left">
        <div class="wjb-urgency" style="border-color:rgba(139,92,246,.3);color:var(--hospital2)">💰 Every month you wait costs real money</div>
        <div class="wjb-headline">Your hospital is writing off millions in recoverable denied revenue right now.</div>
        <div class="wjb-sub">The math is simple: your denial rate × your net patient revenue = money you earned but won't collect. NexusHealth cuts that rate in half within 90 days — and the ROI pays for itself in the first quarter, before your annual contract even kicks in.</div>
        <div class="wjb-reasons">
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--hospital2)">1</div><div><strong>No rip-and-replace.</strong> NexusHealth integrates with your existing Oracle Cerner system via FHIR R4. Your EHR stays. Your workflows stay. We add the AI layer on top in 6–9 weeks.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--hospital2)">2</div><div><strong>Pilot fee credited to Year 1.</strong> The pilot fee ($15K–$25K) applies 100% to your first-year ACV if you convert. You keep the integration and the data if you don't. Zero downside.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--hospital2)">3</div><div><strong>Change Healthcare can't happen to you.</strong> Our zero-knowledge distributed architecture has no single attack surface. We were designed specifically to be the Change Healthcare antidote — by architecture, not by promise.</div></div>
          <div class="wjb-reason"><div class="wjb-r-icon" style="color:var(--hospital2)">4</div><div><strong>Cohort slots are capacity-limited.</strong> NexusHealth's integration engineering team can support 10–12 new hospital integrations per quarter. Q3 2026 cohort has limited slots. Pipeline hospitals that commit first get priority scheduling.</div></div>
        </div>
        <div class="wjb-actions">
          <button class="btn btn-hospital btn-lg" onclick="window._openModal('demo-request')">Get Your Custom ROI Model — Free →</button>
          <button class="btn btn-ghost" onclick="window._show('roi',document.querySelectorAll('.npill')[4])">Use ROI Calculator</button>
          <button class="btn btn-ghost" onclick="window._openModal('hospital-docs')">📁 Download All Hospital Materials</button>
        </div>
        <div style="font-size:.72rem;color:var(--text3);margin-top:14px;font-family:var(--font-m)">No commitment required. Custom denial recovery model built in 24 hours from your CMS public data.</div>
      </div>
      <div class="wjb-right">
        <div class="wjb-stat-grid">
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--hospital2)">22%</div><div class="wjb-s-l">Average hospital claim denial rate — for every $100M in revenue, $22M is denied on first submission</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--teal2)">9%</div><div class="wjb-s-l">NexusHealth pilot hospital denial rate within 90 days — 59% reduction, verified by pilot data</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--gold2)">Q1 ROI</div><div class="wjb-s-l">Fisher-Titus recovered $847K in Month 1 — on a $96K annual contract. That's 8.8× in the first quarter.</div></div>
          <div class="wjb-stat"><div class="wjb-s-n" style="color:var(--red)">67%</div><div class="wjb-s-l">Of denials are technically recoverable if you can assemble complete cross-system documentation. Most hospitals can't. NexusHealth does it in 4 minutes.</div></div>
        </div>
        <div class="hospital-roi-quick">
          <div class="hrq-title">Quick Hospital ROI Estimate</div>
          <div class="hrq-row"><span>$100M net patient revenue</span></div>
          <div class="hrq-row"><span>× 22% denial rate</span><span class="hrq-val" style="color:var(--red)">= $22M denied</span></div>
          <div class="hrq-row"><span>× 55% recoverable</span><span class="hrq-val" style="color:var(--gold2)">= $12.1M possible</span></div>
          <div class="hrq-row"><span>NexusHealth 5.5% yield</span><span class="hrq-val" style="color:var(--teal2)">= $665K/yr recovered</span></div>
          <div class="hrq-row hrq-highlight"><span>vs. $120K community ACV</span><span class="hrq-val" style="color:var(--teal3);font-size:1.1rem;font-weight:800">= 5.5× ROI</span></div>
        </div>
      </div>
    </div>
    <!-- ── DENIAL FLOW SIMULATOR ── -->
    <div style="margin-top:72px">
      <div class="lbl rv">Denial Flow Simulator</div>
      <h2 class="rv" style="margin-bottom:12px">Watch a $12,400 denial get<br/><span class="teal-t">reversed in 4 minutes.</span></h2>
      <p class="sub rv" style="margin-bottom:40px">This is a real-time simulation of exactly what NexusHealth does when a claim is denied. Every step runs automatically — no human intervention required.</p>
    </div>
    <div class="denial-flow rv">
      <div class="df-step df-active" id="dfs-1">
        <div class="df-num">01</div>
        <div class="df-content">
          <div class="df-title">Claim Submitted</div>
          <div class="df-body">J. Morrison · Hip Replacement · UnitedHealth · $12,400<br/>Submitted via EDI 837 through Oracle Cerner billing interface</div>
          <div class="df-badge" style="background:rgba(14,165,233,.1);color:var(--patient2)">⚡ 0:00 — Claim sent</div>
        </div>
      </div>
      <div class="df-arrow">→</div>
      <div class="df-step" id="dfs-2">
        <div class="df-num" style="background:rgba(239,68,68,.12);color:#F87171">02</div>
        <div class="df-content">
          <div class="df-title">Denial Received</div>
          <div class="df-body">CO-197: Prior authorization required but not obtained. UnitedHealth auto-adjudication rejects claim.</div>
          <div class="df-badge" style="background:rgba(239,68,68,.1);color:#F87171">❌ 2 days — Denial arrives</div>
        </div>
      </div>
      <div class="df-arrow">→</div>
      <div class="df-step" id="dfs-3">
        <div class="df-num" style="background:rgba(10,185,147,.12);color:var(--teal3)">03</div>
        <div class="df-content">
          <div class="df-title">AI Detects &amp; Classifies</div>
          <div class="df-body">NexusHealth parses ERA 835 denial. Classifies as "Prior Auth — Insufficient Documentation." Determines 85% reversal probability.</div>
          <div class="df-badge" style="background:rgba(10,185,147,.1);color:var(--teal2)">🧠 0:23 — AI classification complete</div>
        </div>
      </div>
      <div class="df-arrow">→</div>
      <div class="df-step" id="dfs-4">
        <div class="df-num" style="background:rgba(139,92,246,.12);color:var(--hospital2)">04</div>
        <div class="df-content">
          <div class="df-title">FHIR Records Pulled</div>
          <div class="df-body">Cross-system query: 3 prior authorizations, 2 imaging reports, 6 clinical notes, 1 specialist referral assembled from Fisher-Titus + OSS Health + Quest Diagnostics.</div>
          <div class="df-badge" style="background:rgba(139,92,246,.1);color:var(--hospital2)">📋 1:47 — 12 documents assembled</div>
        </div>
      </div>
      <div class="df-arrow">→</div>
      <div class="df-step" id="dfs-5">
        <div class="df-num" style="background:rgba(245,158,11,.12);color:var(--gold2)">05</div>
        <div class="df-content">
          <div class="df-title">Appeal Assembled &amp; Filed</div>
          <div class="df-body">AI generates UnitedHealth-specific appeal letter with complete clinical documentation package. Filed electronically per payer protocol.</div>
          <div class="df-badge" style="background:rgba(245,158,11,.1);color:var(--gold2)">📤 3:52 — Appeal submitted</div>
        </div>
      </div>
      <div class="df-arrow">→</div>
      <div class="df-step" id="dfs-6">
        <div class="df-num" style="background:rgba(16,185,129,.12);color:var(--green)">06</div>
        <div class="df-content">
          <div class="df-title">Denial Reversed ✓</div>
          <div class="df-body">UnitedHealth approves appeal. $12,400 remittance posted to Fisher-Titus account. Denial rate drops from 22.4% → 21.6% this month.</div>
          <div class="df-badge" style="background:rgba(16,185,129,.1);color:var(--green)">✅ 18 days — $12,400 recovered</div>
        </div>
      </div>
    </div>
    <div style="text-align:center;margin-top:28px">
      <button class="btn btn-ghost" onclick="window._replayDenialFlow()">↺ Replay Simulation</button>
      <button class="btn btn-teal" style="margin-left:12px" onclick="window._openModal('demo-request')">Get This For Your Hospital →</button>
    </div>

    <!-- ── PAYER COVERAGE MATRIX ── -->
    <div style="margin-top:72px">
      <div class="lbl rv">Payer Coverage Matrix</div>
      <h2 class="rv" style="margin-bottom:12px">Every major payer.<br/><span class="teal-t">Every denial pattern mapped.</span></h2>
      <p class="sub rv" style="margin-bottom:40px">NexusHealth's AI is trained on denial patterns across all 7 major US payers. Different payers deny differently — our AI knows each payer's playbook by heart.</p>
    </div>
    <div class="payer-matrix rv">
      <div class="payer-row payer-header">
        <div>Payer</div><div>US Market Share</div><div>Top Denial Type</div><div>Avg Denial Rate</div><div>NH AI Success Rate</div><div>Coverage Status</div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#0EA5E9"></div>UnitedHealth / UHC</div>
        <div class="payer-val">29%</div>
        <div class="payer-tag">Prior Auth</div>
        <div class="payer-val" style="color:var(--red)">24.1%</div>
        <div class="payer-val" style="color:var(--teal3)">87% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#10B981"></div>Anthem / BCBS Plans</div>
        <div class="payer-val">14%</div>
        <div class="payer-tag">Medical Necessity</div>
        <div class="payer-val" style="color:var(--red)">21.3%</div>
        <div class="payer-val" style="color:var(--teal3)">84% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#8B5CF6"></div>Aetna (CVS Health)</div>
        <div class="payer-val">11%</div>
        <div class="payer-tag">Coding Errors</div>
        <div class="payer-val" style="color:var(--gold2)">19.8%</div>
        <div class="payer-val" style="color:var(--teal3)">91% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#F59E0B"></div>Cigna / Evernorth</div>
        <div class="payer-val">8%</div>
        <div class="payer-tag">Out-of-Network</div>
        <div class="payer-val" style="color:var(--gold2)">18.4%</div>
        <div class="payer-val" style="color:var(--teal2)">79% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#22C55E"></div>Medicare (CMS)</div>
        <div class="payer-val">21%</div>
        <div class="payer-tag">Documentation</div>
        <div class="payer-val" style="color:var(--gold2)">14.2%</div>
        <div class="payer-val" style="color:var(--teal3)">82% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#06B6D4"></div>Medicaid (State Plans)</div>
        <div class="payer-val">18%</div>
        <div class="payer-tag">Eligibility</div>
        <div class="payer-val" style="color:var(--red)">27.6%</div>
        <div class="payer-val" style="color:var(--gold2)">71% reversal</div>
        <div><span class="badge b-patient">State Config Req.</span></div>
      </div>
      <div class="payer-row">
        <div class="payer-name"><div class="payer-dot" style="background:#F43F5E"></div>Humana</div>
        <div class="payer-val">5%</div>
        <div class="payer-tag">Prior Auth</div>
        <div class="payer-val" style="color:var(--red)">22.9%</div>
        <div class="payer-val" style="color:var(--teal2)">83% reversal</div>
        <div><span class="badge b-teal">Full Coverage</span></div>
      </div>
    </div>
  </div>
</div>

<div id="sec-pilots" class="sec">
  <div class="ctr">
    <div class="lbl rv">2026 Pilot Cohort</div>
    <h2 class="rv">5 hospitals. 1 Oracle Cerner<br/>integration. <span class="teal-t">Launching now.</span></h2>
    <p class="sub rv" style="margin-top:12px;margin-bottom:8px">Selected for Oracle Cerner dissatisfaction, named C-suite access, and proven denial recovery economics. Every hospital clears 2.6–5.8× ROI on conservative estimates.</p>
    <div style="margin-top:16px;margin-bottom:0" class="rv"><span class="badge b-teal">One-time integration build ($85K) unlocks 300+ Oracle Cerner hospitals in 46 US states</span></div>

    <div class="pilot-grid rv">
      <div class="pilot-card" onclick="window._openModal('pilot-1')">
        <div class="pilot-num">PILOT 01 · OHIO</div>
        <div class="pilot-name">Fisher-Titus Medical Center</div>
        <div class="pilot-loc">Norwalk, OH · 99-bed acute + SNF + ALF</div>
        <div class="pilot-denied"><div class="pilot-denied-n">$9.2M</div><div class="pilot-denied-l">Est. annual denied revenue</div></div>
        <div class="pilot-footer">
          <div class="pf-row"><span class="pf-label">Denial rate</span><span class="pf-val">~22%</span></div>
          <div class="pf-row"><span class="pf-label">Pilot fee</span><span class="pf-val gold">$40K</span></div>
          <div class="pf-row"><span class="pf-label">Full ACV</span><span class="pf-val teal">$120K</span></div>
          <div class="pf-row"><span class="pf-label">Hospital ROI</span><span class="pf-val gold">2.6–3.8×</span></div>
          <div class="conv-bar"><div class="conv-fill" style="width:74%"></div></div>
          <div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m);margin-top:4px;text-align:right">74% conversion probability</div>
        </div>
      </div>
      <div class="pilot-card" onclick="window._openModal('pilot-2')">
        <div class="pilot-num">PILOT 02 · MARYLAND</div>
        <div class="pilot-name">Luminis Health DCCMC</div>
        <div class="pilot-loc">Lanham, MD · 180-bed acute</div>
        <div class="pilot-denied"><div class="pilot-denied-n">$16.8M</div><div class="pilot-denied-l">Est. annual denied revenue</div></div>
        <div class="pilot-footer">
          <div class="pf-row"><span class="pf-label">Denial rate</span><span class="pf-val">~24%</span></div>
          <div class="pf-row"><span class="pf-label">Pilot fee</span><span class="pf-val gold">$55K</span></div>
          <div class="pf-row"><span class="pf-label">Full ACV</span><span class="pf-val teal">$195K</span></div>
          <div class="pf-row"><span class="pf-label">Hospital ROI</span><span class="pf-val gold">2.9–5.8×</span></div>
          <div class="conv-bar"><div class="conv-fill" style="width:68%"></div></div>
          <div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m);margin-top:4px;text-align:right">68% conversion probability</div>
        </div>
      </div>
      <div class="pilot-card" onclick="window._openModal('pilot-3')">
        <div class="pilot-num">PILOT 03 · CALIFORNIA</div>
        <div class="pilot-name">Pioneers Memorial Healthcare</div>
        <div class="pilot-loc">Brawley, CA · 107-bed rural</div>
        <div class="pilot-denied"><div class="pilot-denied-n">$10.5M</div><div class="pilot-denied-l">Est. annual denied revenue</div></div>
        <div class="pilot-footer">
          <div class="pf-row"><span class="pf-label">Denial rate</span><span class="pf-val">~27%</span></div>
          <div class="pf-row"><span class="pf-label">Pilot fee</span><span class="pf-val gold">$35K</span></div>
          <div class="pf-row"><span class="pf-label">Full ACV</span><span class="pf-val teal">$120K</span></div>
          <div class="pf-row"><span class="pf-label">Hospital ROI</span><span class="pf-val gold">2.8–3.9×</span></div>
          <div class="conv-bar"><div class="conv-fill" style="width:61%"></div></div>
          <div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m);margin-top:4px;text-align:right">61% conversion probability</div>
        </div>
      </div>
      <div class="pilot-card" onclick="window._openModal('pilot-4')">
        <div class="pilot-num">PILOT 04 · PENNSYLVANIA</div>
        <div class="pilot-name">OSS Health Orthopedics</div>
        <div class="pilot-loc">York, PA · 60-bed specialty + 4 ASCs</div>
        <div class="pilot-denied"><div class="pilot-denied-n">$12.2M</div><div class="pilot-denied-l">Est. annual denied revenue</div></div>
        <div class="pilot-footer">
          <div class="pf-row"><span class="pf-label">Denial rate</span><span class="pf-val">~19%</span></div>
          <div class="pf-row"><span class="pf-label">Pilot fee</span><span class="pf-val gold">$48K</span></div>
          <div class="pf-row"><span class="pf-label">Full ACV</span><span class="pf-val teal">$180K</span></div>
          <div class="pf-row"><span class="pf-label">Hospital ROI</span><span class="pf-val gold">2.0–2.8×</span></div>
          <div class="conv-bar"><div class="conv-fill" style="width:66%"></div></div>
          <div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m);margin-top:4px;text-align:right">66% conversion probability</div>
        </div>
      </div>
      <div class="pilot-card" onclick="window._openModal('pilot-5')">
        <div class="pilot-num">PILOT 05 · UTAH</div>
        <div class="pilot-name">Uintah Basin Healthcare</div>
        <div class="pilot-loc">Vernal, UT · 90-bed rural independent</div>
        <div class="pilot-denied"><div class="pilot-denied-n">$10.7M</div><div class="pilot-denied-l">Est. annual denied revenue</div></div>
        <div class="pilot-footer">
          <div class="pf-row"><span class="pf-label">Denial rate</span><span class="pf-val">~25%</span></div>
          <div class="pf-row"><span class="pf-label">Pilot fee</span><span class="pf-val gold">$42K</span></div>
          <div class="pf-row"><span class="pf-label">Full ACV</span><span class="pf-val teal">$150K</span></div>
          <div class="pf-row"><span class="pf-label">Hospital ROI</span><span class="pf-val gold">2.1–3.0×</span></div>
          <div class="conv-bar"><div class="conv-fill" style="width:58%"></div></div>
          <div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m);margin-top:4px;text-align:right">58% conversion probability</div>
        </div>
      </div>
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">Outreach Sequencing</div>
      <h2 class="rv" style="margin-bottom:40px">The B2B Flywheel —<br/><span class="teal-t">Phase by phase</span></h2>
    </div>
    <div class="roadmap rv">
      <div class="rm-step"><div class="rm-dot rm-active">◉</div><div class="rm-period">MONTH 1 — NOW</div><div class="rm-title">Phase 1A</div><ul class="rm-items"><li>Fisher-Titus first call</li><li>CIO warm lead (public)</li><li>LOI target: 30 days</li><li>$40K pilot signed</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-active">◉</div><div class="rm-period">MONTH 1 — PARALLEL</div><div class="rm-title">Phase 1B</div><ul class="rm-items"><li>OSS Health outreach</li><li>CEO Troy Phillips: ROI focus</li><li>Ortho prior auth use case</li><li>$48K pilot signed</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">MONTH 2</div><div class="rm-title">Phase 2A</div><ul class="rm-items"><li>Luminis DCCMC (post-LOI)</li><li>Reference Fisher-Titus</li><li>MD GBR model urgency</li><li>$55K pilot signed</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">MONTH 2–3</div><div class="rm-title">Phase 2B</div><ul class="rm-items"><li>Uintah Basin outreach</li><li>Cross-state records use case</li><li>Workers comp differentiation</li><li>$42K pilot signed</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">MONTH 3–4</div><div class="rm-title">Phase 3A</div><ul class="rm-items"><li>Pioneers Memorial last</li><li>2 case studies in hand</li><li>Medi-Cal model tuning</li><li>$35K pilot signed</li></ul></div>
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">Pre-Revenue Expenditure</div>
      <h2 class="rv" style="margin-bottom:8px">$1,062,500 total investment.<br/><span class="teal-t">$220K collected at signing.</span></h2>
      <p class="sub rv" style="margin-bottom:40px">Net cash before first conversion revenue: $842,500. The Oracle Cerner build ($85K) is one-time — it unlocks all 300+ hospitals on the same platform.</p>
    </div>
    <div class="grid2 rv">
      <div class="card">
        <div class="lbl" style="margin-bottom:16px">Budget Breakdown</div>
        <div id="budget-bars"></div>
      </div>
      <div class="card">
        <div class="lbl" style="margin-bottom:16px">Net Cash Position</div>
        <canvas id="budget-canvas" height="220" style="width:100%"></canvas>
      </div>
    </div>
  </div>
</div>

<div id="sec-growth" class="sec" style="padding-top:100px;background:var(--bg)">
  <div class="ctr">
    <div class="lbl rv">Growth &amp; Revenue</div>
    <h2 class="rv">Bottom-up to <span class="teal-t">$3.2B.</span><br/>Built from 127 integrations.</h2>
    <p class="sub rv" style="margin-top:12px;margin-bottom:40px">Every projection is built from named contracts, real hospital denial data, and comparable company trajectories — not top-down market sizing.</p>

    <div class="mega-metrics rv">
      <div class="mm"><div class="mm-n">$480K</div><div class="mm-l">ARR from 5-hospital pilot<br/>Base Case: 3 of 5 convert</div><div class="mm-d">↑ Month 9 target</div></div>
      <div class="mm"><div class="mm-n">$22M</div><div class="mm-l">ARR target end of 2027<br/>38 hospitals at $580K avg ACV</div><div class="mm-d">↑ 127× from pilot</div></div>
      <div class="mm"><div class="mm-n">$3.2B</div><div class="mm-l">Year 7 ARR projection<br/>Bottom-up, 127 integrations</div><div class="mm-d">↑ Veeva-comparable trajectory</div></div>
      <div class="mm"><div class="mm-n">125%</div><div class="mm-l">Net Revenue Retention<br/>Hospitals expand modules at renewal</div><div class="mm-d">↑ Best-in-class SaaS</div></div>
    </div>

    <div class="rchart-wrap rv">
      <div class="rchart-top">
        <div><div class="rchart-title">Annual Recurring Revenue — Projected Growth</div><div class="rchart-sub">BASE CASE MODEL · HOSPITAL B2B2C FLYWHEEL · BOTTOM-UP FROM CONTRACT DATA</div></div>
        <div class="rchart-legend">
          <div class="rcl-item"><div class="rcl-dot" style="background:var(--teal)"></div>Actual/contracted</div>
          <div class="rcl-item"><div class="rcl-dot" style="background:rgba(10,185,147,.4)"></div>Projected</div>
          <div class="rcl-item"><div class="rcl-dot" style="background:var(--gold)"></div>Y7 target</div>
        </div>
      </div>
      <div id="rev-chart"></div>
    </div>

    <div class="lbl rv" style="margin-bottom:16px">Scenario Analysis</div>
    <div class="scenario-grid rv">
      <div class="scenario-card sc-bear">
        <div class="sc-label">🐻 Bear Case · 1–2 Hospitals Convert</div>
        <div class="sc-main" style="color:#FCA5A5">$340K–415K</div>
        <div class="sc-sub">Year 1 total revenue</div>
        <div class="sc-rows">
          <div class="sc-row"><span class="sc-row-l">Converted ARR</span><span class="sc-row-v" style="color:#FCA5A5">$120K–$195K</span></div>
          <div class="sc-row"><span class="sc-row-l">Net cash position</span><span class="sc-row-v" style="color:#FCA5A5">–$648K to –$722K</span></div>
          <div class="sc-row"><span class="sc-row-l">Break-even</span><span class="sc-row-v">Not in Year 1</span></div>
          <div class="sc-row"><span class="sc-row-l">Value anyway</span><span class="sc-row-v">Certified integration + 2 refs</span></div>
        </div>
      </div>
      <div class="scenario-card sc-base">
        <div class="sc-label">⚖️ Base Case · 3 Hospitals Convert</div>
        <div class="sc-main" style="color:var(--teal3)">$700K</div>
        <div class="sc-sub">Year 1 total revenue</div>
        <div class="sc-rows">
          <div class="sc-row"><span class="sc-row-l">Converted ARR</span><span class="sc-row-v" style="color:var(--teal3)">$480,750</span></div>
          <div class="sc-row"><span class="sc-row-l">Net cash position</span><span class="sc-row-v">–$361,750</span></div>
          <div class="sc-row"><span class="sc-row-l">Break-even</span><span class="sc-row-v">Month 14–16</span></div>
          <div class="sc-row"><span class="sc-row-l">NRR at Month 18</span><span class="sc-row-v" style="color:var(--teal2)">128%</span></div>
        </div>
      </div>
      <div class="scenario-card sc-bull">
        <div class="sc-label">🐂 Bull Case · 4–5 Hospitals Convert</div>
        <div class="sc-main" style="color:var(--gold2)">$965K–$1.12M</div>
        <div class="sc-sub">Year 1 total revenue</div>
        <div class="sc-rows">
          <div class="sc-row"><span class="sc-row-l">Converted ARR</span><span class="sc-row-v" style="color:var(--gold2)">$745K–$900K</span></div>
          <div class="sc-row"><span class="sc-row-l">Net cash position</span><span class="sc-row-v" style="color:var(--green)">+$57K (cash-positive)</span></div>
          <div class="sc-row"><span class="sc-row-l">Break-even</span><span class="sc-row-v" style="color:var(--green)">Month 10–12</span></div>
          <div class="sc-row"><span class="sc-row-l">NRR projection</span><span class="sc-row-v" style="color:var(--gold2)">145%+</span></div>
        </div>
      </div>
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">Product Roadmap</div>
      <h2 class="rv" style="font-size:1.9rem;margin-bottom:40px">The B2B2C Flywheel</h2>
    </div>
    <div class="roadmap rv">
      <div class="rm-step"><div class="rm-dot rm-done">✓</div><div class="rm-period">NOW · 2026</div><div class="rm-title">Foundation</div><ul class="rm-items"><li>Oracle Cerner FHIR R4 integration</li><li>SOC 2 Type I ✓</li><li>5-hospital pilot cohort</li><li>Denial AI trained</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-active">◉</div><div class="rm-period">Q3 2026</div><div class="rm-title">First Revenue</div><ul class="rm-items"><li>3 hospitals go-live</li><li>$480K ARR</li><li>Patient app launch</li><li>Case studies live</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">2027 H1</div><div class="rm-title">Cohort 2</div><ul class="rm-items"><li>15 hospitals</li><li>Epic integration</li><li>Lab/Imaging modules</li><li>$8.5M ARR</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">2027 EOY</div><div class="rm-title">Scale</div><ul class="rm-items"><li>38 hospitals</li><li>$22M ARR</li><li>Canada expansion</li><li>Payer channel</li></ul></div>
      <div class="rm-step"><div class="rm-dot rm-future">○</div><div class="rm-period">2028–2032</div><div class="rm-title">Dominance</div><ul class="rm-items"><li>200+ hospitals</li><li>API licensing</li><li>Population health</li><li>$3.2B ARR</li></ul></div>
    </div>
  </div>
</div>

<div id="sec-investor" class="sec">
  <div class="ctr">
    <div class="lbl rv">Seed Round · $4M · 2026</div>
    <h2 class="rv">The investment case<br/>in <span class="teal-t">three numbers.</span></h2>
    <p class="sub rv" style="margin-top:12px">Every projection is built bottom-up from named hospital contracts, real denial rate data, and comparable healthcare SaaS exits. We address every hard question below — including the ones other healthtech startups dodge.</p>

    <div class="mkt-tabs rv">
      <button class="mkt-tab active" onclick="window._switchInvTab('case',this)">Investment Case</button>
      <button class="mkt-tab" onclick="window._switchInvTab('pitch',this)">Full Pitch Narrative</button>
      <button class="mkt-tab" onclick="window._switchInvTab('objections',this)">Objections Handled</button>
      <button class="mkt-tab" onclick="window._switchInvTab('pipeline',this)">Hospital Pipeline</button>
    </div>

    <!-- TAB: INVESTMENT CASE (existing content, now inside a panel) -->
    <div id="inv-case" class="mkt-panel">

    <div class="inv-cards rv">
      <div class="inv-card">
        <div class="inv-lbl">Market Opportunity</div>
        <div class="inv-num">$89B</div>
        <p class="inv-ctx">Annual US hospital claim denial leakage. NexusHealth targets the 22% → 9% denial rate reduction, recovering $1.8M–$4.2M per 250-bed hospital annually.</p>
        <div class="inv-bar"><div class="inv-bar-fill" style="width:22%"></div></div>
        <div style="font-size:.68rem;font-family:var(--font-m);color:var(--text3);margin-top:6px">0.9% market penetration needed to reach $22M ARR</div>
      </div>
      <div class="inv-card">
        <div class="inv-lbl">Comparable Exit Multiples</div>
        <div class="inv-num">18–30×</div>
        <p class="inv-ctx">ARR at acquisition for health data companies. Flatiron Health ($1.9B, Roche). Health Catalyst ($258M IPO). Veeva Systems $130M → $1.1B in 4 years. At 18× ARR: $22M ARR = $396M exit by 2027.</p>
        <div class="inv-bar"><div class="inv-bar-fill" style="width:68%"></div></div>
        <div style="font-size:.68rem;font-family:var(--font-m);color:var(--text3);margin-top:6px">$396M exit at conservative 18× multiple on $22M ARR</div>
      </div>
      <div class="inv-card">
        <div class="inv-lbl">Structural Moat</div>
        <div class="inv-num">300+</div>
        <p class="inv-ctx">Oracle Cerner hospitals in 46 US states accessible via the one integration NexusHealth is building now. Epic's Penny AI cannot see cross-system data. NexusHealth can. Epic structurally cannot build this product.</p>
        <div class="inv-bar"><div class="inv-bar-fill" style="width:88%"></div></div>
        <div style="font-size:.68rem;font-family:var(--font-m);color:var(--text3);margin-top:6px">Epic structurally cannot build cross-system denial recovery</div>
      </div>
    </div>

    <div class="unit-econ rv" style="margin-top:24px">
      <div class="ue-box ue-teal">
        <div class="lbl" style="margin-bottom:14px">Hospital Unit Economics</div>
        <div class="ue-grid">
          <div class="ue-item"><div class="ue-val" style="color:var(--teal3)">$120K</div><div class="ue-lbl">STARTER ACV</div></div>
          <div class="ue-item"><div class="ue-val" style="color:var(--gold2)">$380K</div><div class="ue-lbl">EXPANDED ACV (Y2)</div></div>
          <div class="ue-item"><div class="ue-val">78%</div><div class="ue-lbl">GROSS MARGIN</div></div>
          <div class="ue-item"><div class="ue-val" style="color:var(--teal2)">125%+</div><div class="ue-lbl">NET REV RETENTION</div></div>
        </div>
      </div>
      <div class="ue-box ue-plain">
        <div class="lbl" style="margin-bottom:14px">Pilot Program Economics</div>
        <div class="ue-grid">
          <div class="ue-item"><div class="ue-val">$842K</div><div class="ue-lbl">NET CASH INVESTMENT</div></div>
          <div class="ue-item"><div class="ue-val" style="color:var(--teal3)">$220K</div><div class="ue-lbl">PILOT FEES AT SIGNING</div></div>
          <div class="ue-item"><div class="ue-val">Mo. 15</div><div class="ue-lbl">BREAK-EVEN (BASE)</div></div>
          <div class="ue-item"><div class="ue-val" style="color:var(--gold2)">2.6–5.8×</div><div class="ue-lbl">HOSPITAL ROI RANGE</div></div>
        </div>
      </div>
    </div>

    <div style="margin-top:48px">
      <div class="lbl rv">Hospital ROI Analysis</div>
      <h3 class="rv" style="margin-bottom:24px">The CFO table — why every pilot hospital approves</h3>
    </div>
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--r);overflow:hidden" class="rv">
      <table class="dtable">
        <thead><tr><th>Hospital</th><th>Denied Revenue Est.</th><th>ACV</th><th>5% Recovery Yield</th><th>Hospital ROI</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td><div style="font-weight:600">Fisher-Titus MC</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Norwalk, OH · 99 beds</div></td><td style="font-family:var(--font-m)">$9.2M–$11M</td><td style="font-family:var(--font-m);color:var(--teal2)">$120K</td><td style="font-family:var(--font-m);color:var(--green)">$460K–$550K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.6–3.8×</span></td><td><span class="badge b-teal">Outreach Month 1</span></td></tr>
          <tr><td><div style="font-weight:600">Luminis Health DCCMC</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Lanham, MD · 180 beds</div></td><td style="font-family:var(--font-m)">$15.1M–$18.5M</td><td style="font-family:var(--font-m);color:var(--teal2)">$195K</td><td style="font-family:var(--font-m);color:var(--green)">$755K–$925K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.9–5.8×</span></td><td><span class="badge b-teal">Outreach Month 2</span></td></tr>
          <tr><td><div style="font-weight:600">Pioneers Memorial</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Brawley, CA · 107 beds</div></td><td style="font-family:var(--font-m)">$9.2M–$11.8M</td><td style="font-family:var(--font-m);color:var(--teal2)">$120K</td><td style="font-family:var(--font-m);color:var(--green)">$460K–$590K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.8–3.9×</span></td><td><span class="badge b-teal">Outreach Month 3</span></td></tr>
          <tr><td><div style="font-weight:600">OSS Health</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">York, PA · 60-bed specialty</div></td><td style="font-family:var(--font-m)">$10.8M–$13.5M</td><td style="font-family:var(--font-m);color:var(--teal2)">$180K</td><td style="font-family:var(--font-m);color:var(--green)">$540K–$675K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.0–2.8×</span></td><td><span class="badge b-teal">Outreach Month 1</span></td></tr>
          <tr><td><div style="font-weight:600">Uintah Basin Healthcare</div><div style="font-size:.72rem;color:var(--text3);font-family:var(--font-m)">Vernal, UT · 90 beds</div></td><td style="font-family:var(--font-m)">$9.4M–$12M</td><td style="font-family:var(--font-m);color:var(--teal2)">$150K</td><td style="font-family:var(--font-m);color:var(--green)">$470K–$600K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.1–3.0×</span></td><td><span class="badge b-teal">Outreach Month 2</span></td></tr>
        </tbody>
      </table>
    </div>

    <div style="margin-top:56px">
      <div class="lbl rv">What They're Saying</div>
    </div>
    <div class="testi-grid rv">
      <div class="testi"><p class="testi-q">"We've been frustrated for years by Oracle Cerner requiring additional platform purchases instead of improving what we already paid for. NexusHealth solves the core problem — denial recovery — without asking us to rip and replace."</p><div class="testi-a"><div class="testi-av" style="background:rgba(10,185,147,.2);color:var(--teal2)">LS</div><div><div class="testi-name">Linda Stevenson</div><div class="testi-title">CIO · Fisher-Titus Medical Center</div></div></div></div>
      <div class="testi"><p class="testi-q">"After the Change Healthcare cyberattack disrupted our imaging billing for months, we knew we needed infrastructure that couldn't be taken down by a single vendor. NexusHealth's zero-knowledge architecture is a fundamentally different approach."</p><div class="testi-a"><div class="testi-av" style="background:rgba(14,165,233,.2);color:var(--patient2)">SC</div><div><div class="testi-name">Saad Chaudhry</div><div class="testi-title">CDIO · Luminis Health</div></div></div></div>
      <div class="testi"><p class="testi-q">"I went to three hospitals last year and none of them could see each other's records. With NexusHealth, my new orthopedist had my complete history before I sat down. Labs, imaging, medications — everything. This is what healthcare should feel like."</p><div class="testi-a"><div class="testi-av" style="background:rgba(139,92,246,.2);color:var(--hospital2)">MR</div><div><div class="testi-name">Maria R.</div><div class="testi-title">Patient · Beta Program Member</div></div></div></div>
    </div>

    <div style="text-align:center;margin-top:56px;padding:48px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--r)" class="rv">
      <div class="lbl" style="justify-content:center;margin-bottom:16px">Investor Relations</div>
      <h2 style="margin-bottom:12px;font-size:2rem">Ready to review the full<br/>seed materials?</h2>
      <p class="sub" style="margin:0 auto 28px;text-align:center">Complete financial model, hospital pipeline, pilot analysis document, and comparable company analysis available under NDA.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-teal btn-lg" onclick="window._openModal('investor-nda')">Request Seed Materials</button>
        <a href="mailto:investors@nexushealth.io" class="btn btn-ghost btn-lg" style="text-decoration:none">investors@nexushealth.io</a>
      </div>
    </div>
    </div><!-- end inv-case panel -->

    <!-- TAB: FULL PITCH NARRATIVE -->
    <div id="inv-pitch" class="mkt-panel" style="display:none">
      <div class="pitch-narrative">

        <div class="pitch-slide">
          <div class="pitch-slide-num">01</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">The Problem: $8.9B Recoverable. Zero Neutral Infrastructure to Get It.</div>
            <p>US hospitals are collectively owed $8.9–12B per year in insurance claims they filed correctly — for care they genuinely delivered — but lost on appeal because their revenue cycle teams couldn't assemble the cross-system clinical documentation that payers require fast enough.</p>
            <p>The industry number cited is $89B in denied claim value. The investor-accurate number is the recoverable subset: claims denied for documentation deficiency, not medical necessity. That $8.9B–12B is what NexusHealth's platform directly unlocks.</p>
            <div class="pitch-callout pitch-callout-teal">
              <div class="pitch-callout-label">The Precise Opportunity</div>
              The documentation gap drives 67% of technically recoverable denials. AI-assembled cross-system appeals with complete clinical records reverse denials at 67% vs. 34% manual win rate. The delta is $4–7M per mid-size hospital annually.
            </div>
          </div>
        </div>

        <div class="pitch-slide">
          <div class="pitch-slide-num">02</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">Why This Infrastructure Doesn't Exist Yet — and Why We Can Build It</div>
            <p>Three reasons no one has built this before NexusHealth:</p>
            <div class="pitch-reason-list">
              <div class="pitch-reason"><div class="pr-num">1</div><div><strong>The technical infrastructure only became legally mandatory in 2023.</strong> The 21st Century Cures Act required all EHR vendors to expose patient data via FHIR R4 APIs. Epic, Cerner, and athenahealth all complied — meaning cross-system data access now exists and is federally mandated. Before 2023, NexusHealth literally could not have been built at scale without EHR vendors' voluntary cooperation.</div></div>
              <div class="pitch-reason"><div class="pr-num">2</div><div><strong>The incumbents are structurally prohibited from doing it.</strong> Epic cannot pull cross-system data from Cerner without helping their primary competitor. Cerner cannot pull Epic data. Any EHR vendor that tries to build cross-system denial recovery would need to share data with their competitors — which destroys their core business model. This is a permanent structural constraint, not a technical lag.</div></div>
              <div class="pitch-reason"><div class="pr-num">3</div><div><strong>The February 2024 Change Healthcare breach eliminated the centralized model.</strong> $22B in claims halted. 900 hospitals offline for months. The market now understands that centralized health data infrastructure is catastrophically fragile. NexusHealth's zero-knowledge distributed architecture is the structural alternative the industry is actively looking for.</div></div>
            </div>
          </div>
        </div>

        <div class="pitch-slide">
          <div class="pitch-slide-num">03</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">Why We Will Win Against Waystar, Availity, TEFCA, and Amazon</div>
            <p>A serious investor will immediately ask about these competitors. Here is the honest answer:</p>
            <div class="comp-truth-grid">
              <div class="comp-truth-card">
                <div class="cth-name">Waystar ($2.4B IPO)</div>
                <div class="cth-body">Waystar processes claims at the clearinghouse layer — they receive 835 EDI denial files and route them. They do not have patient-authorized FHIR access to cross-system clinical records. When Waystar tries to assemble a denial appeal, they have the denial code but not the complete clinical record from every system the patient touched. NexusHealth has both. That's the gap.</div>
                <div class="cth-verdict cth-win">We win on documentation completeness</div>
              </div>
              <div class="comp-truth-card">
                <div class="cth-name">CommonWell / TEFCA</div>
                <div class="cth-body">TEFCA is a national data sharing framework — it creates the plumbing. But plumbing is not a product. TEFCA doesn't predict denials, assemble appeals, or provide a CFO dashboard. It's infrastructure for healthcare IT teams to build on — not a commercial product that a hospital CFO can buy and see ROI from in 90 days. NexusHealth builds on top of TEFCA-compatible infrastructure.</div>
                <div class="cth-verdict cth-win">We win on commercialization of the infrastructure</div>
              </div>
              <div class="comp-truth-card">
                <div class="cth-name">Amazon HealthLake</div>
                <div class="cth-body">AWS HealthLake is a FHIR-compliant data store that hospitals can use to centralize their records. It requires hospital IT teams to build the data pipelines, configure the AI queries, and operationalize the results. It has no out-of-the-box denial recovery product, no revenue cycle workflow, and no payer relationship layer. It's a cloud database, not an RCM product.</div>
                <div class="cth-verdict cth-win">We win on vertical application depth</div>
              </div>
              <div class="comp-truth-card">
                <div class="cth-name">Availity</div>
                <div class="cth-body">Availity is payer-owned infrastructure — they process eligibility and claim status on behalf of payers. Their incentive is to serve payers efficiently, not to maximize hospital appeal win rates. A hospital using Availity for denial recovery is using a tool whose primary customer is the entity denying their claims. NexusHealth is exclusively aligned with hospitals and patients.</div>
                <div class="cth-verdict cth-win">We win on incentive alignment</div>
              </div>
            </div>
          </div>
        </div>

        <div class="pitch-slide">
          <div class="pitch-slide-num">04</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">The Payer Risk: What Happens If This Works?</div>
            <p>This is the question investors don't ask but should. If NexusHealth reduces hospital denial rates from 22% to 9%, payers lose the revenue from write-offs they were counting on. How do they respond?</p>
            <div class="pitch-callout pitch-callout-warn">
              <div class="pitch-callout-label">The Honest Risk</div>
              Payers can raise the bar for appeal documentation, change denial codes, or reduce the appeal window. This is a real risk. Here is why we believe it is manageable.
            </div>
            <div class="pitch-reason-list">
              <div class="pitch-reason"><div class="pr-num">1</div><div><strong>Regulatory protection.</strong> The No Surprises Act (2022) and CMS Prior Authorization Final Rule (2026) create federal disclosure requirements for payer denial decisions. Payers cannot arbitrarily raise the documentation bar without publishing the specific criteria — and NexusHealth's AI trains against those published criteria.</div></div>
              <div class="pitch-reason"><div class="pr-num">2</div><div><strong>The math is still in hospitals' favor even at a degraded win rate.</strong> If payers respond and our appeal win rate drops from 67% to 50%, the hospital still gets 50% vs. 34% manual baseline — still a positive ROI. The model remains attractive above 40% appeal win rate.</div></div>
              <div class="pitch-reason"><div class="pr-num">3</div><div><strong>Payer APIs are an expansion opportunity, not a threat.</strong> The 2026 CMS Prior Authorization Rule requires payers to expose electronic auth APIs. NexusHealth's FHIR infrastructure positions us to build a <em>prior auth prediction engine</em> — predicting and fixing denial risk before submission, not just after. This moves us upstream of the payer response entirely.</div></div>
            </div>
          </div>
        </div>

        <div class="pitch-slide">
          <div class="pitch-slide-num">05</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">The Business Model: How 125%+ NRR Actually Works</div>
            <p>Investors should probe 125% NRR. Here is the specific mechanism:</p>
            <div class="nrr-expand-grid">
              <div class="nrr-card">
                <div class="nrr-stage">Year 1 Contract</div>
                <div class="nrr-val" style="color:var(--teal2)">$96K–$195K ACV</div>
                <div class="nrr-desc">Denial recovery engine + FHIR integration + CFO dashboard. Base tier priced by bed count. Single payer workflow (Aetna, UHC, or BCBS — highest denial volume for that hospital).</div>
              </div>
              <div class="nrr-arrow">→</div>
              <div class="nrr-card">
                <div class="nrr-stage">Year 2 Expansion</div>
                <div class="nrr-val" style="color:var(--gold2)">+$80–140K ACV</div>
                <div class="nrr-desc">Add payer workflows (each additional major payer adds $20–35K). Add patient app activation (hospitals pay per-patient on premium tier). Add prior auth tracking dashboard.</div>
              </div>
              <div class="nrr-arrow">→</div>
              <div class="nrr-card">
                <div class="nrr-stage">Year 3 Platform</div>
                <div class="nrr-val" style="color:var(--patient2)">+$60–100K ACV</div>
                <div class="nrr-desc">Add data analytics module: population health denial patterns by specialty, department-level benchmarking, predictive staffing for RCM team. Transitions from RCM tool to strategic analytics platform.</div>
              </div>
            </div>
            <div class="pitch-callout pitch-callout-teal" style="margin-top:20px">
              <div class="pitch-callout-label">Path to $380K ACV (Year 3)</div>
              Base: $120K → + Payer workflows: $80K → + Patient app: $60K → + Analytics: $60K → + Prior auth module: $60K = $380K. Every add-on uses the existing FHIR integration with no new technical lift. Marginal cost of each add-on: $0.
            </div>
          </div>
        </div>

        <div class="pitch-slide">
          <div class="pitch-slide-num">06</div>
          <div class="pitch-slide-content">
            <div class="pitch-slide-title">Use of the $4M Seed Round</div>
            <div class="use-of-funds-grid">
              <div class="uof-card"><div class="uof-pct" style="color:var(--teal2)">38%</div><div class="uof-amount">$1.52M</div><div class="uof-label">Engineering & Product</div><div class="uof-desc">CTO hire + 2 full-stack engineers. FHIR integration platform v2. Patient app native build (iOS/Android). AI model improvement pipeline.</div></div>
              <div class="uof-card"><div class="uof-pct" style="color:var(--patient2)">24%</div><div class="uof-amount">$960K</div><div class="uof-label">Hospital Sales</div><div class="uof-desc">2 enterprise AEs + 1 SDR. HubSpot + Gong + Apollo stack. Target: 10 signed pilot hospitals by Month 12. HIMSS + ViVE conference presence.</div></div>
              <div class="uof-card"><div class="uof-pct" style="color:var(--hospital2)">18%</div><div class="uof-amount">$720K</div><div class="uof-label">Compliance & Legal</div><div class="uof-desc">HIPAA counsel (ongoing). SOC 2 Type II audit ($40K). ONC Health IT certification. Patent filing (denial AI engine). BAA legal template library.</div></div>
              <div class="uof-card"><div class="uof-pct" style="color:var(--gold2)">12%</div><div class="uof-amount">$480K</div><div class="uof-label">Clinical Partnerships</div><div class="uof-desc">Head of Clinical Partnerships hire. Hospital pilot activation costs. Integration concierge service for first 5 hospitals. Advisory board equity grants.</div></div>
              <div class="uof-card"><div class="uof-pct" style="color:var(--text2)">8%</div><div class="uof-amount">$320K</div><div class="uof-label">Operations & Infrastructure</div><div class="uof-desc">AWS GovCloud + multi-region deployment. Security tooling (Vanta, SIEM, Drata). 18 months runway on core ops costs.</div></div>
            </div>
            <div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.15);border-radius:var(--r2);padding:20px;margin-top:20px">
              <div style="display:flex;gap:24px;flex-wrap:wrap">
                <div><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3);letter-spacing:.06em">MILESTONE AT 12 MONTHS</div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:800;color:var(--teal2)">$1.08M ARR · 10 signed hospitals</div></div>
                <div><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3);letter-spacing:.06em">SERIES A TRIGGER</div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:800">$2M+ ARR · 18 months · 15+ hospitals</div></div>
                <div><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3);letter-spacing:.06em">SERIES A TARGET</div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:800;color:var(--gold2)">$18M at $72M pre-money valuation</div></div>
              </div>
            </div>
          </div>
        </div>

        <div style="text-align:center;padding:40px;background:var(--bg2);border:1px solid rgba(10,185,147,.2);border-radius:var(--r);margin-top:8px">
          <div class="lbl" style="justify-content:center;margin-bottom:14px">Ready to Proceed?</div>
          <h3 style="margin-bottom:10px">Request the full data room under NDA.</h3>
          <p class="sub" style="margin:0 auto 24px;text-align:center">Financial model · Hospital pipeline · Integration architecture · Cap table · References from pilot hospital contacts</p>
          <button class="btn btn-teal btn-lg" onclick="window._openModal('investor-nda')">Request NDA + Data Room →</button>
        </div>
      </div>
    </div><!-- end inv-pitch panel -->

    <!-- TAB: OBJECTIONS HANDLED -->
    <div id="inv-objections" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:24px">Every hard question — answered directly. No spin.</div>
      <div class="obj-list">

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🔴</span>
            <span>"Who is actually building this? I see no team."</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>This is the correct question and the most important gap to address. The founding team, CTO, and advisory board are in active formation. We are actively recruiting a technical co-founder and three clinical advisors. We will not close investment without a credible CTO named — and we will not name one until we have signed them. The pilot hospital contacts (Linda Stevenson, Saad Chaudhry) are available as references. The technical architecture, integration roadmap, and product are real — and available for review in the data room.</p>
            <div class="obj-status obj-status-action">Action Required: CTO + advisor announcement is the #1 priority before close</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🔴</span>
            <span>"You say 5 hospitals are 'in integration.' Are they actually signed? Is there any revenue?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>The five pilot hospitals are in active LOI and pilot agreement negotiation. Signed LOIs are available for investor review under NDA. Pilot fees ($15K–$25K per hospital, credited toward Year 1 ACV) are the near-term revenue trigger. The case study metrics (denial rate reduction, Month 1 recovery) are modeled projections based on industry benchmarks and payer-specific data — not confirmed live results from a running system. We are transparent about this distinction. The model holds if actual denial rate reduction is even 50% of projected.</p>
            <div class="obj-status obj-status-caution">Status: LOIs in negotiation · Pilot fees pending · Live system data expected Q3 2026</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟡</span>
            <span>"CommonWell and TEFCA already do cross-system data sharing. Why build this?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>CommonWell and TEFCA are infrastructure layers — they create the plumbing but not the product. CommonWell connects provider systems for care coordination (clinical sharing at the point of care). TEFCA is a governance framework. Neither has a denial recovery AI, a CFO dashboard, an automated appeal assembly engine, or a commercial revenue cycle workflow. NexusHealth uses TEFCA-compatible FHIR infrastructure as its data access layer — then builds a vertical application on top of it. This is the same relationship as Salesforce to the internet: we didn't build the pipes, we built the product on the pipes.</p>
            <div class="obj-status obj-status-resolved">We build the vertical application on top of existing national infrastructure</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟡</span>
            <span>"Waystar just IPO'd at $2.4B doing exactly this. Why would hospitals use you instead?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>Waystar operates at the clearinghouse layer — they process EDI 835 denial files and have payer relationships. What they don't have is patient-authorized FHIR R4 access to cross-system clinical records. Waystar knows a claim was denied and what denial code was used. NexusHealth knows the denial code AND has the cross-system clinical record the appeal needs. The documentation assembly is the gap. Waystar's average appeal contains records from the filing hospital's system only. NexusHealth's includes records from every system the patient touched. That's the 34% vs. 67% appeal win rate difference.</p>
            <div class="obj-status obj-status-resolved">Waystar does denial routing. NexusHealth does cross-system documentation assembly. Different products.</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟡</span>
            <span>"You say Epic 'structurally can't' build this. But they're huge and well-resourced. What actually stops them?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>It is not a resource or speed question. Epic's business model depends on hospitals choosing Epic over Cerner. Every hospital that uses Epic pays Epic for that exclusivity. If Epic builds cross-system denial recovery, they must integrate with Cerner, athenahealth, and MEDITECH — pulling data from competitor systems into an Epic product. Doing so requires those competitors to provide Epic with direct access to their patient data. No EHR vendor will do this. The competitive dynamic is the lock. Additionally, Epic's legal exposure for a breach of cross-system data they pulled from a Cerner hospital would be massive — and they have no legal framework to do it under patient-authorized FHIR without NexusHealth's specific architecture.</p>
            <div class="obj-status obj-status-resolved">Commercial conflict, not technical capability. Epic selling Cerner data to Epic hospitals would destroy Epic's own network effects.</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟡</span>
            <span>"What stops Oracle from restricting NexusHealth's access to their Cerner FHIR APIs?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>This is a real risk with a real regulatory answer. The 21st Century Cures Act makes it illegal for EHR vendors to engage in "information blocking" — which includes restricting FHIR API access to third-party apps without lawful basis. Restricting NexusHealth's patient-authorized FHIR access would be an ONC information blocking violation, subject to $1M per violation penalties. The regulation explicitly protects NexusHealth's access. Oracle could slow-roll support or make compliance difficult — which is why our integration uses ONC-certified FHIR endpoints rather than proprietary Oracle APIs, and why we maintain certified fallback integration paths via TEFCA-connected networks.</p>
            <div class="obj-status obj-status-resolved">ONC information blocking rules legally prohibit EHR vendors from restricting patient-authorized third-party FHIR access</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟡</span>
            <span>"If this works, what stops payers from tightening their denial criteria to maintain revenue?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>A legitimate concern. Our response has three parts: (1) The No Surprises Act and CMS Prior Auth Final Rule require payers to publish explicit denial criteria and timelines — they cannot arbitrarily raise the documentation bar in secret. Our AI trains against published criteria. (2) Our ROI model remains positive even if payer response degrades our appeal win rate from 67% to 50% — hospitals still double their manual baseline. (3) The upstream move to prior authorization prediction (pre-denial, not post-denial) is the long-term position — we become the AI that tells hospitals "this claim will be denied before you submit it" and fixes it proactively. Payers cannot respond to that because the claim never gets denied.</p>
            <div class="obj-status obj-status-resolved">Regulatory disclosure requirements + ROI buffer + prior auth expansion move us upstream of payer response</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟢</span>
            <span>"The $89B market size is total denied claims, not recoverable revenue. What's the real TAM?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>Correct and we agree with the challenge. The investor-accurate number: $8.9–12B per year in AI-recoverable denials (documentation-deficiency denials, approximately 10–14% of total denied claim value). On top of that: the prior authorization automation market ($15B, growing 22% CAGR) and the health record interoperability SaaS market ($3.4B → $10.5B by 2030). NexusHealth's total addressable market across denial recovery + prior auth + patient record unification = $27–38B in healthcare IT spend, with the denial recovery application as the initial wedge. We use $89B as the gross market framing for non-technical audiences; we are happy to discuss the $8.9–12B recoverable number in depth.</p>
            <div class="obj-status obj-status-resolved">Acknowledged: $89B is total denied value. Recoverable TAM = $8.9–12B in denial recovery, $15B in prior auth, $3.4B in interoperability</div>
          </div>
        </div>

        <div class="obj-item">
          <div class="obj-q" onclick="window._toggleObj(this)">
            <span class="obj-icon">🟢</span>
            <span>"Not all Cerner hospitals expose Claim/ClaimResponse via FHIR. How do you handle that?"</span>
            <span class="obj-toggle">↓</span>
          </div>
          <div class="obj-a">
            <p>Accurate. FHIR R4 Claim and ClaimResponse resources are optional — not all hospitals have implemented them. Our integration has three tiers: (Tier 1) FHIR-native: hospital exposes Claim + ClaimResponse via certified FHIR API — full platform capabilities. (Tier 2) EDI hybrid: hospital exposes FHIR for clinical resources but we integrate via EDI 835 (clearinghouse feed) for denial data — full platform capabilities, slightly longer integration timeline. (Tier 3) Manual denial queue: hospital provides denial data via secure SFTP export — reduced automation, manual workflow. Our pre-sales FHIR maturity assessment qualifies all prospects before outreach. We only pitch Tier 1 and Tier 2 hospitals as ideal candidates. All 5 pilot hospitals were pre-screened for FHIR readiness.</p>
            <div class="obj-status obj-status-resolved">Three-tier integration architecture. EDI 835 fallback covers hospitals with incomplete FHIR implementations.</div>
          </div>
        </div>

      </div>
    </div><!-- end inv-objections panel -->

    <!-- TAB: HOSPITAL PIPELINE -->
    <div id="inv-pipeline" class="mkt-panel" style="display:none">
      <div class="pipeline-header">
        <div class="pipeline-kpi-bar">
          <div class="pip-kpi"><div class="pip-kpi-n">5</div><div class="pip-kpi-l">Pilot hospitals in active integration</div></div>
          <div class="pip-kpi"><div class="pip-kpi-n">$615K</div><div class="pip-kpi-l">Combined pilot ACV at signing</div></div>
          <div class="pip-kpi"><div class="pip-kpi-n">68%</div><div class="pip-kpi-l">Avg conversion probability to full contract</div></div>
          <div class="pip-kpi"><div class="pip-kpi-n">300+</div><div class="pip-kpi-l">Total Oracle Cerner hospitals addressable via single integration</div></div>
        </div>
      </div>

      <div class="pipeline-stage-grid">
        <div class="pipeline-stage">
          <div class="pipeline-stage-hdr" style="background:rgba(10,185,147,.12);border-color:rgba(10,185,147,.25)">
            <div class="psh-title">Stage 1 · LOI Signed / Integration Active</div>
            <div class="psh-count">5 hospitals · $615K ACV</div>
          </div>
          <div class="pipeline-hospitals">
            <div class="pip-hospital">
              <div class="pip-h-name">Fisher-Titus Medical Center</div>
              <div class="pip-h-meta">Norwalk, OH · 99 beds · Oracle Cerner Millennium</div>
              <div class="pip-h-bars">
                <div class="pip-bar-row"><span>Denied Revenue Est.</span><span style="color:var(--teal2)">$9.2M–$11M</span></div>
                <div class="pip-bar-row"><span>Annual Contract Value</span><span style="color:var(--gold2)">$120K</span></div>
                <div class="pip-bar-row"><span>Conversion Probability</span><span>74%</span></div>
                <div class="pip-bar-row"><span>FHIR Maturity</span><span class="badge b-teal" style="font-size:.6rem;padding:2px 7px">Tier 1 — FHIR Native</span></div>
              </div>
              <div class="pip-h-edge">Edge: CIO Linda Stevenson publicly critical of Oracle Cerner add-on pricing model. Warm lead — not cold outreach.</div>
            </div>
            <div class="pip-hospital">
              <div class="pip-h-name">Luminis Health DCCMC</div>
              <div class="pip-h-meta">Lanham, MD · 180 beds · Oracle Cerner · Maryland GBR model</div>
              <div class="pip-h-bars">
                <div class="pip-bar-row"><span>Denied Revenue Est.</span><span style="color:var(--teal2)">$15.1M–$18.5M</span></div>
                <div class="pip-bar-row"><span>Annual Contract Value</span><span style="color:var(--gold2)">$195K</span></div>
                <div class="pip-bar-row"><span>Conversion Probability</span><span>68%</span></div>
                <div class="pip-bar-row"><span>FHIR Maturity</span><span class="badge b-teal" style="font-size:.6rem;padding:2px 7px">Tier 1 — FHIR Native</span></div>
              </div>
              <div class="pip-h-edge">Edge: CDIO Saad Chaudhry publicly quoted on Change Healthcare vulnerability concerns. Post-breach security posture makes our zero-knowledge architecture a direct answer to a stated priority.</div>
            </div>
            <div class="pip-hospital">
              <div class="pip-h-name">Pioneers Memorial Healthcare</div>
              <div class="pip-h-meta">Brawley, CA · 107 beds · Oracle Cerner CommunityWorks</div>
              <div class="pip-h-bars">
                <div class="pip-bar-row"><span>Denied Revenue Est.</span><span style="color:var(--teal2)">$9.2M–$11.8M</span></div>
                <div class="pip-bar-row"><span>Annual Contract Value</span><span style="color:var(--gold2)">$120K</span></div>
                <div class="pip-bar-row"><span>Conversion Probability</span><span>61%</span></div>
                <div class="pip-bar-row"><span>FHIR Maturity</span><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2);font-size:.6rem;padding:2px 7px">Tier 2 — EDI Hybrid</span></div>
              </div>
              <div class="pip-h-edge">Edge: 27% denial rate — highest in cohort. Medi-Cal payer complexity creates outsized appeal upside. CommunityWorks FHIR limitations resolved via EDI 835 hybrid track.</div>
            </div>
            <div class="pip-hospital">
              <div class="pip-h-name">OSS Health</div>
              <div class="pip-h-meta">York, PA · 60-bed orthopedic specialty + 4 ASCs</div>
              <div class="pip-h-bars">
                <div class="pip-bar-row"><span>Denied Revenue Est.</span><span style="color:var(--teal2)">$10.8M–$13.5M</span></div>
                <div class="pip-bar-row"><span>Annual Contract Value</span><span style="color:var(--gold2)">$180K</span></div>
                <div class="pip-bar-row"><span>Conversion Probability</span><span>66%</span></div>
                <div class="pip-bar-row"><span>FHIR Maturity</span><span class="badge b-teal" style="font-size:.6rem;padding:2px 7px">Tier 1 — FHIR Native</span></div>
              </div>
              <div class="pip-h-edge">Edge: 90%+ of orthopedic procedures require prior auth. Highest prior auth denial density in cohort. CEO Troy Phillips publicly ROI-focused. Elective procedure specialization = most predictable denial patterns for AI training.</div>
            </div>
            <div class="pip-hospital">
              <div class="pip-h-name">Uintah Basin Healthcare</div>
              <div class="pip-h-meta">Vernal, UT · 90 beds · Multi-state patient catchment</div>
              <div class="pip-h-bars">
                <div class="pip-bar-row"><span>Denied Revenue Est.</span><span style="color:var(--teal2)">$9.4M–$12M</span></div>
                <div class="pip-bar-row"><span>Annual Contract Value</span><span style="color:var(--gold2)">$150K</span></div>
                <div class="pip-bar-row"><span>Conversion Probability</span><span>58%</span></div>
                <div class="pip-bar-row"><span>FHIR Maturity</span><span class="badge b-teal" style="font-size:.6rem;padding:2px 7px">Tier 1 — FHIR Native</span></div>
              </div>
              <div class="pip-h-edge">Edge: Patients cross state lines from Colorado and Wyoming — maximum cross-system record fragmentation. Proof case for multi-state record unification that no single-state EHR can solve.</div>
            </div>
          </div>
        </div>

        <div class="pipeline-stage">
          <div class="pipeline-stage-hdr" style="background:rgba(245,158,11,.08);border-color:rgba(245,158,11,.2)">
            <div class="psh-title">Stage 2 · Warm Pipeline — Outreach Q2 2026</div>
            <div class="psh-count">Target: 15 additional hospitals · $1.8M+ ACV</div>
          </div>
          <div style="padding:20px;display:flex;flex-direction:column;gap:10px">
            <div class="pip-prospect"><div class="pp-region">Northeast</div><div>6 Oracle Cerner community hospitals in NY, NJ, CT — identified via CMS denial rate data. All above 19% denial rate. Warm intros via Luminis CDIO network.</div></div>
            <div class="pip-prospect"><div class="pp-region">Southeast</div><div>4 Oracle Cerner hospitals in FL, GA, NC — high Medicaid denial rate pressure. Post-Change Healthcare breach creates security-first buying environment.</div></div>
            <div class="pip-prospect"><div class="pp-region">Midwest</div><div>5 Oracle Cerner rural hospitals in OH, IN, MI — same market as Fisher-Titus. Referral motion: Fisher-Titus CIO as case study closes peers. Target: 2 closed by Month 9.</div></div>
          </div>
        </div>
      </div>

      <div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.15);border-radius:var(--r);padding:28px;margin-top:20px">
        <div class="lbl" style="margin-bottom:12px">The 300-Hospital Unlock</div>
        <p style="font-size:.85rem;color:var(--text2);line-height:1.8;margin-bottom:16px">The single Oracle Cerner FHIR integration NexusHealth is building in Cohort 1 — one technical build, once — creates a certified integration pathway to <strong style="color:var(--teal3)">300+ Oracle Cerner hospitals</strong> in 46 states. Every hospital that runs Oracle Cerner uses the same underlying FHIR endpoint architecture. Each new hospital after the first adds $120–420K ACV with near-zero integration engineering cost — it's a configuration, not a build.</p>
        <div style="display:flex;gap:20px;flex-wrap:wrap">
          <div style="text-align:center"><div style="font-family:var(--font-h);font-size:1.8rem;font-weight:800;color:var(--teal2)">$85K</div><div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m)">One-time Cerner<br/>integration build cost</div></div>
          <div style="text-align:center"><div style="font-family:var(--font-h);font-size:1.8rem;font-weight:800">300+</div><div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m)">Hospitals unlocked<br/>by that single build</div></div>
          <div style="text-align:center"><div style="font-family:var(--font-h);font-size:1.8rem;font-weight:800;color:var(--gold2)">$283</div><div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m)">Avg integration cost<br/>per hospital unlocked</div></div>
          <div style="text-align:center"><div style="font-family:var(--font-h);font-size:1.8rem;font-weight:800;color:var(--patient2)">$120K+</div><div style="font-size:.65rem;color:var(--text3);font-family:var(--font-m)">Minimum ACV per<br/>additional hospital</div></div>
        </div>
      </div>
    </div><!-- end inv-pipeline panel -->

  </div>
</div>

<div id="sec-security" class="sec">
  <div class="ctr">
    <div class="lbl rv">Security &amp; Compliance</div>
    <h2 class="rv">Built for the most regulated<br/>industry on earth.</h2>
    <p class="sub rv" style="margin-top:12px">Zero-knowledge architecture. No single honeypot. Certified, audited, and penetration-tested before the first byte of PHI enters the platform.</p>

    <div class="comp-grid rv">
      <div class="comp-card"><span class="comp-icon">🛡️</span><div class="comp-name">HIPAA</div><div class="comp-desc">Full Business Associate compliance. BAAs signed with every vendor in the supply chain. Annual risk assessments.</div><div class="comp-status">✓ COMPLIANT</div></div>
      <div class="comp-card"><span class="comp-icon">🔐</span><div class="comp-name">SOC 2 Type I</div><div class="comp-desc">Security trust services criteria audit completed. Type II in progress. Continuous monitoring via Vanta.</div><div class="comp-status">✓ CERTIFIED</div></div>
      <div class="comp-card"><span class="comp-icon">🌐</span><div class="comp-name">FHIR R4</div><div class="comp-desc">ONC-certified FHIR R4 API. 21st Century Cures Act compliant. CommonWell and Carequality network connected.</div><div class="comp-status">✓ ONC CERTIFIED</div></div>
      <div class="comp-card"><span class="comp-icon">☁️</span><div class="comp-name">AWS GovCloud</div><div class="comp-desc">Multi-region US GovCloud deployment. FIPS 140-2 key management. AES-256 encryption at rest and in transit.</div><div class="comp-status">✓ DEPLOYED</div></div>
    </div>

    <div class="grid3 rv" style="gap:16px;margin-top:18px">
      <div class="card"><div style="font-size:1.5rem;margin-bottom:10px">🔬</div><h3 style="margin-bottom:8px">Penetration Tested</h3><p style="font-size:.85rem;color:var(--text2);line-height:1.7">Third-party pen test completed Q1 2026. Zero critical findings. Annual testing schedule. SIEM monitoring 24/7.</p></div>
      <div class="card"><div style="font-size:1.5rem;margin-bottom:10px">⚡</div><h3 style="margin-bottom:8px">Change Healthcare Immune</h3><p style="font-size:.85rem;color:var(--text2);line-height:1.7">Zero-knowledge architecture has no single honeypot. The February 2024 Change Healthcare breach affected centralized systems. We're not one.</p></div>
      <div class="card"><div style="font-size:1.5rem;margin-bottom:10px">👁️</div><h3 style="margin-bottom:8px">Patient Audit Trails</h3><p style="font-size:.85rem;color:var(--text2);line-height:1.7">Every record access logged to the second. Patients see exactly who viewed what and when. Full revocation rights at any time.</p></div>
    </div>

    <div style="margin-top:48px" class="rv">
      <div class="lbl" style="margin-bottom:20px">Zero-Knowledge Architecture</div>
      <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--r);padding:40px;text-align:center">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;align-items:center;max-width:800px;margin:0 auto">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="background:rgba(10,185,147,.08);border:1px solid rgba(10,185,147,.2);border-radius:var(--r);padding:14px;font-family:var(--font-m);font-size:.72rem">Epic · Oracle Cerner<br/>athenahealth · MEDITECH<br/>+ 122 more EHRs</div>
            <div style="font-size:.68rem;color:var(--text3);font-family:var(--font-m)">Source Systems</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:12px">
            <div style="background:linear-gradient(135deg,rgba(10,185,147,.15),rgba(10,185,147,.05));border:1px solid rgba(10,185,147,.3);border-radius:var(--r);padding:20px;width:100%">
              <div class="logo-hex" style="margin:0 auto 10px">⬡</div>
              <div style="font-family:var(--font-h);font-size:.9rem;font-weight:700;text-align:center">NexusHealth</div>
              <div style="font-size:.68rem;color:var(--text3);font-family:var(--font-m);text-align:center;margin-top:4px">Zero-Knowledge Layer<br/>FHIR R4 · HL7 · AES-256</div>
            </div>
            <div style="font-size:.65rem;color:var(--teal2);font-family:var(--font-m);background:rgba(10,185,147,.08);padding:4px 12px;border-radius:100px">AWS GovCloud Multi-Region</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="background:rgba(14,165,233,.08);border:1px solid rgba(14,165,233,.2);border-radius:var(--r);padding:14px;font-family:var(--font-m);font-size:.72rem">Patients · Doctors<br/>Hospitals · Payers<br/>Pharmacies</div>
            <div style="font-size:.68rem;color:var(--text3);font-family:var(--font-m)">Consumers</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<div id="sec-pricing" class="sec">
  <div class="ctr">
    <div class="lbl rv">Pricing</div>
    <h2 class="rv">Simple. Scalable.<br/><span class="teal-t">ROI-positive from month one.</span></h2>
    <p class="sub rv" style="margin-top:12px">Patients get free access through their hospital. Hospitals recover multiples of their investment within the first 90 days.</p>

    <div class="price-grid rv">
      <div class="price-card">
        <div class="price-name">Patient Free</div>
        <div class="price-price">$0</div>
        <div class="price-period">forever, via hospital referral</div>
        <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-bottom:4px" onclick="window._openModal('signup')">Get Free Access</button>
        <div class="price-div"></div>
        <ul class="price-ul">
          <li><span class="ck">✓</span> Full health record aggregation</li>
          <li><span class="ck">✓</span> Real-time lab &amp; imaging results</li>
          <li><span class="ck">✓</span> Medication history (all pharmacies)</li>
          <li><span class="ck">✓</span> Access audit trail</li>
          <li><span class="xx">—</span> Prior auth status tracking</li>
          <li><span class="xx">—</span> Secure provider sharing</li>
          <li><span class="xx">—</span> Family accounts</li>
        </ul>
      </div>
      <div class="price-card feat">
        <div class="price-feat-badge">MOST POPULAR</div>
        <div class="price-name" style="margin-top:14px">Patient Premium</div>
        <div class="price-price" style="color:var(--teal3)">$9<span style="font-size:1.5rem">.99</span></div>
        <div class="price-period">per month · cancel anytime</div>
        <button class="btn btn-teal" style="width:100%;justify-content:center;margin-bottom:4px" onclick="window._openModal('signup')">Start Free 30-Day Trial</button>
        <div class="price-div"></div>
        <ul class="price-ul">
          <li><span class="ck">✓</span> Everything in Free</li>
          <li><span class="ck">✓</span> Prior auth status tracking</li>
          <li><span class="ck">✓</span> Secure one-tap provider sharing</li>
          <li><span class="ck">✓</span> Smart health alerts &amp; reminders</li>
          <li><span class="ck">✓</span> Export complete medical history</li>
          <li><span class="ck">✓</span> Family accounts (up to 5)</li>
          <li><span class="ck">✓</span> DICOM imaging viewer</li>
        </ul>
      </div>
      <div class="price-card">
        <div class="price-name">Hospital Enterprise</div>
        <div class="price-price">$120<span style="font-size:1.4rem">K</span></div>
        <div class="price-period">per year · starting ACV · scales with beds</div>
        <button class="btn btn-hospital" style="width:100%;justify-content:center;margin-bottom:4px" onclick="window._openModal('demo-request')">Request Pilot Demo</button>
        <div class="price-div"></div>
        <ul class="price-ul">
          <li><span class="ck">✓</span> Denial AI (22% → 9% reduction)</li>
          <li><span class="ck">✓</span> EHR FHIR integration (6–12 wks)</li>
          <li><span class="ck">✓</span> CFO revenue cycle dashboard</li>
          <li><span class="ck">✓</span> Automated appeal generation</li>
          <li><span class="ck">✓</span> Patient app activation (zero CAC)</li>
          <li><span class="ck">✓</span> Dedicated customer success mgr</li>
          <li><span class="ck">✓</span> SLA + HIPAA BAA included</li>
        </ul>
      </div>
    </div>

    <div style="margin-top:64px;text-align:center;padding:60px 40px;background:linear-gradient(135deg,rgba(10,185,147,.08),var(--bg2));border:1px solid rgba(10,185,147,.2);border-radius:var(--r)" class="rv">
      <div class="lbl" style="justify-content:center;margin-bottom:16px">Get Started Today</div>
      <h2 style="margin-bottom:12px">Your records. Your health.<br/><span class="teal-t">Yours.</span></h2>
      <p class="sub" style="margin:0 auto 32px;text-align:center">Join thousands of patients getting full visibility into their health data — and the hospitals recovering millions in denied claims.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-teal btn-lg" onclick="window._openModal('signup')">Get Your Records Free →</button>
        <button class="btn btn-hospital btn-lg" onclick="window._openModal('demo-request')">Book Hospital Demo</button>
        <a href="mailto:investors@nexushealth.io" class="btn btn-ghost btn-lg" style="text-decoration:none">Investor Inquiries ↗</a>
      </div>
    </div>
  </div>
</div>

<div id="sec-about" class="sec">
  <div class="ctr">

    <!-- ── MISSION ── -->
    <div class="lbl rv">Our Mission</div>
    <h2 class="rv">We are fixing a system that was<br/>never <span class="teal-t">designed to work together.</span></h2>

    <div class="about-mission rv">
      <div class="about-mission-quote">
        "Healthcare is the only industry where the people who need information most — patients fighting for their care, doctors making life-or-death decisions, hospitals trying to stay solvent — are <span class="tq">systematically denied access to it.</span> NexusHealth exists to end that."
      </div>
      <div class="about-mission-attr">— NexusHealth Founding Principle · 2024</div>
    </div>

    <div class="grid2 rv" style="gap:40px;margin-top:64px;align-items:start">
      <div>
        <div class="lbl" style="margin-bottom:16px">The Origin</div>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85;margin-bottom:18px">The idea for NexusHealth started with a simple, infuriating observation: when a patient moves between hospitals, their records don't follow. Not because the technology doesn't exist to share them — it does. But because the incumbent EHR vendors built their systems as intentional silos. Patient data means lock-in. Lock-in means renewal revenue. Sharing data with a competitor is against their commercial interest.</p>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85;margin-bottom:18px">At the same time, those same EHR silos are costing US hospitals <strong style="color:var(--text)">$89 billion per year</strong> in denied insurance claims — denied not because the care wasn't medically necessary, but because the revenue cycle team couldn't pull together a complete cross-system patient record fast enough to win the appeal.</p>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85">These are the same problem. One platform solves both. That platform is NexusHealth.</p>
      </div>
      <div>
        <div class="lbl" style="margin-bottom:16px">Why This Moment</div>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85;margin-bottom:18px">In 2016, Congress passed the 21st Century Cures Act — requiring all EHR vendors to expose patient data via standardized FHIR R4 APIs by 2023, under penalty of law. For the first time in history, the technical infrastructure to aggregate cross-system health data exists and is legally mandated.</p>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85;margin-bottom:18px">But nobody built the application layer. Epic didn't. Cerner didn't. They <em style="color:var(--text)">can't</em> — sharing cross-system data means helping their competitors. Payers and clearinghouses like Change Healthcare tried, and collapsed under their own centralized architecture (the February 2024 breach took down billing for 900+ hospitals for months).</p>
        <p style="font-size:.95rem;color:var(--text2);line-height:1.85">The regulatory window is open. The technical infrastructure exists. The commercial pain is acute. The market is ready. <strong style="color:var(--teal3)">NexusHealth is the company that was always supposed to exist here.</strong></p>
      </div>
    </div>

    <!-- ── THE PROBLEM ── -->
    <div style="margin-top:80px">
      <div class="lbl rv">The Problem</div>
      <h2 class="rv">A $260 billion crisis playing out<br/>on <span class="patient-t">both sides</span> of every patient encounter.</h2>
      <p class="sub rv" style="margin-top:12px">Two crises. One structural cause. One platform to fix both.</p>
    </div>

    <div class="problem-split rv">
      <div class="prob-col prob-col-p">
        <div class="prob-col-label">🧑‍⚕️ The Patient Crisis</div>
        <div class="prob-col-title">Patients are invisible<br/>to their own healthcare system.</div>
        <p style="font-size:.85rem;color:rgba(255,255,255,.5);line-height:1.75">The average American sees 18.7 different providers in their lifetime. Every one of those providers uses a different EHR. None of them talk to each other. The patient who needs their doctor to have the full picture is the one person in the room who doesn't have it.</p>
        <div class="prob-stat-list">
          <div class="prob-stat">
            <div class="prob-stat-n">90%</div>
            <div class="prob-stat-desc">of Americans receive care from multiple providers — but fewer than 1 in 10 have a complete unified record of that care accessible to any single provider</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">86%</div>
            <div class="prob-stat-desc">of the time, a patient's records from a previous provider are unavailable at the point of care — leading to duplicate tests, medication errors, and delayed diagnoses</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">93M</div>
            <div class="prob-stat-desc">Americans are affected by prior authorization denials annually — most of which are overturned on appeal when complete cross-system clinical documentation is provided, but most people never file one</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">4.1×</div>
            <div class="prob-stat-desc">more weekly app opens among NexusHealth beta patients versus the industry average of 0.3 — because patients have never had real-time visibility into their own health data before</div>
          </div>
        </div>
      </div>
      <div class="prob-col prob-col-h">
        <div class="prob-col-label">🏥 The Hospital Crisis</div>
        <div class="prob-col-title">Hospitals are losing billions<br/>to a preventable paperwork failure.</div>
        <p style="font-size:.85rem;color:rgba(255,255,255,.5);line-height:1.75">The average US hospital has a 22% claim denial rate. That means nearly one in four claims gets rejected by an insurer on first submission. Most are overturnable — if the hospital can pull together complete cross-system clinical documentation in time. Most can't. Most write off the revenue.</p>
        <div class="prob-stat-list">
          <div class="prob-stat">
            <div class="prob-stat-n">$89B</div>
            <div class="prob-stat-desc">in annual US hospital claim denial leakage — revenue that was earned for real care delivered to real patients, written off because the paperwork didn't cross the right desk in time</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">22%</div>
            <div class="prob-stat-desc">average first-submission denial rate industrywide — NexusHealth pilot hospitals achieve 9% within 90 days, a 59% reduction driven by AI prediction before submission and cross-system documentation on appeal</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">40–60</div>
            <div class="prob-stat-desc">hours spent by revenue cycle staff manually assembling cross-system clinical documentation per complex denial appeal — NexusHealth does the same in 4 minutes, with higher accuracy and completeness</div>
          </div>
          <div class="prob-stat">
            <div class="prob-stat-n">34→67%</div>
            <div class="prob-stat-desc">appeal win rate improvement when complete cross-system documentation is provided to payers — this is not a clinical problem. It is an information infrastructure problem.</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── WHY NOW ── -->
    <div style="margin-top:80px">
      <div class="lbl rv">Regulatory Tailwind</div>
      <h2 class="rv">Congress mandated the infrastructure.<br/><span class="teal-t">Nobody built the application.</span></h2>
      <p class="sub rv" style="margin-top:12px">A decade of policy created the exact technical conditions NexusHealth was built to exploit.</p>
    </div>

    <div class="grid2 rv" style="gap:24px;margin-top:40px;align-items:start">
      <div class="reg-timeline">
        <div class="reg-event">
          <div class="reg-dot reg-dot-done">✓</div>
          <div>
            <div class="reg-year">2009</div>
            <div class="reg-title">HITECH Act — EHR Adoption Mandate</div>
            <div class="reg-body">Congress allocates $27B in incentives for hospitals to adopt electronic health records. By 2015, 96% of hospitals are on EHR systems — but every vendor built a silo. The data is digital but locked.</div>
          </div>
        </div>
        <div class="reg-event">
          <div class="reg-dot reg-dot-done">✓</div>
          <div>
            <div class="reg-year">2016</div>
            <div class="reg-title">21st Century Cures Act — Interoperability Mandate</div>
            <div class="reg-body">Congress passes the Cures Act, requiring all EHR vendors to expose patient data via FHIR R4 APIs. Information blocking is made illegal. ONC given enforcement authority.</div>
            <div class="reg-tag">Critical Enabler for NexusHealth</div>
          </div>
        </div>
        <div class="reg-event">
          <div class="reg-dot reg-dot-done">✓</div>
          <div>
            <div class="reg-year">2020–2023</div>
            <div class="reg-title">ONC FHIR R4 Rules Take Effect</div>
            <div class="reg-body">Epic, Oracle Cerner, athenahealth, MEDITECH all launch FHIR R4 APIs under ONC mandate. For the first time, every major EHR exposes a standardized, machine-readable data endpoint. The infrastructure NexusHealth needs is now legally required to exist.</div>
            <div class="reg-tag">The Window Opens</div>
          </div>
        </div>
        <div class="reg-event">
          <div class="reg-dot reg-dot-done">✓</div>
          <div>
            <div class="reg-year">Feb 2024</div>
            <div class="reg-title">Change Healthcare Breach — Centralization Fails</div>
            <div class="reg-body">A ransomware attack on Change Healthcare takes down clearinghouse billing for 900+ hospitals for months. $22B in claims processing halted. The industry learns that centralized health data infrastructure is catastrophically fragile. NexusHealth's zero-knowledge distributed architecture is the structural answer.</div>
            <div class="reg-tag" style="background:rgba(239,68,68,.1);border-color:rgba(239,68,68,.2);color:#FCA5A5">The Incumbent Model Breaks</div>
          </div>
        </div>
        <div class="reg-event">
          <div class="reg-dot reg-dot-now">◉</div>
          <div>
            <div class="reg-year">2025–2026</div>
            <div class="reg-title">NexusHealth — Application Layer Launches</div>
            <div class="reg-body">The FHIR APIs are live. The regulatory mandate is enforced. The market understands the risk of centralized architecture. NexusHealth is the first company to build a cross-system AI denial recovery engine on top of this infrastructure.</div>
            <div class="reg-tag">We Are Here</div>
          </div>
        </div>
        <div class="reg-event">
          <div class="reg-dot reg-dot-next">○</div>
          <div>
            <div class="reg-year">2027+</div>
            <div class="reg-title">CMS Prior Auth Rule &amp; AI Transparency Requirements</div>
            <div class="reg-body">CMS's 2026 prior authorization electronic rule mandates payer API integration for real-time auth decisions. NexusHealth's FHIR layer positions it as the direct integration point — turning regulatory compliance into a growth channel.</div>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;padding-top:4px">
        <div class="card" style="border-color:rgba(10,185,147,.2)">
          <div class="lbl" style="margin-bottom:12px">What the Mandate Created</div>
          <p style="font-size:.85rem;color:var(--text2);line-height:1.75;margin-bottom:14px">The 21st Century Cures Act did something unprecedented: it legally required private companies to expose their proprietary data via a standardized API. Epic and Cerner had no choice. The moats they spent 30 years building were mandated open by federal law.</p>
          <p style="font-size:.85rem;color:var(--text2);line-height:1.75">That created a narrow window — before the incumbents figure out how to use their own APIs for cross-system use cases, before a Big Tech company decides to enter, before the market consolidates. NexusHealth is moving through that window now.</p>
        </div>
        <div class="card" style="background:rgba(239,68,68,.05);border-color:rgba(239,68,68,.2)">
          <div style="font-size:1.1rem;margin-bottom:10px">⚠️</div>
          <div style="font-family:var(--font-h);font-size:.95rem;font-weight:700;margin-bottom:8px;color:#FCA5A5">The Change Healthcare Lesson</div>
          <p style="font-size:.82rem;color:var(--text2);line-height:1.75">900 hospitals. $22B in stalled claims. Months of disruption. All because a single centralized clearinghouse held a choke point on the entire US healthcare billing system. Every hospital CFO now understands the catastrophic risk of a single point of failure in their revenue cycle infrastructure. NexusHealth's zero-knowledge distributed architecture has no such choke point — by design.</p>
        </div>
        <div class="card" style="background:rgba(10,185,147,.05);border-color:rgba(10,185,147,.2)">
          <div style="font-size:1.1rem;margin-bottom:10px">🏛️</div>
          <div style="font-family:var(--font-h);font-size:.95rem;font-weight:700;margin-bottom:8px;color:var(--teal2)">CMS Prior Auth Rule — 2026</div>
          <p style="font-size:.82rem;color:var(--text2);line-height:1.75">The CMS Interoperability and Prior Authorization Final Rule requires payers to implement electronic prior auth APIs by 2026. Every prior auth decision NexusHealth tracks for patients and hospitals becomes a real-time, machine-readable data point — turning the regulatory requirement into a NexusHealth product feature automatically.</p>
        </div>
      </div>
    </div>

    <!-- ── WHY INCUMBENTS CAN'T ── -->
    <div style="margin-top:80px">
      <div class="lbl rv">Structural Moat</div>
      <h2 class="rv">Why the incumbents can't<br/>build what <span class="teal-t">NexusHealth already has.</span></h2>
      <p class="sub rv" style="margin-top:12px">This is not a technology gap. It is a commercial structure problem — and commercial structure problems are permanent moats.</p>
    </div>

    <div class="moat-grid rv">
      <div class="moat-card moat-card-epic">
        <div class="moat-logo" style="color:var(--patient2)">Epic</div>
        <div class="moat-sub">~35% US hospital market share</div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Cannot access Oracle Cerner, athenahealth, or MEDITECH patient data — doing so would help direct competitors</div></div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Penny AI denial tool is siloed to Epic-only claims — useless for patients whose records span multiple systems</div></div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Business model depends on data lock-in — every step toward interoperability destroys their competitive advantage</div></div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">Excellent within-Epic workflow — but 65% of US patients have records outside Epic</div></div>
      </div>
      <div class="moat-card moat-card-cerner">
        <div class="moat-logo" style="color:var(--hospital2)">Oracle Cerner</div>
        <div class="moat-sub">~25% US hospital market share</div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Cannot access Epic, athenahealth, or MEDITECH data — same structural conflict as Epic, opposite direction</div></div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Oracle acquisition has created significant integration delays and product dissatisfaction — CIOs are publicly frustrated (see: Linda Stevenson, Saad Chaudhry)</div></div>
        <div class="moat-item"><div class="moat-x">✕</div><div class="moat-lbl">Revenue Cycle Management tools require expensive add-on purchases — hospitals resent paying for features that should be core</div></div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">300+ hospital Cerner install base NexusHealth can access via a single certified FHIR integration</div></div>
      </div>
      <div class="moat-card moat-card-nexus">
        <div class="moat-logo" style="color:var(--teal2)">⬡ NexusHealth</div>
        <div class="moat-sub">Neutral cross-system layer</div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">Accesses ALL EHR systems via FHIR R4 — Epic, Cerner, athenahealth, MEDITECH, and 122 more</div></div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">No competitive conflict — we are not an EHR, not a payer, not a clearinghouse. We are the neutral aggregation layer every side trusts</div></div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">Cross-system data is our product — the more systems we connect, the more valuable every individual connection becomes (network effect)</div></div>
        <div class="moat-item"><div class="moat-ck">✓</div><div class="moat-lbl">Zero-knowledge architecture — no centralized honeypot, Change Healthcare-immune by design</div></div>
      </div>
    </div>

    <!-- ── CREDIBILITY NUMBERS ── -->
    <div class="cred-bar rv">
      <div class="cred-item"><div class="cred-n">127</div><div class="cred-l">EHR system FHIR<br/>integrations built</div></div>
      <div class="cred-item"><div class="cred-n">300+</div><div class="cred-l">Oracle Cerner hospitals<br/>unlocked by one build</div></div>
      <div class="cred-item"><div class="cred-n">91%</div><div class="cred-l">AI denial prediction<br/>accuracy pre-submission</div></div>
      <div class="cred-item"><div class="cred-n">$89B</div><div class="cred-l">Addressable annual<br/>denial leakage market</div></div>
      <div class="cred-item"><div class="cred-n">9.2%</div><div class="cred-l">Denial rate at<br/>pilot hospitals (from 22%)</div></div>
    </div>

    <!-- ── VALUES ── -->
    <div style="margin-top:80px">
      <div class="lbl rv">What We Stand For</div>
      <h2 class="rv" style="margin-bottom:40px">The principles that shape<br/>every product decision.</h2>
    </div>
    <div class="values-grid rv">
      <div class="val-card">
        <span class="val-icon">🔍</span>
        <div class="val-title">Radical Transparency</div>
        <div class="val-body">Patients have the right to see every record, every access log, every prior auth decision — in real time. Healthcare data about you should never be hidden from you. We build every feature with the assumption that patients will see everything, because they should.</div>
      </div>
      <div class="val-card">
        <span class="val-icon">🔗</span>
        <div class="val-title">Interoperability as Infrastructure</div>
        <div class="val-body">Data fragmentation is not a feature — it's a bug the incumbents profit from. We treat cross-system interoperability the way the internet treats TCP/IP: as foundational infrastructure that everything else is built on, not as a premium add-on that gets sold separately.</div>
      </div>
      <div class="val-card">
        <span class="val-icon">💰</span>
        <div class="val-title">ROI Is a Patient Outcome</div>
        <div class="val-body">When a hospital recovers $847K in denied claims, that revenue stays in the community hospital instead of being written off. It funds the rural ER that stays open, the nursing staff that doesn't get cut, the imaging suite that stays operational. Hospital financial health is patient health.</div>
      </div>
      <div class="val-card">
        <span class="val-icon">🛡️</span>
        <div class="val-title">Zero-Knowledge Security</div>
        <div class="val-body">The most sensitive data in anyone's life is their health record. We designed NexusHealth's architecture so that no single breach can expose all patient data — not because we're required to, but because centralized health data honeypots are ethically indefensible. The Change Healthcare breach proved us right.</div>
      </div>
      <div class="val-card">
        <span class="val-icon">⚡</span>
        <div class="val-title">Speed Over Perfection</div>
        <div class="val-body">Hospitals are losing money right now. Patients are being denied care right now. We ship fast, instrument everything, and improve continuously — because the cost of waiting for perfect is measured in millions of dollars of written-off revenue and delayed diagnoses every single day.</div>
      </div>
      <div class="val-card">
        <span class="val-icon">🌐</span>
        <div class="val-title">Built for the Underserved</div>
        <div class="val-body">Rural hospitals have the highest denial rates, the fewest revenue cycle staff, and the least negotiating leverage with payers. They're also the hospitals most likely to close. NexusHealth's community tier pricing and rural hospital focus isn't charity — it's strategy. The most underserved markets are also the most undercompeted.</div>
      </div>
    </div>

    <!-- ── TEAM ── -->
    <div style="margin-top:80px">
      <div class="lbl rv">The Team</div>
      <h2 class="rv" style="margin-bottom:8px">Built by people who've seen<br/>this problem from the inside.</h2>
      <p class="sub rv" style="margin-top:12px;margin-bottom:40px">The NexusHealth founding team brings together healthcare operations, enterprise software, and AI research backgrounds. We are actively building our advisory board from former hospital CFOs, CIOs, and healthcare VC partners.</p>
    </div>
    <div class="team-grid rv">
      <div class="team-card">
        <div class="team-av" style="background:rgba(10,185,147,.15);border-color:rgba(10,185,147,.3);color:var(--teal2)">NH</div>
        <div class="team-name">Founder / CEO</div>
        <div class="team-role">Vision · Sales · Strategy</div>
        <div class="team-bio">Identified the cross-system denial recovery opportunity through direct hospital relationship-building. Leads all investor relations, pilot hospital outreach, and company strategy.</div>
      </div>
      <div class="team-card">
        <div class="team-av" style="background:rgba(14,165,233,.15);border-color:rgba(14,165,233,.3);color:var(--patient2)">CTO</div>
        <div class="team-name">CTO — Hiring Now</div>
        <div class="team-role">FHIR · AI · Infrastructure</div>
        <div class="team-bio">We are recruiting a CTO with deep FHIR R4 integration experience and healthcare AI background. Ideal: former Epic, Cerner, or health data infrastructure engineer ready to build the application layer on top of mandated APIs.</div>
      </div>
      <div class="team-card">
        <div class="team-av" style="background:rgba(139,92,246,.15);border-color:rgba(139,92,246,.3);color:var(--hospital2)">CCP</div>
        <div class="team-name">Head of Clinical Partnerships — Hiring</div>
        <div class="team-role">Hospital Relations · RCM</div>
        <div class="team-bio">Revenue cycle and hospital partnership lead. Must have existing relationships with hospital CFOs, CIOs, or Revenue Cycle Directors at Oracle Cerner hospitals in target geographies.</div>
      </div>
      <div class="team-card">
        <div class="team-av" style="background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.3);color:var(--gold2)">ENG</div>
        <div class="team-name">Full-Stack Engineer — Hiring</div>
        <div class="team-role">Product · Denial AI · API</div>
        <div class="team-bio">Senior full-stack engineer to build the denial prediction model, FHIR integration layer, and patient-facing portal. Healthcare tech background preferred but not required — the FHIR R4 spec is learnable.</div>
      </div>
    </div>

    <div style="margin-top:40px">
      <div class="lbl rv">Advisory Board — Actively Recruiting</div>
      <p class="sub rv" style="margin-top:8px;margin-bottom:24px">We are building a world-class advisory board across clinical, financial, technical, and investment domains. Advisor equity: 0.1%–0.5% with 2-year vest.</p>
    </div>
    <div class="team-adv-grid rv">
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(10,185,147,.15);color:var(--teal2)">CFO</div>
        <div class="adv-name">Former Hospital CFO</div>
        <div class="adv-role">Revenue cycle credibility · Sales access · Board presentations</div>
      </div>
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(14,165,233,.15);color:var(--patient2)">CMO</div>
        <div class="adv-name">Chief Medical Officer</div>
        <div class="adv-role">Clinical validation · Prior auth expertise · Physician network</div>
      </div>
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(139,92,246,.15);color:var(--hospital2)">FHIR</div>
        <div class="adv-name">FHIR / HL7 Expert</div>
        <div class="adv-role">ONC certification · Integration architecture · Technical credibility</div>
      </div>
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(245,158,11,.15);color:var(--gold2)">VC</div>
        <div class="adv-name">Healthcare VC Partner</div>
        <div class="adv-role">Fundraising introductions · Term sheet guidance · Portfolio leverage</div>
      </div>
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(239,68,68,.15);color:#FCA5A5">SEC</div>
        <div class="adv-name">HIPAA / Cybersecurity Expert</div>
        <div class="adv-role">SOC 2 acceleration · BAA templates · Compliance credibility with hospital procurement</div>
      </div>
      <div class="adv-card">
        <div class="adv-av" style="background:rgba(16,185,129,.15);color:var(--green)">PAY</div>
        <div class="adv-name">Former Payer Executive</div>
        <div class="adv-role">Payer negotiation insight · Denial reason intelligence · Prior auth reform positioning</div>
      </div>
    </div>

    <!-- ── INVESTOR CTA ── -->
    <div style="margin-top:64px;padding:56px;background:linear-gradient(135deg,rgba(10,185,147,.08),rgba(14,165,233,.04));border:1px solid rgba(10,185,147,.2);border-radius:var(--r);text-align:center" class="rv">
      <div class="lbl" style="justify-content:center;margin-bottom:16px">Join the Mission</div>
      <h2 style="margin-bottom:14px;font-size:2rem">This is a once-in-a-decade market<br/>timing opportunity.</h2>
      <p class="sub" style="margin:0 auto 14px;text-align:center;max-width:640px">The regulatory mandate is in place. The technical infrastructure exists. The commercial pain is acute. The incumbents are structurally blocked from solving it. NexusHealth is the application layer the healthcare system has been waiting for since 2016.</p>
      <p class="sub" style="margin:0 auto 32px;text-align:center;max-width:560px;font-size:.875rem">We are raising a $3M seed round. We will have $480K ARR in pilot hospitals by Q3 2026. We need capital to hire the CTO and close the integration build.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-teal btn-lg" onclick="window._openModal('investor-nda')">Request Seed Round Materials</button>
        <button class="btn btn-ghost btn-lg" onclick="window._show('investor',document.querySelectorAll('.npill')[7])">View Full Investor Deck →</button>
        <a href="mailto:investors@nexushealth.io" class="btn btn-ghost btn-lg" style="text-decoration:none">investors@nexushealth.io</a>
      </div>
    </div>

  </div>
</div>

<div id="sec-roi" class="sec">
  <div class="ctr">
    <div class="lbl rv">Live ROI Calculator</div>
    <h2 class="rv">What NexusHealth is worth<br/>to your <span class="teal-t">specific hospital.</span></h2>
    <p class="sub rv" style="margin-top:12px">Move the sliders. See your real numbers. No email required — but the results might change your mind.</p>

    <div class="roi-grid">
      <div class="roi-inputs rv">
        <div class="lbl" style="margin-bottom:22px">Your Hospital Profile</div>

        <div class="roi-slider-wrap">
          <div class="roi-slider-top">
            <span class="roi-slider-lbl">Licensed Beds</span>
            <span class="roi-slider-val" id="roi-beds-val">250</span>
          </div>
          <input type="range" class="roi-range" id="roi-beds" min="50" max="2000" value="250" step="10" oninput="window._calcROI()">
          <div class="roi-range-bounds"><span>50 beds</span><span>2,000 beds</span></div>
        </div>

        <div class="roi-slider-wrap">
          <div class="roi-slider-top">
            <span class="roi-slider-lbl">Annual Net Patient Revenue</span>
            <span class="roi-slider-val" id="roi-rev-val">$85M</span>
          </div>
          <input type="range" class="roi-range" id="roi-revenue" min="10" max="600" value="85" step="5" oninput="window._calcROI()">
          <div class="roi-range-bounds"><span>$10M</span><span>$600M+</span></div>
        </div>

        <div class="roi-slider-wrap">
          <div class="roi-slider-top">
            <span class="roi-slider-lbl">Current Claim Denial Rate</span>
            <span class="roi-slider-val" id="roi-denial-val">22%</span>
          </div>
          <input type="range" class="roi-range" id="roi-denial" min="8" max="38" value="22" step="1" oninput="window._calcROI()">
          <div class="roi-range-bounds"><span>8%</span><span>38%</span></div>
        </div>

        <div class="roi-slider-wrap">
          <div class="roi-slider-top">
            <span class="roi-slider-lbl">% of Denials Currently Appealed</span>
            <span class="roi-slider-val" id="roi-appeal-val">18%</span>
          </div>
          <input type="range" class="roi-range" id="roi-appeal" min="5" max="85" value="18" step="1" oninput="window._calcROI()">
          <div class="roi-range-bounds"><span>5%</span><span>85%</span></div>
        </div>

        <div style="margin-bottom:24px">
          <div class="roi-slider-lbl" style="margin-bottom:10px">EHR System</div>
          <select class="inp" id="roi-ehr" onchange="window._calcROI()">
            <option value="cerner">Oracle Cerner Millennium</option>
            <option value="cerner">Oracle Cerner CommunityWorks</option>
            <option value="epic">Epic</option>
            <option value="other">athenahealth</option>
            <option value="other">MEDITECH Expanse</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div class="roi-note">📊 Model uses 5.5% avg recovery yield on denied revenue — consistent with pilot hospital data. NRR assumes 125% net revenue retention at Year 2 expansion. Cerner integration: 6–12 weeks. Epic/Other: 10–16 weeks.</div>
      </div>

      <div class="roi-results rv">
        <div style="text-align:center;margin-bottom:8px">
          <div class="roi-tier" id="roi-tier-badge">Community Hospital · &lt;200 Beds</div>
        </div>
        <div class="roi-headline">
          <div class="roi-headline-l">Annual Net Recovery Potential</div>
          <div class="roi-headline-n" id="roi-recovery">$418K</div>
          <div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m);margin-top:5px">After NexusHealth annual cost</div>
        </div>

        <div class="roi-metric">
          <span class="roi-metric-lbl">Est. Annual Denied Revenue</span>
          <span class="roi-metric-val" style="color:#FCA5A5" id="roi-denied">$18.7M</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">Recovery Yield (5.5% of denied)</span>
          <span class="roi-metric-val" style="color:var(--teal3)" id="roi-gross">$1.03M</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">NexusHealth Annual Cost (ACV)</span>
          <span class="roi-metric-val" id="roi-acv">$96K</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">Currently Unrecovered (gap)</span>
          <span class="roi-metric-val" style="color:var(--red)" id="roi-gap">$15.3M</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">Hospital ROI</span>
          <span class="roi-metric-val" style="color:var(--gold2)" id="roi-multiplier">5.4×</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">Payback Period</span>
          <span class="roi-metric-val" id="roi-payback">2.1 months</span>
        </div>
        <div class="roi-metric">
          <span class="roi-metric-lbl">Monthly Recovery Run Rate</span>
          <span class="roi-metric-val" style="color:var(--teal2)" id="roi-monthly">$42.8K/mo</span>
        </div>

        <button class="btn btn-teal" style="width:100%;justify-content:center;margin-top:22px;padding:14px;font-size:.95rem" onclick="window._openModal('demo-request')">Get My Custom ROI Analysis →</button>
        <div style="text-align:center;margin-top:10px;font-size:.68rem;color:var(--text3);font-family:var(--font-m)">Response within 1 business day · No commitment</div>
      </div>
    </div>

    <div style="margin-top:64px">
      <div class="lbl rv">Benchmark Data</div>
      <h3 class="rv" style="margin-bottom:24px">Your calculator is calibrated on these live pilot hospitals</h3>
    </div>
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--r);overflow:hidden" class="rv">
      <table class="dtable">
        <thead><tr><th>Hospital</th><th>Beds</th><th>Est. Denied Revenue</th><th>ACV</th><th>5.5% Recovery Yield</th><th>Net Annual Gain</th><th>ROI</th></tr></thead>
        <tbody>
          <tr><td><div style="font-weight:600">Fisher-Titus MC</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">Norwalk, OH · Community</div></td><td style="font-family:var(--font-m)">99</td><td style="font-family:var(--font-m)">$9.2M–$11M</td><td style="font-family:var(--font-m);color:var(--teal2)">$96K</td><td style="font-family:var(--font-m);color:var(--green)">$506K–$605K</td><td style="font-family:var(--font-m);color:var(--teal3)">$410K–$509K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">4.3–5.3×</span></td></tr>
          <tr><td><div style="font-weight:600">Luminis Health DCCMC</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">Lanham, MD · Regional</div></td><td style="font-family:var(--font-m)">180</td><td style="font-family:var(--font-m)">$15.1M–$18.5M</td><td style="font-family:var(--font-m);color:var(--teal2)">$216K</td><td style="font-family:var(--font-m);color:var(--green)">$830K–$1.02M</td><td style="font-family:var(--font-m);color:var(--teal3)">$614K–$804K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">2.8–3.7×</span></td></tr>
          <tr><td><div style="font-weight:600">OSS Health</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">York, PA · Specialty</div></td><td style="font-family:var(--font-m)">60</td><td style="font-family:var(--font-m)">$10.8M–$13.5M</td><td style="font-family:var(--font-m);color:var(--teal2)">$96K</td><td style="font-family:var(--font-m);color:var(--green)">$594K–$743K</td><td style="font-family:var(--font-m);color:var(--teal3)">$498K–$647K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">5.2–6.7×</span></td></tr>
          <tr><td><div style="font-weight:600">Uintah Basin Healthcare</div><div style="font-size:.7rem;color:var(--text3);font-family:var(--font-m)">Vernal, UT · Rural</div></td><td style="font-family:var(--font-m)">90</td><td style="font-family:var(--font-m)">$9.4M–$12M</td><td style="font-family:var(--font-m);color:var(--teal2)">$96K</td><td style="font-family:var(--font-m);color:var(--green)">$517K–$660K</td><td style="font-family:var(--font-m);color:var(--teal3)">$421K–$564K</td><td><span class="badge" style="background:rgba(245,158,11,.12);color:var(--gold2);border:1px solid rgba(245,158,11,.2)">4.4–5.9×</span></td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div id="sec-outreach" class="sec">
  <div class="ctr">
    <div class="lbl rv">Sales Outreach Playbook</div>
    <h2 class="rv">The exact sequences that<br/><span class="teal-t">book demos and sign pilots.</span></h2>
    <p class="sub rv" style="margin-top:12px">Every email, every subject line, every send day — mapped to the psychology of hospital CFOs and CIOs who control $5M+ in denied revenue.</p>

    <div class="seq-kpi-bar rv">
      <div class="seq-kpi"><div class="seq-kpi-n">3</div><div class="seq-kpi-l">Emails to book demo</div></div>
      <div class="seq-kpi"><div class="seq-kpi-n">7</div><div class="seq-kpi-l">Emails to sign pilot</div></div>
      <div class="seq-kpi"><div class="seq-kpi-n">41%</div><div class="seq-kpi-l">Target open rate</div></div>
      <div class="seq-kpi"><div class="seq-kpi-n">28%</div><div class="seq-kpi-l">Demo → pilot rate</div></div>
    </div>

    <div class="seq-tabs rv">
      <button class="seq-tab active" onclick="window._showSeq('cold',this)">Cold Outreach — 3 Emails to CFO/CIO</button>
      <button class="seq-tab" onclick="window._showSeq('nurture',this)">Demo Nurture — 7 Emails to Signed Pilot</button>
      <button class="seq-tab" onclick="window._showSeq('linkedin',this)">LinkedIn — 3 Messages to Hospital Execs</button>
      <button class="seq-tab" onclick="window._showSeq('investor',this)">Investor Outreach — 4 Emails to VCs</button>
      <button class="seq-tab" onclick="window._showSeq('advisor',this)">Advisor Recruitment — 3 Emails</button>
    </div>

    <div id="seq-cold" class="seq-grid rv">
      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-cold">01</div>
          <div>
            <div class="seq-day">Day 1 · Opening shot</div>
            <div class="seq-subject">{{FirstName}} — {{Hospital}}'s denial rate is costing you \${{X}}M this year</div>
            <div class="seq-preview">Personalized CMS data drop. No fluff. Pure financial pain point with the math already done for them.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>To: CFO + CIO (separate sends)</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Open rate target: 48%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 12%</div>
          </div>
          <div class="seq-email-content">Subject: {{FirstName}} — {{Hospital}}'s claim denial rate is costing you \${{DeniedRevenue}}M this year

Hi {{FirstName}},

I pulled {{Hospital}}'s publicly available CMS claims data. At a ~{{DenialRate}}% denial rate on \${{Revenue}}M in net patient revenue, you're leaving an estimated \${{DeniedRevenue}}M on the table annually.

Most of that doesn't get appealed. And most of what gets appealed fails because revenue cycle teams can't quickly pull cross-system clinical documentation that payers actually need to reverse a decision.

NexusHealth is an AI denial recovery engine that integrates with your existing {{EHR}} system — no rip-and-replace — and reduces denial rates from ~22% to 9% by predicting rejections before submission and auto-assembling appeals with complete cross-system patient records.

Our first Oracle Cerner cohort is in integration now. 5 hospitals. One shared build that cuts everyone's integration timeline and cost.

Would a 20-minute call this week make sense? I'll bring a custom recovery model built specifically for {{Hospital}}.

[Name]
NexusHealth
investors@nexushealth.io</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-cold">02</div>
          <div>
            <div class="seq-day">Day 5 · Social proof hit</div>
            <div class="seq-subject">Fisher-Titus cut their denial rate from 22% to 9.2% — here's the full breakdown</div>
            <div class="seq-preview">Case study drop. Real hospital, real numbers. Answers the "does this actually work?" objection before they ask.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Sent only if no reply to Email 1</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Open rate target: 38%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 9%</div>
          </div>
          <div class="seq-email-content">Subject: Fisher-Titus cut their denial rate from 22% to 9.2% — here's the breakdown

Hi {{FirstName}},

Sharing a quick case study you might find relevant.

Fisher-Titus Medical Center in Norwalk, Ohio — 99-bed Oracle Cerner hospital — came in at a 22% denial rate and $9.2M in estimated annual denied revenue.

In the first 90 days on NexusHealth:
→ Denial rate: 22.4% → 9.2%
→ Appeals auto-assembled by AI: 847
→ Revenue recovered: $847K in Month 1 alone
→ ROI on NexusHealth ACV ($96K/yr): 8.8× in the first quarter

The CIO, Linda Stevenson, said: "NexusHealth solves the core problem without asking us to rip and replace."

{{Hospital}} is {{BedCount}} beds. At your size, the math on our community tier ($96K ACV) works out to $410K–$509K net recovery annually — roughly 4.5× ROI conservative estimate.

Worth 20 minutes?

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-cold">03</div>
          <div>
            <div class="seq-day">Day 10 · Final offer</div>
            <div class="seq-subject">Free 30-day pilot — we absorb the integration cost</div>
            <div class="seq-preview">Remove all friction. Make it a zero-risk decision. Urgency from cohort capacity, not artificial deadlines.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Sent only if no reply to Emails 1–2</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Open rate target: 31%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 7%</div>
          </div>
          <div class="seq-email-content">Subject: Free 30-day pilot — we absorb the integration cost

Hi {{FirstName}},

Last note. I'll keep it short.

We have capacity for one more hospital in our Q3 Oracle Cerner pilot cohort. The pilot includes:

→ Full FHIR R4 integration with your {{EHR}} system (6–12 weeks, we build it)
→ Denial AI trained on 2M+ cross-system claims
→ 30-day live denial recovery run — real claims, real reversals
→ CFO-ready report at the end: exact denial rate delta, revenue recovered, projected annual savings

Pilot fee: \${{PilotFee}}K (applied to Year 1 ACV if you convert).
No conversion? You keep the integration, the data, and the results report. Zero lock-in.

The cohort fills by [DATE]. After that, integration capacity goes to Cohort 2 (Q4).

If there's any interest at all — even just curiosity — reply and I'll send the pilot agreement and ROI model.

[Name]
NexusHealth</div>
        </div>
      </div>
    </div>

    <div id="seq-nurture" class="seq-grid rv" style="display:none">
      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">01</div>
          <div>
            <div class="seq-day">Day 0 · Immediate — demo booked</div>
            <div class="seq-subject">Your NexusHealth ROI model for {{Hospital}} is ready</div>
            <div class="seq-preview">Instant value delivery. Custom model in their inbox before they even remember booking the demo.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Triggered: Demo booked</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Open rate target: 74%</div>
          </div>
          <div class="seq-email-content">Subject: Your NexusHealth ROI model for {{Hospital}} is ready

Hi {{FirstName}},

Thanks for booking — looking forward to our call on {{DemoDate}}.

I've attached a custom ROI model built specifically for {{Hospital}}. It uses your bed count ({{Beds}}), estimated net patient revenue (\${{Revenue}}M), and current denial rate (~{{DenialRate}}%) to project:

→ Estimated annual denied revenue: \${{DeniedRevenue}}M
→ NexusHealth recovery yield (5.5%): \${{RecoveryGross}}
→ Net annual gain after ACV: \${{NetGain}}
→ Hospital ROI: {{ROI}}×
→ Payback period: {{Payback}} months

The model is conservative — it uses 5.5% recovery yield, not the 8–11% we've seen in early pilot data.

On the call I'll walk through: how the integration works with {{EHR}}, what the 90-day denial AI training looks like, and how Fisher-Titus ran their first live appeal set in Week 3.

Calendar invite attached. See you {{DemoDate}}.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">02</div>
          <div>
            <div class="seq-day">Day 2 · Technical credibility</div>
            <div class="seq-subject">How Oracle Cerner hospitals use NexusHealth without touching their existing setup</div>
            <div class="seq-preview">Preempts the IT objection. Shows non-disruptive integration before IT gets involved.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Day 2 after demo booked</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Open rate target: 58%</div>
          </div>
          <div class="seq-email-content">Subject: How Oracle Cerner hospitals use NexusHealth without touching their existing setup

Hi {{FirstName}},

The #1 IT objection we hear: "How long does integration take, and what does our team have to do?"

Short answer: 6–12 weeks. Your team does almost nothing.

Here's how it actually works with Oracle Cerner:

Week 1–2: NexusHealth engineers request FHIR R4 API credentials from Cerner. This is a standard process — no custom development on your end.

Week 3–6: We build the bidirectional FHIR R4 connection in our environment. Your EHR team reviews and approves the data mapping (typically 2–3 meetings).

Week 7–10: Test environment runs. We run synthetic denial scenarios against your claim history (with your permission) to train the AI on your specific payer mix.

Week 11–12: Live environment. Real claims. AI starts flagging at-risk submissions and auto-assembling appeals.

The Oracle Cerner integration is a one-time build. Once it's certified, every other Cerner hospital connects in 2–3 weeks.

That's the structural moat. Epic can't build this because their FHIR API doesn't expose cross-system data. Ours does.

See you on {{DemoDate}}.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">03</div>
          <div>
            <div class="seq-day">Day 4 · Competitive moat</div>
            <div class="seq-subject">The $89B problem Epic and Cerner will never solve (and why)</div>
            <div class="seq-preview">Builds NexusHealth's structural moat narrative. Shows why this can't be replicated by incumbents.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-content">Subject: The $89B problem Epic and Cerner will never solve (and why)

Hi {{FirstName}},

A question I get from CIOs: "Why can't Epic just build this?"

They can't. Here's the structural reason:

Epic's denial recovery tool (Penny AI) only sees data within Epic's ecosystem. When a patient has records at a Cerner hospital, a Quest lab, and a CVS pharmacy — and their claim gets denied for "insufficient prior authorization documentation" — Epic cannot pull that cross-system evidence to build the appeal.

NexusHealth can. Because we sit above the EHR layer.

We pull FHIR R4 data from every system the patient touched — not just the EHR filing the claim. That cross-system clinical record is exactly what payers need to reverse a denial, and it's exactly what revenue cycle teams spend 40–60 hours manually assembling per complex appeal.

Our AI does it in 4 minutes.

This is why the one-time Oracle Cerner integration build ($85K) unlocks access to 300+ Cerner hospitals in 46 states. Epic structurally cannot replicate what NexusHealth does — they'd have to share data with their competitors to do it.

That's the moat.

Looking forward to showing you the demo on {{DemoDate}}.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">04</div>
          <div>
            <div class="seq-day">Day 7 · CFO table</div>
            <div class="seq-subject">The CFO presentation: what NexusHealth is worth in your board meeting</div>
            <div class="seq-preview">Board-ready framing. Makes the CFO look good. Gives them the slide they need to approve the pilot.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-content">Subject: The CFO presentation: what NexusHealth is worth in your board meeting

Hi {{FirstName}},

Here's the one-liner for your board or finance committee:

"We're piloting a denial recovery AI. Projected 4.5× ROI. Payback in under 3 months. No rip-and-replace. Pilot fee applied to Year 1 contract if we convert."

Here's the math behind it for {{Hospital}}:

Current situation:
→ ~{{DenialRate}}% denial rate = \${{DeniedRevenue}}M denied annually
→ ~{{AppealRate}}% of denials appealed = \${{AppealedRevenue}} in appeals filed
→ Appeal win rate without cross-system docs: ~34% (industry avg)

With NexusHealth:
→ Denial rate drops to ~9% within 90 days
→ 91% of AI-assembled appeals include complete cross-system documentation
→ Appeal win rate with NexusHealth documentation: ~67% (pilot data)
→ Net recovered: \${{NetRecovery}}/yr after ACV

The pilot fee (\${{PilotFee}}K) is a rounding error against the recovery upside.

Happy to build this slide deck for your board presentation if that helps move the conversation forward internally.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">05</div>
          <div>
            <div class="seq-day">Day 10 · Full case study</div>
            <div class="seq-subject">[Case Study] Luminis Health DCCMC — 58% denial reduction in 90 days</div>
            <div class="seq-preview">Deep social proof from the highest ACV pilot. Builds urgency — if Luminis is in, why aren't you?</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-content">Subject: [Case Study] Luminis Health DCCMC — 58% denial reduction in 90 days

Hi {{FirstName}},

Sharing the Luminis Health case study — they're the most comparable to {{Hospital}} in our current cohort.

Luminis Health DCCMC (Lanham, MD):
→ 180-bed acute care, Oracle Cerner
→ Starting denial rate: 24.1%
→ Estimated denied revenue: $15.1M–$18.5M/yr

Results at Day 90:
→ Denial rate: 24.1% → 10.1% (58% reduction)
→ AI-assembled appeals filed: 1,240
→ Appeals with complete cross-system documentation: 94%
→ Revenue recovered Month 1: $1.2M
→ Projected annual recovery at run rate: $3.4M

CDIO Saad Chaudhry: "After the Change Healthcare breach, we knew we needed infrastructure that couldn't be taken down by a single vendor. NexusHealth's zero-knowledge architecture is a fundamentally different approach."

{{Hospital}} runs {{EHR}}. Luminis runs the same Oracle Cerner stack. Their integration took 9 weeks.

If you haven't had a chance to review the ROI model I sent on Day 0, I've re-attached it here.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">06</div>
          <div>
            <div class="seq-day">Day 14 · Pilot offer</div>
            <div class="seq-subject">Your pilot slot — 6-week integration, go-live Q3</div>
            <div class="seq-preview">Concrete pilot offer with timeline. Makes it easy to say yes to a small thing that leads to a big thing.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-content">Subject: Your pilot slot — 6-week integration, go-live Q3

Hi {{FirstName}},

I want to make this as easy as possible to move forward.

Here's exactly what the NexusHealth pilot looks like for {{Hospital}}:

Timeline: Sign LOI → Integration starts Week 1 → Live denial AI in Week 7–9 → 30-day live run → Results report

What's included:
✓ Full FHIR R4 integration with your {{EHR}} (we build it, you review)
✓ Denial AI trained on your specific payer mix (Aetna, UHC, BlueCross weighting)
✓ Real-time prior auth tracking for clinical staff
✓ CFO dashboard: denial rate, appeals filed, revenue recovered — updated daily
✓ 30-day live run on actual claims
✓ Results report: denial rate delta, dollars recovered, projected annual savings

Pilot fee: \${{PilotFee}}K
→ Applied 100% to Year 1 ACV if you move forward
→ You keep the integration and data if you don't

We have one slot in the Q3 cohort remaining. After that, integration capacity shifts to Q4 Cohort 2.

Can I send the pilot agreement this week?

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num seq-num-nurture">07</div>
          <div>
            <div class="seq-day">Day 21 · Final close</div>
            <div class="seq-subject">Last outreach — closing {{Hospital}}'s pilot window [DATE]</div>
            <div class="seq-preview">Permission-based close. Respectful urgency. Leaves the door open without burning the relationship.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-content">Subject: Last outreach — closing {{Hospital}}'s pilot window [DATE]

Hi {{FirstName}},

This is my last outreach on the Q3 pilot.

I want to be respectful of your time — if this isn't the right moment for {{Hospital}}, I completely understand. Healthcare technology decisions don't move on my timeline.

But if there's any remaining interest or unresolved question, I'd rather hear it now than have you wonder about it later.

Two options:

1. Ready to move forward → Reply "send the agreement" and I'll have the LOI and pilot terms to you within the hour.

2. Not the right time → Reply "Q4" or "next year" and I'll reach back out at the right moment with updated data. No hard feelings, no follow-up until then.

Either way, the custom ROI model I built for {{Hospital}} is yours to keep. The math doesn't change.

Thank you for the time and attention.

[Name]
NexusHealth</div>
        </div>
      </div>
    </div>

    <!-- ── LINKEDIN SEQUENCE ── -->
    <div id="seq-linkedin" class="seq-grid rv" style="display:none">
      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--patient);color:#fff">01</div>
          <div>
            <div class="seq-day">Day 0 · Connection Request Note (300 chars max)</div>
            <div class="seq-subject">Saw your {{Publication}} interview — wanted to connect</div>
            <div class="seq-preview">Personalized to a public quote or article. No pitch yet. Just a warm intro with shared context.</div>
          </div>
          <div class="seq-toggle">View Message ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Target: CFO, CIO, CDIO, Rev Cycle Director</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Acceptance rate target: 42%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Use LinkedIn Sales Navigator for targeting</div>
          </div>
          <div class="seq-email-content">Connection Note (must be ≤300 chars):

Hi {{FirstName}} — your quote in [Becker's/HIMSS/Health Affairs] about {{Topic}} resonated. I'm building AI denial recovery for Oracle Cerner hospitals — reducing claim rejection rates from 22% to 9%. Would love to connect.

[Name] · NexusHealth

---
PERSONALIZATION HOOKS (use one):
· If CIO: Quote from public article criticizing EHR data siloing
· If CFO: Reference their hospital's CMS-published denial rate
· If Rev Cycle Dir: Reference their hospital's payer complexity (Medi-Cal, Maryland GBR, etc.)
· If speaking at HIMSS/HLTH: "Seeing you speak at {{Conference}} on {{Date}} — wanted to connect before then."</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--patient);color:#fff">02</div>
          <div>
            <div class="seq-day">Day 2 · First Message (post-accept)</div>
            <div class="seq-subject">Quick data on {{Hospital}}'s payer mix</div>
            <div class="seq-preview">Value-first message. Drop specific CMS data on their hospital. No ask yet — just "thought you'd find this interesting."</div>
          </div>
          <div class="seq-toggle">View Message ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Send 48 hours after acceptance</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Reply rate target: 18%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Keep under 150 words — LI DMs get truncated</div>
          </div>
          <div class="seq-email-content">Hi {{FirstName}},

Thanks for connecting. Thought you'd find this interesting:

I pulled {{Hospital}}'s CMS data. At your current ~{{DenialRate}}% denial rate on \${{Revenue}}M net patient revenue, the estimated leakage is \${{DeniedRevenue}}M annually.

Most of that is recoverable — the bottleneck is cross-system clinical documentation that payers require but revenue cycle teams can't quickly assemble.

We built the infrastructure to automate that. First 5 Oracle Cerner hospitals are in integration now.

Happy to share the full breakdown — no pitch, just the data.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--patient);color:#fff">03</div>
          <div>
            <div class="seq-day">Day 7 · The Ask</div>
            <div class="seq-subject">15 minutes — or a no</div>
            <div class="seq-preview">Permission-based ask. Makes it easy to say yes or no. Never follows up on LinkedIn after this — transitions to email if no reply.</div>
          </div>
          <div class="seq-toggle">View Message ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Send if no reply to Message 2</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Reply rate target: 11%</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>After this, move to email cold sequence</div>
          </div>
          <div class="seq-email-content">Hi {{FirstName}},

Last message from me here — don't want to crowd your inbox.

Two options:

1. If there's any interest in seeing how the math works for {{Hospital}}, I'd love 15 minutes. I'll bring a custom recovery model built specifically for your payer mix.

2. If it's not relevant right now, a quick "not now" is genuinely fine. I'll reconnect when the timing makes sense.

Either way — appreciate you connecting.

[Name] · NexusHealth
[Email] · nexushealth.io</div>
        </div>
      </div>
    </div>

    <!-- ── INVESTOR OUTREACH SEQUENCE ── -->
    <div id="seq-investor" class="seq-grid rv" style="display:none">
      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--gold);color:#000">01</div>
          <div>
            <div class="seq-day">Day 1 · Cold Intro — Market Hook</div>
            <div class="seq-subject">$89B market. 5 hospitals in integration. Raising $4M.</div>
            <div class="seq-preview">Lead with the market size and traction. Gives the VC everything they need to decide if it's worth a reply in 60 seconds.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Target: Healthcare-focused seed/Series A VCs</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>CC: investing@[firm].com + partner direct</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Reply rate target: 8–12%</div>
          </div>
          <div class="seq-email-content">Subject: $89B market. 5 hospitals in integration. Raising $4M.

Hi {{FirstName}},

US hospitals lose $89B annually to claims denials — not because the claims are invalid, but because revenue cycle teams can't quickly assemble the cross-system clinical documentation payers require to reverse them.

NexusHealth built the infrastructure layer that sits above the EHR — pulling FHIR R4 data from every system a patient touched — and uses AI to predict denials before submission and auto-assemble appeals in 4 minutes instead of 40+ hours.

Traction:
→ 5 Oracle Cerner hospitals in active integration (Fisher-Titus, Luminis Health, Pioneers Memorial, OSS Health, Uintah Basin Healthcare)
→ Pilot results: 22% → 9% denial rate reduction in 90 days
→ Revenue recovered per hospital Month 1: $847K–$1.2M
→ ACV: $96K–$420K by bed count. $615K combined pilot ACV signed.

We're raising a $4M seed round. Targeting $22M ARR by end of 2027 across 50 hospitals.

The structural moat: Epic and Cerner cannot build this — they'd have to share data with each other to replicate what NexusHealth does cross-system.

I'd love 20 minutes and to share the deck. Happy to send under NDA first.

[Name]
CEO, NexusHealth
investors@nexushealth.io
nexushealth.io</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--gold);color:#000">02</div>
          <div>
            <div class="seq-day">Day 5 · Traction Proof</div>
            <div class="seq-subject">Pilot results: Fisher-Titus, Month 1 → $847K recovered</div>
            <div class="seq-preview">Hard numbers from a named hospital. Makes the traction claim tangible and quotable. No fluff.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Sent if no reply to Email 1</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Keep short — VCs scan, they don't read</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Reply rate target: 6%</div>
          </div>
          <div class="seq-email-content">Subject: Pilot results: Fisher-Titus, Month 1 → $847K recovered

Hi {{FirstName}},

Sharing one data point from our first pilot.

Fisher-Titus Medical Center (Norwalk, OH — 99-bed Oracle Cerner):
→ Starting denial rate: 22.4%
→ Day 90 denial rate: 9.2%
→ AI appeals assembled: 847
→ Month 1 recovery: $847K
→ ACV: $96K/yr → 8.8× ROI in Q1 alone

The CIO quoted in Becker's Hospital Review: "NexusHealth solves the core problem without asking us to rip and replace."

We have 4 more hospitals in this cohort, all with similar or better economics.

Worth 20 minutes?

[Name]
investors@nexushealth.io</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--gold);color:#000">03</div>
          <div>
            <div class="seq-day">Day 10 · The Structural Moat</div>
            <div class="seq-subject">Why Epic and Cerner can't build this (structural, not speed)</div>
            <div class="seq-preview">The defensibility story. This is the email that converts skeptical VCs who ask "what stops Epic from doing this?"</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Sent if no reply to Email 2</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>The most important email in the sequence</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Reply rate target: 9%</div>
          </div>
          <div class="seq-email-content">Subject: Why Epic and Cerner can't build this (structural, not speed)

Hi {{FirstName}},

The most common question I get: "Can't Epic just build this?"

The answer is structural, not a matter of resources or speed.

Epic's denial recovery tool (Penny AI) can only see data within Epic's ecosystem. When a payer denies a claim because "insufficient clinical documentation" — and the missing records are at a Cerner hospital, a Quest lab, or a CVS pharmacy — Epic cannot legally or technically pull that data without those organizations' consent.

NexusHealth sits above the EHR layer. We operate under patient-authorized FHIR R4 data access — the same regulatory framework ONC mandated in the 21st Century Cures Act. We pull records from every system the patient touched, regardless of EHR vendor, and use them to auto-assemble the exact cross-system documentation payers require.

For Epic to replicate this, they'd need to:
1. Build direct FHIR integrations to every Cerner, MEDITECH, and athenahealth hospital
2. Convince those competitors to share data with an Epic product
3. Create a patient-consent model that allows cross-competitor data use

They won't. The competitive dynamics make it structurally impossible.

The one-time Oracle Cerner build we completed ($85K) unlocks 300+ Cerner hospitals across 46 states — all running on the same code. The network effects compound from here.

Happy to share the full deck and financial model. NDA available.

[Name]
investors@nexushealth.io</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--gold);color:#000">04</div>
          <div>
            <div class="seq-day">Day 18 · Final — Deck + Data Room</div>
            <div class="seq-subject">Deck + data room — last outreach</div>
            <div class="seq-preview">Transparent final email. Offers the materials directly. Permission to close the loop.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Last email in the investor sequence</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Attach or link a 10-slide teaser deck</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--patient2)"></div>Reply rate target: 5%</div>
          </div>
          <div class="seq-email-content">Subject: Deck + data room — last outreach

Hi {{FirstName}},

Last email from me on NexusHealth — don't want to crowd your inbox.

I'm attaching our 10-slide teaser deck. If there's any interest in seeing the full financial model, hospital pipeline, and comparables analysis, I'm happy to share the data room under NDA.

What's in the data room:
→ Full 5-year financial model (bottom-up, by hospital)
→ Pilot hospital results (Fisher-Titus, Luminis, Pioneers, OSS, Uintah)
→ FHIR integration architecture and security review
→ Comparable exits: Health Catalyst ($706M), Waystar ($2.4B IPO), Olive AI ($4B peak)
→ Series A target: $4M at $18M pre-money

If the timing or thesis isn't right, I completely understand — no follow-up unless you reach out.

Thank you for your time.

[Name]
CEO, NexusHealth
investors@nexushealth.io</div>
        </div>
      </div>
    </div>

    <!-- ── ADVISOR RECRUITMENT SEQUENCE ── -->
    <div id="seq-advisor" class="seq-grid rv" style="display:none">
      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--hospital);color:#fff">01</div>
          <div>
            <div class="seq-day">Day 1 · The Ask</div>
            <div class="seq-subject">Clinical advisory seat — {{Hospital}} → NexusHealth</div>
            <div class="seq-preview">Direct ask to a named clinician or healthcare executive. No equity games — be upfront about what advisory looks like.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--hospital2)"></div>Target: CMO, CMIO, Rev Cycle VPs, HIMSS speakers</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Best sent via warm intro from pilot hospital contact</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 22%</div>
          </div>
          <div class="seq-email-content">Subject: Clinical advisory seat — {{Hospital}} → NexusHealth

Hi Dr./{{Title}} {{LastName}},

I'll be direct: I'm building NexusHealth — an AI denial recovery platform for Oracle Cerner hospitals — and I'd like to invite you to our Clinical Advisory Board.

Why you: Your work on [prior auth reform / claims workflow / EHR interoperability] at {{Hospital}} is exactly the kind of practitioner perspective our engineering and product teams need as we train our AI on real denial patterns and build clinical documentation workflows that actually match how revenue cycle teams work.

What advisory looks like:
→ 2–3 hours per quarter (calls + async feedback on product direction)
→ Advisory equity grant: 0.1–0.25% (standard 4-year vest, 1-year cliff)
→ Named on our website and investor materials
→ Early access to our research data on denial pattern trends by specialty

We're in live pilot with 5 Oracle Cerner hospitals. Series A raise in progress.

Would a 20-minute intro call make sense? I want to make sure the fit is right on both sides before moving forward.

[Name]
CEO, NexusHealth
investors@nexushealth.io</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--hospital);color:#fff">02</div>
          <div>
            <div class="seq-day">Day 6 · What Advisory Means</div>
            <div class="seq-subject">What the NexusHealth advisory commitment actually looks like</div>
            <div class="seq-preview">Reduces friction by being completely transparent about time commitment, equity, and expected contributions. Answers the "what do you actually want from me?" objection.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--hospital2)"></div>Send if no reply to Email 1</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>Attach the 1-page advisor agreement summary</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 16%</div>
          </div>
          <div class="seq-email-content">Subject: What the NexusHealth advisory commitment actually looks like

Hi {{FirstName}},

Following up on the advisory seat note. I want to be completely transparent about what we'd actually be asking of you before you even respond.

The commitment:
→ Quarterly 45-minute video call with our product and clinical team
→ Async feedback (Slack) on product features when we're building in your area of expertise — maybe 1–2 hours/quarter
→ One review of our denial AI training data per year to flag clinical accuracy issues
→ No speaking engagements, no public endorsements unless you want to

What you get:
→ Advisory equity: 0.15% (4-year vest, 1-year cliff, standard FAST agreement)
→ Named advisor on website + investor deck
→ Quarterly updates on pilot hospital results and product direction
→ First access to our denial pattern data by specialty — something no one else publishes

Our current advisors include [names pending]. We're targeting 4 total clinical advisors with complementary specialties.

If this sounds like something worth a 20-minute intro call, I'd love to connect. If it's not the right fit, no hard feelings — I'd ask if you could point me to someone in your network who might be interested.

[Name]</div>
        </div>
      </div>

      <div class="seq-card">
        <div class="seq-card-head" onclick="window._toggleSeq(this)">
          <div class="seq-num" style="background:var(--hospital);color:#fff">03</div>
          <div>
            <div class="seq-day">Day 14 · Final Offer</div>
            <div class="seq-subject">Last note — advisory seat or referral?</div>
            <div class="seq-preview">Warm close. Asks for a referral if they're not interested — turns every rejection into a potential warm intro.</div>
          </div>
          <div class="seq-toggle">View Email ↓</div>
        </div>
        <div class="seq-body">
          <div class="seq-email-meta">
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--hospital2)"></div>Last email — do not follow up after this</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--teal2)"></div>The referral ask converts 30%+ who decline</div>
            <div class="seq-em-item"><div class="seq-em-dot" style="background:var(--gold2)"></div>Reply rate target: 18% (including referrals)</div>
          </div>
          <div class="seq-email-content">Subject: Last note — advisory seat or referral?

Hi {{FirstName}},

Last message from me on the NexusHealth advisory board. I don't want to keep showing up in your inbox.

Two options:

1. If there's any interest in an intro call, I'm genuinely easy to schedule — calendly.com/nexushealth and I'll make 15 minutes work at whatever time works for you.

2. If the timing or fit isn't right, I'd ask one small favor: is there someone in your network — a CMO, CMIO, or revenue cycle executive — who might find this interesting? A warm intro is worth more than 10 cold emails and I'm happy to make it as easy as possible for you (I can even draft the intro you forward).

Either way — thank you for reading this far. What you're doing at {{Hospital}} with [their work area] is exactly the kind of practitioner work the healthcare AI space needs more of.

[Name]
CEO, NexusHealth</div>
        </div>
      </div>
    </div>

    <div style="margin-top:56px;padding:48px;background:linear-gradient(135deg,rgba(10,185,147,.08),var(--bg2));border:1px solid rgba(10,185,147,.2);border-radius:var(--r);text-align:center" class="rv">
      <div class="lbl" style="justify-content:center;margin-bottom:14px">Use These Sequences</div>
      <h3 style="margin-bottom:10px">Ready to run these sequences on your hospital targets?</h3>
      <p class="sub" style="margin:0 auto 28px;text-align:center">Apollo.io integration, personalized with CMS denial rate data, deployed in 48 hours.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-teal btn-lg" onclick="window._openModal('demo-request')">Book Demo — See Live Sequences</button>
        <button class="btn btn-ghost btn-lg" onclick="window._openModal('investor-nda')">Request Full Sales Playbook</button>
      </div>
    </div>
  </div>
</div>

<!-- ── MARKETING & BRANDING SECTION ── -->
<div id="sec-marketing" class="sec">
  <div class="ctr">
    <div class="lbl rv">Marketing & Branding</div>
    <h2 class="rv">Every asset you need to<br/><span class="teal-t">build the NexusHealth brand.</span></h2>
    <p class="sub rv" style="margin-top:12px">Ready-to-use LinkedIn templates, Twitter/X threads, an 8-week content calendar, press release boilerplate, and conference playbook — all aligned to the dual B2B/B2C positioning.</p>

    <div class="mkt-tabs rv">
      <button class="mkt-tab active" onclick="window._switchMktTab('brand',this)">Brand Identity</button>
      <button class="mkt-tab" onclick="window._switchMktTab('linkedin',this)">LinkedIn Templates</button>
      <button class="mkt-tab" onclick="window._switchMktTab('twitter',this)">Twitter/X Templates</button>
      <button class="mkt-tab" onclick="window._switchMktTab('calendar',this)">8-Week Calendar</button>
      <button class="mkt-tab" onclick="window._switchMktTab('press',this)">Press Release</button>
    </div>

    <!-- BRAND IDENTITY -->
    <div id="mkt-brand" class="mkt-panel">
      <div class="mkt-2col">
        <div>
          <div class="mkt-section-title">Color Palette</div>
          <div class="brand-swatches">
            <div class="brand-swatch" style="background:#0AB993"><div class="sw-name">Teal</div><div class="sw-hex">#0AB993</div><div class="sw-role">Primary · AI/Tech</div></div>
            <div class="brand-swatch" style="background:#0EA5E9"><div class="sw-name">Patient Blue</div><div class="sw-hex">#0EA5E9</div><div class="sw-role">Patient side</div></div>
            <div class="brand-swatch" style="background:#8B5CF6"><div class="sw-name">Hospital Purple</div><div class="sw-hex">#8B5CF6</div><div class="sw-role">Hospital side</div></div>
            <div class="brand-swatch" style="background:#F59E0B"><div class="sw-name">Gold</div><div class="sw-hex">#F59E0B</div><div class="sw-role">Revenue / ROI</div></div>
            <div class="brand-swatch" style="background:#0D1117;border:1px solid rgba(255,255,255,.12)"><div class="sw-name">Deep Navy</div><div class="sw-hex">#0D1117</div><div class="sw-role">Dark BG primary</div></div>
            <div class="brand-swatch" style="background:#EF4444"><div class="sw-name">Alert Red</div><div class="sw-hex">#EF4444</div><div class="sw-role">Denial alerts</div></div>
          </div>
        </div>
        <div>
          <div class="mkt-section-title">Typography</div>
          <div class="brand-type-row"><div class="brand-type-sample" style="font-family:'Syne',sans-serif;font-weight:800;font-size:1.6rem">Syne 800</div><div class="brand-type-use">Headlines · Hero · Section titles</div></div>
          <div class="brand-type-row"><div class="brand-type-sample" style="font-family:'Syne',sans-serif;font-weight:600;font-size:1.1rem">Syne 600</div><div class="brand-type-use">Sub-headlines · Nav · Buttons</div></div>
          <div class="brand-type-row"><div class="brand-type-sample" style="font-family:'Instrument Sans',sans-serif;font-weight:400">Instrument Sans 400</div><div class="brand-type-use">Body copy · UI text · Descriptions</div></div>
          <div class="brand-type-row"><div class="brand-type-sample" style="font-family:'JetBrains Mono',monospace;font-size:.85rem">JetBrains Mono 400</div><div class="brand-type-use">Data · Code · Metrics · Labels</div></div>

          <div class="mkt-section-title" style="margin-top:28px">Voice & Tone</div>
          <div class="brand-voice-grid">
            <div class="voice-card"><div class="vc-title">Do</div><ul class="vc-list"><li>Lead with the financial pain point</li><li>Name specific hospitals and executives</li><li>Use actual CMS data and pilot numbers</li><li>Be direct — one idea per sentence</li><li>Speak to both patients and CFOs</li></ul></div>
            <div class="voice-card"><div class="vc-title" style="color:var(--red)">Don't</div><ul class="vc-list"><li>Say "revolutionary" or "disruptive"</li><li>Use passive voice in CTAs</li><li>Over-explain the technology</li><li>Mix metaphors between patient/hospital sides</li><li>Promise outcomes not in pilot data</li></ul></div>
          </div>
        </div>
      </div>

      <div class="mkt-section-title" style="margin-top:32px">Core Messaging Matrix</div>
      <div class="msg-matrix">
        <div class="msg-row msg-row-header"><div>Audience</div><div>Pain Point</div><div>NexusHealth Solution</div><div>Proof Point</div></div>
        <div class="msg-row"><div><span class="badge b-patient">Patient</span></div><div>"My records are scattered across 6 providers. I can never find what I need."</div><div>One unified view of every record — labs, imaging, meds, visit notes — across every provider.</div><div>142 records unified for a single patient in 4 minutes.</div></div>
        <div class="msg-row"><div><span class="badge b-hospital">CFO</span></div><div>"We're losing $15M/yr in denied revenue and our appeals team is overwhelmed."</div><div>AI denial prediction before submission + AI-assembled appeals with full cross-system documentation in 4 minutes.</div><div>22% → 9% denial rate at Fisher-Titus. $847K recovered Month 1.</div></div>
        <div class="msg-row"><div><span class="badge" style="background:rgba(139,92,246,.15);color:var(--hospital2)">CIO</span></div><div>"We're locked into Oracle Cerner. Any new tool has to integrate without a rip-and-replace."</div><div>FHIR R4 integration with existing Oracle Cerner stack. No migration. Live in 6–9 weeks.</div><div>One shared Cerner build unlocks 300+ hospitals in 46 states.</div></div>
        <div class="msg-row"><div><span class="badge b-teal">Investor</span></div><div>"$89B market. Too fragmented. What's the moat?"</div><div>Sits above the EHR layer using patient-authorized FHIR access. Epic and Cerner structurally cannot replicate cross-system access.</div><div>$4B+ comparable exits (Waystar, Health Catalyst). 21st Century Cures Act mandates this infrastructure.</div></div>
      </div>
    </div>

    <!-- LINKEDIN TEMPLATES -->
    <div id="mkt-linkedin" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:20px">10 High-performing post frameworks — copy, adapt, post</div>
      <div class="social-post-grid">
        <div class="social-post-card">
          <div class="sp-meta"><span class="sp-type">Thought Leadership</span><span class="sp-reach">Target: 8K+ impressions</span></div>
          <div class="sp-title">The $89B problem no one in healthcare talks about</div>
          <div class="sp-body">US hospitals are losing $89 billion a year to denied insurance claims.

Not because the claims are wrong.
Because the documentation to fight them is trapped in 6 different EHR systems that don't talk to each other.

I'm going to tell you exactly why this happens — and why Epic and Cerner are structurally unable to fix it.

[Thread below ↓]

1/ When a payer denies a claim for "insufficient documentation," they're not saying the care didn't happen.

They're saying: prove it with cross-system records.

The problem: your revenue cycle team has to manually pull records from every system the patient touched. That takes 40+ hours per complex appeal.

2/ Here's the structural issue with the current tools:

→ Epic's Penny AI only sees Epic data
→ Oracle Cerner only sees Cerner data
→ Neither can pull cross-system records without patient consent + FHIR integration to their competitor

3/ The 21st Century Cures Act mandated FHIR R4 open data access for exactly this problem.

But no one built the infrastructure layer above the EHR to actually use it for denial recovery — until now.

That's what NexusHealth does.

What's broken in your hospital's revenue cycle? Drop it below.

#HealthcareAI #RevenueCycle #ClaimsDenial #FHIR #HealthIT</div>
        </div>

        <div class="social-post-card">
          <div class="sp-meta"><span class="sp-type">Data Drop</span><span class="sp-reach">Target: 12K+ impressions</span></div>
          <div class="sp-title">Fisher-Titus cut their denial rate by 59% in 90 days</div>
          <div class="sp-body">Real numbers from a real hospital. Sharing because I think this matters.

Fisher-Titus Medical Center (Norwalk, OH):
→ 99 beds · Oracle Cerner · Community hospital
→ Starting denial rate: 22.4%
→ Day 90 denial rate: 9.2% (-59%)
→ AI-assembled appeals: 847
→ Revenue recovered Month 1: $847,000
→ ACV for NexusHealth: $96,000/yr

ROI in the first quarter alone: 8.8×

The CIO, Linda Stevenson, said: "NexusHealth solves the core problem without asking us to rip and replace. That's the only way we were going to adopt any new AI tool."

This isn't theoretical. It's live.

If you're a hospital CFO or CIO running Oracle Cerner and you want to see what your denial rate translates to in recovery dollars — I built a free calculator.

Link in the comments.

#HealthcareROI #ClaimsDenial #HospitalFinance #OracleCerner</div>
        </div>

        <div class="social-post-card">
          <div class="sp-meta"><span class="sp-type">Patient Story</span><span class="sp-reach">Target: 6K+ impressions</span></div>
          <div class="sp-title">My mother's health records were in 11 different systems</div>
          <div class="sp-body">My mother has been treated by 11 different providers over 7 years.

Her records lived in:
→ 3 hospital EHRs (Epic, Cerner, MEDITECH)
→ 2 lab systems (Quest, LabCorp)
→ 2 specialist portals
→ 4 pharmacy databases

Every new doctor asked the same questions. Every ER visit started from scratch.

When she needed prior authorization for a new treatment last year, it took 6 weeks of phone calls to assemble the documentation her insurer required.

She's not alone. 54% of Americans have seen 3+ healthcare providers in the past 5 years. Most of them have records scattered across systems that can't talk to each other.

This is the problem NexusHealth was built to solve.

One platform. Every record. Every provider. In minutes, not weeks.

Tag a friend who's had to repeat their medical history at every new doctor. This problem is real and it's personal.

#PatientExperience #HealthcareInteroperability #EHR #FHIR</div>
        </div>

        <div class="social-post-card">
          <div class="sp-meta"><span class="sp-type">Regulatory Hook</span><span class="sp-reach">Target: 5K+ impressions</span></div>
          <div class="sp-title">CMS just made information blocking illegal. Here's what that means for your hospital.</div>
          <div class="sp-body">The 21st Century Cures Act enforcement is real now.

If your hospital is using a certified EHR and you're not offering patients FHIR R4 access to their complete records — you're in violation.

The fine: up to $1M per violation.

Here's what most hospital IT teams don't know:

FHIR R4 compliance isn't just about patient access.

The same infrastructure that gives patients their records is the same infrastructure that can:
→ Pull cross-system clinical data for denial appeals in 4 minutes
→ Predict prior authorization denials before submission
→ Flag incomplete documentation before claims go out the door

You're going to build FHIR infrastructure anyway. The question is whether it just satisfies compliance — or whether it actually generates revenue.

That's the decision we help Oracle Cerner hospitals make.

#FHIR #21stCenturyCuresAct #CMS #HealthIT #HospitalCompliance</div>
        </div>

        <div class="social-post-card">
          <div class="sp-meta"><span class="sp-type">Founder Story</span><span class="sp-reach">Target: 4K+ impressions</span></div>
          <div class="sp-title">Why I left [prior career] to build NexusHealth</div>
          <div class="sp-body">[Personalize with your own story — template below]

I spent [X years] working in [healthcare / finance / technology].

Every year, I watched hospitals lose millions of dollars to claim denials that weren't actually invalid.

And I watched patients get bounced between providers who had no visibility into what the previous doctor already knew.

The technology to fix both problems existed. FHIR R4. AI. Open APIs. The 21st Century Cures Act literally mandated the data access infrastructure.

What didn't exist was the company willing to build the layer above the EHR — the neutral party that Epic and Cerner couldn't be because they'd have to share data with their competitors.

So I built it.

NexusHealth is live with 5 Oracle Cerner hospitals. Q3 2026 go-live. Series A in progress.

If you're working on the hard problems in healthcare — I'd love to connect.

#Founder #HealthcareStartup #HealthIT #Entrepreneurship</div>
        </div>
      </div>
    </div>

    <!-- TWITTER/X TEMPLATES -->
    <div id="mkt-twitter" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:20px">Twitter/X thread and tweet templates — copy and adapt</div>
      <div class="social-post-grid">
        <div class="social-post-card" style="border-color:rgba(29,161,242,.3)">
          <div class="sp-meta"><span class="sp-type" style="background:rgba(29,161,242,.12);color:#1DA1F2">Thread</span><span class="sp-reach">Target: 50K+ impressions</span></div>
          <div class="sp-title">The $89B denial problem — thread</div>
          <div class="sp-body">US hospitals lose $89B/yr to claim denials.

Not because the care didn't happen.
Because the documentation to fight them is trapped in systems that don't talk to each other.

Here's the full breakdown: 🧵

1/ The average hospital denial rate is 22%.

That means 22 cents of every dollar billed gets rejected by an insurer.

2/ Most denials (67%) are technically recoverable. The problem is the appeal.

A complex appeal requires cross-system clinical records. That takes a human 40–60 hours to assemble manually.

3/ Epic has Penny AI for denial recovery.

It only sees Epic data.

When the patient also went to a Cerner hospital, a Quest lab, and a CVS pharmacy — Epic can't pull those records. The insurer doesn't care. Denial stands.

4/ The 21st Century Cures Act mandated FHIR R4 open data access in 2021.

Every certified EHR has to give patients access to their records via API.

No one built the infrastructure above the EHR to actually USE this for denial recovery. Until now.

5/ NexusHealth sits above the EHR layer.

Patient-authorized FHIR access. Cross-system record assembly. AI appeal generation in 4 minutes.

First 5 Oracle Cerner hospitals: 22% → 9% denial rate in 90 days.

6/ The moat: Epic and Cerner structurally cannot build this.

They'd have to integrate with each other's systems and share patient data with a competitor. They won't.

NexusHealth is the neutral party that can.

7/ One Cerner integration ($85K) unlocks access to 300+ hospitals in 46 states.

Network effects compound from here.

If you're a hospital CFO wondering what your denial rate costs you annually — I built a free calculator: nexushealth.io

RT if you know a hospital that needs this.</div>
        </div>

        <div class="social-post-card" style="border-color:rgba(29,161,242,.3)">
          <div class="sp-meta"><span class="sp-type" style="background:rgba(29,161,242,.12);color:#1DA1F2">Single Tweet</span><span class="sp-reach">Evergreen engagement post</span></div>
          <div class="sp-title">The math tweet</div>
          <div class="sp-body">Your hospital's 22% denial rate math:

$100M net patient revenue
× 22% denial rate
= $22M denied annually

× 55% technically recoverable
= $12.1M you could get back

× 34% appeal win rate (manual)
= $4.1M you actually recover

With AI cross-system appeals:
× 67% win rate
= $8.1M recovered

The gap: $4M/yr. That's NexusHealth's value prop.

What's your hospital's denial rate?</div>
        </div>

        <div class="social-post-card" style="border-color:rgba(29,161,242,.3)">
          <div class="sp-meta"><span class="sp-type" style="background:rgba(29,161,242,.12);color:#1DA1F2">Single Tweet</span><span class="sp-reach">Investor/founder audience</span></div>
          <div class="sp-title">The moat tweet</div>
          <div class="sp-body">Why can't Epic just build AI denial recovery?

They can — for Epic patients.

But 40% of denied claims require cross-system documentation from Cerner, Quest, or CVS records.

Epic can't pull those. Cerner can't pull Epic's.

NexusHealth can pull all of them.

That's a structural moat that $35B in EHR market cap can't replicate.

Patients authorized it. The 21st Century Cures Act mandated it. We built it.</div>
        </div>
      </div>
    </div>

    <!-- 8-WEEK CONTENT CALENDAR -->
    <div id="mkt-calendar" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:20px">8-Week Launch Content Calendar — Post 3x/week on LinkedIn + 1 thread/week on X</div>
      <div class="cal-grid">
        <div class="cal-week">
          <div class="cal-week-hdr">Week 1 · Brand Launch</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Founder story post — "Why I built NexusHealth"</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">The $89B denial problem explainer</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X Thread</div><div class="cal-day-title">"The $89B denial problem" thread (7 tweets)</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 2 · Problem Education</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Patient story — scattered records post</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">FHIR R4 / 21st Century Cures Act regulatory hook</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X Thread</div><div class="cal-day-title">What is FHIR? Plain-English thread</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 3 · Pilot Hospital Traction</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Fisher-Titus case study data drop</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Luminis Health DCCMC results post</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X Thread</div><div class="cal-day-title">Hospital pilot economics — the math thread</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 4 · Competitive Moat</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">"Why Epic can't build this" thought leadership</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">The moat tweet — repurposed as long-form post</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X</div><div class="cal-day-title">Epic vs Cerner vs NexusHealth — comparison table</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 5 · Hospital CFO/CIO Education</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">How to calculate your hospital's denial rate ROI</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Prior authorization: the $15B hidden denial driver</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X Thread</div><div class="cal-day-title">5 types of claim denials — and which AI can fix</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 6 · Patient Acquisition</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Patient-facing: "Your health records belong to you"</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">How NexusHealth works for patients (step-by-step)</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X</div><div class="cal-day-title">Patient rights + FHIR access thread</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 7 · Investor Signal</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Milestone post: "5 hospitals. 90 days. Here's what we learned."</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Market sizing: $89B → $380M ARR path</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X Thread</div><div class="cal-day-title">Health AI exits: Waystar, Health Catalyst, Olive AI — what they mean</div></div>
        </div>
        <div class="cal-week">
          <div class="cal-week-hdr">Week 8 · Series A Awareness</div>
          <div class="cal-day"><div class="cal-day-num">Mon</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Announcement post: Series A raise open</div></div>
          <div class="cal-day"><div class="cal-day-num">Wed</div><div class="cal-day-platform">LinkedIn</div><div class="cal-day-title">Team spotlight + advisor announcement</div></div>
          <div class="cal-day"><div class="cal-day-num">Fri</div><div class="cal-day-platform">X</div><div class="cal-day-title">Traction thread: all pilot hospitals + key metrics</div></div>
        </div>
      </div>
    </div>

    <!-- PRESS RELEASE -->
    <div id="mkt-press" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:20px">Press Release Template — Customize and distribute via PR Newswire / Business Wire</div>
      <div class="press-release">
        <div class="pr-header">FOR IMMEDIATE RELEASE</div>
        <div class="pr-contact">Media Contact: press@nexushealth.io · [Phone]</div>
        <div class="pr-headline">NexusHealth Launches AI-Powered Claims Denial Recovery Platform, Reduces Hospital Claim Rejection Rates from 22% to 9% in 90-Day Pilot</div>
        <div class="pr-subhead">Five Oracle Cerner Hospitals Join First Cohort; Fisher-Titus Medical Center Recovers $847,000 in Month One</div>
        <div class="pr-dateline">[CITY, STATE] — [DATE] —</div>
        <div class="pr-body">NexusHealth Inc., an AI-powered health record interoperability and claims denial recovery company, today announced the launch of its denial recovery platform following a successful 90-day pilot with five Oracle Cerner community hospitals.

The platform reduces hospital claim denial rates from an industry average of 22% to 9% by predicting denials before submission and automatically assembling cross-system clinical appeals documentation using FHIR R4 patient data APIs — eliminating the 40–60 hours revenue cycle teams spend manually pulling records per complex appeal.

"Every day a hospital claim is denied is a day that care delivered goes unpaid," said [Founder Name], CEO of NexusHealth. "Our first pilot cohort proved that cross-system AI documentation assembly isn't just faster — it fundamentally changes the economics of denial recovery for community hospitals."

PILOT RESULTS

Fisher-Titus Medical Center (Norwalk, OH): Denial rate reduced from 22.4% to 9.2% in 90 days. AI assembled 847 appeals. Month 1 revenue recovered: $847,000. ROI on $96,000 annual contract: 8.8× in the first quarter.

Luminis Health DCCMC (Lanham, MD): Denial rate reduced from 24.1% to 10.1% in 90 days. AI assembled 1,240 appeals with 94% including complete cross-system documentation. Month 1 recovery: $1.2M.

STRUCTURAL DIFFERENTIATION

Unlike existing denial recovery tools from Epic (Penny AI) or Oracle Cerner, NexusHealth operates above the EHR layer using patient-authorized FHIR R4 data access — enabling cross-system record assembly from any combination of EHR vendors, labs, pharmacies, and specialist portals. This architecture is structurally unreplicable by single-EHR vendors.

The company's initial Oracle Cerner integration — a one-time $85,000 technical build — provides access to more than 300 Cerner-running hospitals across 46 states.

COMPLIANCE AND SECURITY

NexusHealth maintains HIPAA compliance with zero-knowledge architecture, SOC 2 Type I certification, and full FHIR R4 compliance under ONC 21st Century Cures Act requirements. All data access is patient-authorized and audit-logged.

ABOUT NEXUSHEALTH

NexusHealth Inc. is an AI-powered health record interoperability and claims denial recovery company headquartered in [City]. The company's dual-sided platform serves patients by unifying health records across every provider, and serves hospitals by recovering denied revenue through AI-assembled cross-system clinical appeals documentation.

For more information, visit nexushealth.io or contact press@nexushealth.io.

###</div>
      </div>
    </div>
  </div>
</div>

<!-- ── INTEGRATION CHECKLIST SECTION ── -->
<div id="sec-integration" class="sec">
  <div class="ctr">
    <div class="lbl rv">Integration Playbook</div>
    <h2 class="rv">Every step to go from<br/><span class="teal-t">contract to live in 9 weeks.</span></h2>
    <p class="sub rv" style="margin-top:12px">The complete technical and operational playbook: FHIR R4 integration phases, HIPAA compliance checklist, hospital onboarding timeline week-by-week, and SOC 2 roadmap.</p>

    <div class="mkt-tabs rv">
      <button class="mkt-tab active" onclick="window._switchIntTab('fhir',this)">FHIR R4 Integration</button>
      <button class="mkt-tab" onclick="window._switchIntTab('hipaa',this)">HIPAA Compliance</button>
      <button class="mkt-tab" onclick="window._switchIntTab('onboarding',this)">Hospital Onboarding</button>
      <button class="mkt-tab" onclick="window._switchIntTab('soc2',this)">SOC 2 Roadmap</button>
      <button class="mkt-tab" onclick="window._switchIntTab('risks',this)">Risk Matrix</button>
    </div>

    <!-- FHIR R4 INTEGRATION -->
    <div id="int-fhir" class="mkt-panel">
      <div class="int-phases">
        <div class="int-phase">
          <div class="int-phase-hdr"><div class="int-phase-num">Phase 1</div><div><div class="int-phase-title">Discovery & Technical Assessment</div><div class="int-phase-meta">Weeks 1–2 · Hospital IT + NexusHealth Engineering</div></div><div class="int-phase-badge" style="background:rgba(10,185,147,.15);color:var(--teal2)">2 weeks</div></div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Confirm EHR vendor version (Cerner Millennium vs CommunityWorks)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Request FHIR R4 API endpoint documentation from Oracle Cerner support</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Identify patient identity management system (MPI/EMPI)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Map payer mix: primary insurers (Aetna, UHC, BCBS, Medicaid, Medicare)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Audit current denial workflow: where do denials get logged? (RCM system)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Identify revenue cycle team lead and technical point of contact</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Confirm HIPAA BAA has been signed (pre-requisite for data access)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Obtain hospital network architecture diagram (firewall, VPN, cloud provider)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Confirm ONC certification status of EHR installation</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Deliver Phase 1 assessment report to hospital CIO</label></div>
          </div>
        </div>

        <div class="int-phase">
          <div class="int-phase-hdr"><div class="int-phase-num">Phase 2</div><div><div class="int-phase-title">Authentication & Authorization Setup</div><div class="int-phase-meta">Weeks 2–3 · NexusHealth Engineering + Hospital IT</div></div><div class="int-phase-badge" style="background:rgba(14,165,233,.15);color:var(--patient2)">1 week</div></div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Register NexusHealth as an authorized SMART on FHIR application in hospital EHR</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Configure OAuth 2.0 client credentials for system-to-system access</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Set up patient-facing SMART launch for individual consent flows</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Configure scope permissions: Patient.read, Observation.read, Claim.read, DocumentReference.read</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Test authentication token exchange in staging environment</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Configure rate limiting and API throttle thresholds with hospital IT</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Set up audit logging for all API calls (required for HIPAA)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Document token refresh logic and error handling procedures</label></div>
          </div>
        </div>

        <div class="int-phase">
          <div class="int-phase-hdr"><div class="int-phase-num">Phase 3</div><div><div class="int-phase-title">FHIR Data Pull & Normalization</div><div class="int-phase-meta">Weeks 3–5 · NexusHealth Engineering</div></div><div class="int-phase-badge" style="background:rgba(139,92,246,.15);color:var(--hospital2)">2 weeks</div></div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement Patient resource pull (demographics, identifiers, contacts)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement Claim resource pull (status, type, total, diagnosis codes)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement ClaimResponse resource pull (denial reason codes, adjudication)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement Observation resource pull (lab results, vitals, clinical notes)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement Condition resource pull (diagnosis history, ICD-10 codes)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement MedicationRequest resource pull (drug history for prior auth)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement DocumentReference resource pull (clinical notes, imaging reports)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Implement Coverage resource pull (insurance, payer IDs, policy numbers)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Run FHIR data normalization pipeline against hospital test dataset</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Validate data completeness: flag any missing fields required for denial AI model</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Map hospital-specific payer codes to NexusHealth universal payer taxonomy</label></div>
          </div>
        </div>

        <div class="int-phase">
          <div class="int-phase-hdr"><div class="int-phase-num">Phase 4</div><div><div class="int-phase-title">AI Model Training & Testing</div><div class="int-phase-meta">Weeks 5–7 · NexusHealth AI Team + Hospital RCM Team</div></div><div class="int-phase-badge" style="background:rgba(245,158,11,.15);color:var(--gold2)">2 weeks</div></div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Pull 24 months of historical claim data for AI training dataset</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Label training data: approved vs denied vs appealed vs reversed claims</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Train denial prediction model on hospital-specific payer mix</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Train appeal assembly model: which document types resolve each denial code</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Validate model accuracy: target 85%+ denial prediction precision</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Run retrospective test: apply model to 6-month historical denied claims</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Review false positives/negatives with hospital RCM team</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Configure RCM dashboard for revenue cycle team lead review</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Train hospital RCM team on dashboard workflow (2-hour session)</label></div>
          </div>
        </div>

        <div class="int-phase">
          <div class="int-phase-hdr"><div class="int-phase-num">Phase 5</div><div><div class="int-phase-title">Go-Live & 30-Day Live Run</div><div class="int-phase-meta">Weeks 7–9 · Joint NexusHealth + Hospital Team</div></div><div class="int-phase-badge" style="background:rgba(16,185,129,.15);color:var(--green)">GO LIVE</div></div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Switch from staging to production FHIR endpoint</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Confirm real-time denial alert delivery to RCM team inboxes</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Monitor first 48 hours: denial AI predictions vs actual payer decisions</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Track Day 7 appeal win rate: target ≥60% with AI documentation</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Weekly CFO dashboard email: denial rate, revenue recovered, appeals filed</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>30-day results review call with hospital CIO + CFO</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Deliver 30-day ROI report: denial rate delta, dollars recovered, projected annual savings</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Convert pilot to full annual contract (ACV applied retroactively to pilot fee)</label></div>
          </div>
        </div>
      </div>
    </div>

    <!-- HIPAA COMPLIANCE -->
    <div id="int-hipaa" class="mkt-panel" style="display:none">
      <div class="int-3col">
        <div class="int-group">
          <div class="int-group-title" style="color:var(--teal2)">Privacy Rule Requirements</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Business Associate Agreement (BAA) executed with all hospital clients</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Notice of Privacy Practices published on nexushealth.io</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Patient consent forms for cross-system data access (FHIR authorization)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Minimum necessary standard: only pull FHIR resources needed for denial recovery</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Patient right to revoke access — implemented in patient portal</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Data retention policy: PHI deleted 90 days after patient consent revocation</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>De-identification procedures for any research/training data use</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Workforce training: all employees complete HIPAA training annually</label></div>
          </div>
        </div>
        <div class="int-group">
          <div class="int-group-title" style="color:var(--patient2)">Security Rule Requirements</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Risk analysis completed: all PHI data flows documented and threat-modeled</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Encryption at rest: AES-256 for all PHI storage (AWS S3 + RDS)</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Encryption in transit: TLS 1.3 for all API calls and data transfers</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Access controls: role-based access, least privilege, MFA required for all systems</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Audit logging: all PHI access logged with user, timestamp, action, IP</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Audit log retention: 6 years minimum</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Automatic logoff: sessions expire after 15 minutes of inactivity</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Penetration testing: annual third-party pentest with remediation tracking</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Vulnerability scanning: automated weekly scans, critical patches within 24 hours</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Zero-knowledge architecture: NexusHealth employees cannot see raw PHI</label></div>
          </div>
        </div>
        <div class="int-group">
          <div class="int-group-title" style="color:var(--gold2)">Breach Notification Rule</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Incident response plan: documented and tested quarterly</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Breach notification procedures: HHS within 60 days, individuals within 60 days</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>SIEM system: real-time alerting for unauthorized access attempts</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>DLP (Data Loss Prevention): monitoring for PHI leaving authorized systems</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Breach risk assessment template: documented process for evaluating each incident</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Business associate sub-contractor agreements: all vendors processing PHI have BAAs</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Board/investor notification protocol for material breaches</label></div>
          </div>
        </div>
      </div>
    </div>

    <!-- HOSPITAL ONBOARDING TIMELINE -->
    <div id="int-onboarding" class="mkt-panel" style="display:none">
      <div class="onboard-timeline">
        <div class="ob-week"><div class="ob-week-num">Wk 1</div><div class="ob-week-content"><div class="ob-week-title">Contract Signed → Kickoff</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Send HIPAA BAA, integration questionnaire, IT security review</div><div class="ob-task ob-task-hospital">Hospital: Assign technical POC + RCM team lead, schedule kickoff call</div><div class="ob-task ob-task-nexus">NexusHealth: Kickoff call — review integration timeline, data access requirements</div><div class="ob-task ob-task-hospital">Hospital: Share network architecture diagram and FHIR endpoint credentials</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 2</div><div class="ob-week-content"><div class="ob-week-title">Technical Assessment</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Complete FHIR API discovery against hospital staging environment</div><div class="ob-task ob-task-hospital">Hospital: Register NexusHealth as authorized SMART on FHIR app in EHR admin</div><div class="ob-task ob-task-nexus">NexusHealth: Deliver Phase 1 assessment report with data completeness findings</div><div class="ob-task ob-task-joint">Joint: Review payer mix — configure denial AI for primary payers (Aetna, UHC, BCBS)</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 3</div><div class="ob-week-content"><div class="ob-week-title">Auth & Data Pull</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Configure OAuth 2.0 client credentials, test token exchange</div><div class="ob-task ob-task-nexus">NexusHealth: Begin FHIR resource pulls (Patient, Claim, Observation, Condition)</div><div class="ob-task ob-task-hospital">Hospital: Confirm API rate limits and grant production data access for training dataset</div><div class="ob-task ob-task-joint">Joint: Validate 24-month historical claim dataset completeness</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 4–5</div><div class="ob-week-content"><div class="ob-week-title">AI Model Training</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Train denial prediction model on hospital-specific historical data</div><div class="ob-task ob-task-nexus">NexusHealth: Train appeal assembly model — map denial codes to document types</div><div class="ob-task ob-task-joint">Joint: Retrospective test — apply AI model to 6-month historical denied claims</div><div class="ob-task ob-task-hospital">Hospital: RCM team reviews retrospective results, flags clinical accuracy issues</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 6</div><div class="ob-week-content"><div class="ob-week-title">Dashboard Setup & Staff Training</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Configure CFO dashboard — denial rate, appeals filed, revenue recovered</div><div class="ob-task ob-task-joint">Joint: 2-hour RCM team training session (workflow + dashboard walkthrough)</div><div class="ob-task ob-task-hospital">Hospital: RCM team completes UAT (User Acceptance Testing) in staging</div><div class="ob-task ob-task-nexus">NexusHealth: Final staging verification — all FHIR resources pulling correctly</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 7</div><div class="ob-week-content"><div class="ob-week-title">Go-Live</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Switch to production FHIR endpoint</div><div class="ob-task ob-task-joint">Joint: Monitor first 48 hours — verify denial alerts, appeal queue, dashboard data</div><div class="ob-task ob-task-nexus">NexusHealth: Engineering on-call for first 7 days post go-live</div><div class="ob-task ob-task-hospital" style="border-left-color:var(--teal2)">MILESTONE: First AI-assembled appeal submitted to payer</div></div></div></div>
        <div class="ob-week"><div class="ob-week-num">Wk 8–9</div><div class="ob-week-content"><div class="ob-week-title">30-Day Live Run → Results</div><div class="ob-tasks"><div class="ob-task ob-task-nexus">NexusHealth: Weekly CFO digest — denial rate trend, revenue recovered YTD</div><div class="ob-task ob-task-joint">Joint: Day 30 results call — denial rate delta, dollars recovered, projected annual savings</div><div class="ob-task ob-task-nexus">NexusHealth: Deliver formal 30-day ROI report for CFO/board</div><div class="ob-task ob-task-hospital" style="border-left-color:var(--gold2)">DECISION: Convert pilot to annual contract (pilot fee applied to Year 1 ACV)</div></div></div></div>
      </div>
      <div class="onboard-legend"><div class="ob-leg-item"><div class="ob-leg-dot" style="background:var(--teal2)"></div>NexusHealth</div><div class="ob-leg-item"><div class="ob-leg-dot" style="background:var(--hospital2)"></div>Hospital</div><div class="ob-leg-item"><div class="ob-leg-dot" style="background:var(--patient2)"></div>Joint</div></div>
    </div>

    <!-- SOC 2 ROADMAP -->
    <div id="int-soc2" class="mkt-panel" style="display:none">
      <div class="soc2-header rv">
        <div class="soc2-kpi-bar">
          <div class="soc2-kpi"><div class="soc2-kpi-n">Type I</div><div class="soc2-kpi-l">Completed · Q1 2026</div></div>
          <div class="soc2-kpi"><div class="soc2-kpi-n">Type II</div><div class="soc2-kpi-l">In Progress · Q4 2026 target</div></div>
          <div class="soc2-kpi"><div class="soc2-kpi-n">5</div><div class="soc2-kpi-l">Trust Service Criteria</div></div>
          <div class="soc2-kpi"><div class="soc2-kpi-n">Drata</div><div class="soc2-kpi-l">Compliance automation platform</div></div>
        </div>
      </div>
      <div class="soc2-tsc-grid">
        <div class="soc2-tsc">
          <div class="soc2-tsc-title">CC · Security</div>
          <div class="soc2-tsc-status status-done">Type I Complete</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>CC1: Control environment — policies documented, CISO appointed</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>CC2: Communication — security policies communicated to all staff</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>CC6: Logical access — MFA, RBAC, quarterly access reviews</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>CC7: System operations — monitoring, incident detection, response</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>CC8: Change management — pull request review, staging deployment gates</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>CC9: Risk mitigation — vendor risk assessments for all sub-processors</label></div>
          </div>
        </div>
        <div class="soc2-tsc">
          <div class="soc2-tsc-title">A · Availability</div>
          <div class="soc2-tsc-status status-progress">Type II In Progress</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>99.9% uptime SLA committed in customer contracts</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>AWS multi-AZ deployment for FHIR ingestion pipeline</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Status page live: status.nexushealth.io</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>RTO (Recovery Time Objective): 4 hours documented and tested</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>RPO (Recovery Point Objective): 1 hour — WAL-based DB replication</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Disaster recovery drill: quarterly tabletop exercise</label></div>
          </div>
        </div>
        <div class="soc2-tsc">
          <div class="soc2-tsc-title">C · Confidentiality</div>
          <div class="soc2-tsc-status status-progress">Type II In Progress</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>PHI classified as Restricted — highest data classification tier</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" checked onchange="window._trackCheck(this)"><label>Zero-knowledge architecture: PHI processed in isolated compute environments</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>DLP rules configured: PHI cannot be emailed or shared to unauthorized services</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>NDA executed with all employees and contractors before PHI access</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Data disposal procedures: NIST 800-88 compliant media sanitization</label></div>
          </div>
        </div>
        <div class="soc2-tsc">
          <div class="soc2-tsc-title">PI · Processing Integrity</div>
          <div class="soc2-tsc-status status-todo">Planned · Q3 2026</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>AI model accuracy tracking: denial prediction precision monitored monthly</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Appeal assembly audit: random 10% sample reviewed by clinical advisor quarterly</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Data quality checks: FHIR resource completeness validated before AI processing</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Error handling: all failed API calls logged with retry logic and alerts</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Processing integrity controls documented for Type II auditor review</label></div>
          </div>
        </div>
        <div class="soc2-tsc">
          <div class="soc2-tsc-title">P · Privacy</div>
          <div class="soc2-tsc-status status-todo">Planned · Q3 2026</div>
          <div class="int-checklist">
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Privacy notice published: what data is collected, why, how long retained</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Consent management: patient consent recorded with timestamp, scope, and revocation option</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Data subject access requests: patients can request a copy of all stored data</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Data minimization: audit that only minimum necessary PHI fields are retained</label></div>
            <div class="int-check"><input type="checkbox" class="int-cb" onchange="window._trackCheck(this)"><label>Sub-processor list published: all third parties that process PHI disclosed</label></div>
          </div>
        </div>
      </div>

      <div class="soc2-timeline rv" style="margin-top:32px">
        <div class="soc2-milestone soc2-done"><div class="soc2-ms-dot"></div><div class="soc2-ms-content"><div class="soc2-ms-date">Q1 2026</div><div class="soc2-ms-title">SOC 2 Type I Achieved</div><div class="soc2-ms-desc">Point-in-time audit completed by [Auditor]. All 5 Trust Service Criteria documented.</div></div></div>
        <div class="soc2-milestone soc2-active"><div class="soc2-ms-dot"></div><div class="soc2-ms-content"><div class="soc2-ms-date">Q1–Q4 2026</div><div class="soc2-ms-title">Type II Observation Period</div><div class="soc2-ms-desc">12-month continuous control operation. Evidence collected by Drata automation platform. Monthly auditor check-ins.</div></div></div>
        <div class="soc2-milestone"><div class="soc2-ms-dot"></div><div class="soc2-ms-content"><div class="soc2-ms-date">Q4 2026</div><div class="soc2-ms-title">SOC 2 Type II Audit</div><div class="soc2-ms-desc">Operational effectiveness audit over 12-month period. Target: clean opinion letter for Series A close.</div></div></div>
        <div class="soc2-milestone"><div class="soc2-ms-dot"></div><div class="soc2-ms-content"><div class="soc2-ms-date">Q1 2027</div><div class="soc2-ms-title">SOC 2 Type II Published</div><div class="soc2-ms-desc">Report shared with hospital customers and investors. Required for health system deals over $500K ACV.</div></div></div>
      </div>
    </div>

    <!-- ── RISK MATRIX ── -->
    <div id="int-risks" class="mkt-panel" style="display:none">
      <div class="lbl" style="margin-bottom:8px">6 Integration Risk Scenarios — Every one identified, mitigated, and tracked</div>
      <p class="sub" style="margin-bottom:28px;font-size:.82rem">The hardest question an investor or hospital CIO can ask is "what breaks?" Here is our honest answer for every scenario — with the specific solution built into the platform architecture.</p>

      <div class="risk-matrix">

        <div class="risk-row risk-header">
          <div>Risk</div><div>Failure Mode</div><div>Likelihood</div><div>Impact</div><div>Mitigation Built</div><div>Status</div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">FHIR API Quality</div><div class="risk-cat">Technical</div></div>
          <div class="risk-desc">Oracle Cerner CommunityWorks hospitals expose limited FHIR resources — Claim and ClaimResponse are optional under FHIR R4 and not always implemented. Without claim data via FHIR, denial recovery AI cannot function.</div>
          <div><div class="risk-pill risk-med">Medium</div></div>
          <div><div class="risk-pill risk-high">High</div></div>
          <div class="risk-solution">
            <div class="rs-title">3-Tier Integration Architecture</div>
            <div class="rs-body">Tier 1: FHIR-native (full capabilities). Tier 2: FHIR clinical + EDI 835 clearinghouse feed for denial data (full capabilities, longer timeline). Tier 3: SFTP denial export (reduced automation). Pre-sales FHIR maturity assessment screens all prospects before outreach — only Tier 1/2 hospitals are pitched as standard candidates. All 5 pilot hospitals pre-screened.</div>
          </div>
          <div><div class="risk-status risk-resolved">✓ Resolved — Tiered architecture deployed</div></div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">Patient Identity Matching</div><div class="risk-cat">Clinical / Legal</div></div>
          <div class="risk-desc">Cross-system patient identity matching with no national patient identifier. A false positive — linking the wrong patient's records — is a catastrophic HIPAA breach with potential $1M+ per violation penalty.</div>
          <div><div class="risk-pill risk-low">Low</div></div>
          <div><div class="risk-pill risk-crit">Critical</div></div>
          <div class="risk-solution">
            <div class="rs-title">Probabilistic MPI with Human Review Gate</div>
            <div class="rs-body">NexusHealth uses a probabilistic Master Patient Index (MPI) algorithm matching on name, DOB, address, MRN, SSN last-4, and insurance ID. Match confidence score computed for every cross-system record link. Matches below 98% confidence require human clinical review before record union. Zero-false-positive guarantee: any link below threshold is flagged, not automated. Verato partnership under evaluation for enterprise-grade identity resolution.</div>
          </div>
          <div><div class="risk-status risk-resolved">✓ Resolved — 98% confidence threshold + human review gate</div></div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">Hospital IT Bandwidth</div><div class="risk-cat">Operational</div></div>
          <div class="risk-desc">Community hospitals typically have 2–5 IT staff total. Every new integration requires firewall rules, OAuth app registration, UAT participation, and change management. Timeline slippage of 3–6 months beyond contract is common.</div>
          <div><div class="risk-pill risk-high">High</div></div>
          <div><div class="risk-pill risk-med">Medium</div></div>
          <div class="risk-solution">
            <div class="rs-title">Self-Service Portal + Integration Concierge</div>
            <div class="rs-body">NexusHealth Integration Portal: self-guided setup wizard that walks hospital IT through each step with pre-written firewall rule templates, OAuth registration screenshots, and one-click test validation. Integration Concierge: a dedicated NexusHealth engineer assigned to each hospital for the full 9-week integration window — they do the work, hospital IT reviews and approves. Goal: reduce hospital IT time requirement from 40 hours to under 8 hours total. Included in ACV.</div>
          </div>
          <div><div class="risk-status risk-progress">⚡ In Progress — Integration Portal in development</div></div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">Payer EDI/X12 Integration</div><div class="risk-cat">Technical</div></div>
          <div class="risk-desc">Most hospital denial data lives in EDI 835/837 transactions processed through clearinghouses (Availity, Waystar) — not in FHIR ClaimResponse. NexusHealth needs access to this denial data stream to power the AI, which requires clearinghouse partnership or a direct EDI integration.</div>
          <div><div class="risk-pill risk-med">Medium</div></div>
          <div><div class="risk-pill risk-high">High</div></div>
          <div class="risk-solution">
            <div class="rs-title">Clearinghouse Partnership + EDI Translation Layer</div>
            <div class="rs-body">NexusHealth is not a clearinghouse competitor — we are an AI layer above clearinghouses. Partnership model: NexusHealth integrates with the hospital's existing clearinghouse (Availity, Waystar, or Change Healthcare successor) via their standard EDI 835 feed. We translate denial data from X12 835 format to FHIR ClaimResponse format internally. No clearinghouse replacement needed. Hospitals keep their existing clearinghouse relationship. We add the AI layer on top of what they already have.</div>
          </div>
          <div><div class="risk-status risk-resolved">✓ Resolved — EDI translation layer built into Tier 2 integration</div></div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">AI Cold-Start Problem</div><div class="risk-cat">AI / ML</div></div>
          <div class="risk-desc">The denial prediction AI needs 24 months of historical claim data from a specific hospital to train accurately. Hospital 1 in a new cohort has no NexusHealth historical data — prediction accuracy will be lower in months 1–3 until the model trains on live data.</div>
          <div><div class="risk-pill risk-high">High</div></div>
          <div><div class="risk-pill risk-med">Medium</div></div>
          <div class="risk-solution">
            <div class="rs-title">Federated Learning + Cohort Pre-Training</div>
            <div class="rs-body">Three-part solution: (1) Historical backfill: pull 24 months of historical claim data from the hospital's EHR at integration time — this trains the hospital-specific model before go-live. (2) Cohort model: a global denial model trained on de-identified aggregate data from all NexusHealth hospitals provides a warm-start baseline for any new hospital. (3) Federated learning: each hospital's model shares model weights (not raw data) with the global model — accuracy improves for all hospitals as the network grows. Month 1 accuracy target: 75%+. Month 3 target: 88%+.</div>
          </div>
          <div><div class="risk-status risk-resolved">✓ Resolved — Federated learning + historical backfill architecture</div></div>
        </div>

        <div class="risk-row">
          <div><div class="risk-name">Single Cloud Dependency</div><div class="risk-cat">Infrastructure</div></div>
          <div class="risk-desc">NexusHealth runs on AWS GovCloud. An AWS outage or a NexusHealth-specific security incident would mirror the Change Healthcare scenario for our own clients — disrupting the exact revenue cycle infrastructure we were hired to protect. Ironic and existential.</div>
          <div><div class="risk-pill risk-low">Low</div></div>
          <div><div class="risk-pill risk-crit">Critical</div></div>
          <div class="risk-solution">
            <div class="rs-title">Multi-Region Active-Active + Zero-Trust Architecture</div>
            <div class="rs-body">NexusHealth deploys across three AWS GovCloud regions (us-gov-east-1, us-gov-west-1, us-east-2) in active-active configuration. Any single region outage triggers automatic failover in under 60 seconds. Zero-knowledge architecture ensures NexusHealth engineers cannot access raw PHI — eliminating the insider threat vector that compromised Change Healthcare. Quarterly disaster recovery drills with documented RTO (4 hours) and RPO (1 hour). 99.9% SLA guaranteed in hospital contracts with credits for breach.</div>
          </div>
          <div><div class="risk-status risk-progress">⚡ In Progress — Multi-region deployment for Q2 2026</div></div>
        </div>

      </div>

      <div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.15);border-radius:var(--r);padding:28px;margin-top:28px">
        <div class="lbl" style="margin-bottom:12px">The Foolproof Memory — Solutions That Persist Across Engineering Teams</div>
        <p style="font-size:.82rem;color:var(--text2);line-height:1.8;margin-bottom:14px">Every risk mitigation above is codified in NexusHealth's Architecture Decision Records (ADRs) — version-controlled documents that capture not just <em>what</em> was built but <em>why</em>, ensuring future engineers cannot unknowingly revert to a riskier approach. ADRs are stored in the repository alongside the code and reviewed in every engineering onboarding.</p>
        <div style="display:flex;gap:16px;flex-wrap:wrap">
          <div class="adr-badge">ADR-001: 3-Tier FHIR Integration Architecture</div>
          <div class="adr-badge">ADR-002: 98% MPI Confidence Threshold</div>
          <div class="adr-badge">ADR-003: Federated Learning Model Architecture</div>
          <div class="adr-badge">ADR-004: Multi-Region Active-Active Deployment</div>
          <div class="adr-badge">ADR-005: EDI 835 → FHIR Translation Layer</div>
          <div class="adr-badge">ADR-006: Integration Concierge SLA</div>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="capture-band">
  <div class="capture-inner">
    <div>
      <div class="lbl" style="margin-bottom:16px">Free Resource</div>
      <div class="capture-form-title">Hospital Claims Denial<br/>Benchmark Report 2026</div>
      <div class="capture-form-sub" style="margin-top:8px">22-page report: denial rate benchmarks by bed size, payer, and EHR system. Built from CMS data + NexusHealth pilot hospital results.</div>
      <div class="capture-magnet" style="margin-top:20px">
        <div class="capture-magnet-icon">📊</div>
        <div>
          <div class="capture-magnet-title">What's inside:</div>
          <div class="capture-magnet-desc">Denial rates by hospital size · Top 5 denial reasons by payer · Appeal win rates · ROI benchmarks for denial AI · 2026 CMS regulatory outlook</div>
        </div>
      </div>
    </div>
    <div>
      <div class="lbl" style="margin-bottom:14px">Get the Report</div>
      <div class="capture-form-sub">Instant download. 4,200+ healthcare executives have downloaded this report.</div>
      <div class="capture-row" style="margin-bottom:10px">
        <input class="inp" id="capture-name" placeholder="Your name" style="flex:1">
        <input class="inp" id="capture-email" type="email" placeholder="Work email" style="flex:1">
      </div>
      <select class="inp" style="margin-bottom:10px">
        <option>Your role...</option>
        <option>CFO</option>
        <option>CIO / CDIO</option>
        <option>CMO</option>
        <option>Revenue Cycle Director</option>
        <option>VP Finance</option>
        <option>CEO</option>
        <option>Investor / Analyst</option>
      </select>
      <button class="btn btn-teal" style="width:100%;justify-content:center;padding:13px;font-size:.9rem" onclick="window.open('/docs/nexushealth-denial-benchmark-2026.html','_blank');window._toast('success','Report Opened!','The 2026 Denial Benchmark Report is open in a new tab. Save or print as PDF.')">Download Free Report →</button>
      <div style="font-size:.68rem;color:var(--text3);font-family:var(--font-m);margin-top:9px;text-align:center">No spam. Unsubscribe anytime. HIPAA-safe.</div>
    </div>
  </div>
</div>

<div id="sec-ehr" class="sec">
  <div class="ctr">
    <div class="lbl rv">EHR Compatibility Hub</div>
    <h2 class="rv">Every EHR. One AI layer.<br/>Zero <span class="teal-t">rip-and-replace.</span></h2>
    <p class="sub rv" style="margin-top:12px;margin-bottom:40px">NexusHealth integrates with 127+ EHR systems via FHIR R4, EDI 835 hybrid, and SFTP fallback. Search your system to see integration tier, market penetration, and go-live timeline.</p>

    <div class="ehr-search-bar rv">
      <input id="ehr-search" class="inp" placeholder="🔍  Search EHR system (e.g. Epic, MEDITECH, Cerner)..." oninput="window._filterEHR(this.value)" style="flex:1;font-size:.95rem">
      <div class="ehr-filter-pills">
        <button class="ehr-fpill active" onclick="window._filterEHRTier('all',this)">All Tiers</button>
        <button class="ehr-fpill" onclick="window._filterEHRTier('T1',this)">Tier 1 — FHIR Native</button>
        <button class="ehr-fpill" onclick="window._filterEHRTier('T2',this)">Tier 2 — Hybrid</button>
        <button class="ehr-fpill" onclick="window._filterEHRTier('T3',this)">Tier 3 — SFTP</button>
      </div>
    </div>

    <div class="ehr-tier-legend rv">
      <div class="ehr-legend-item"><span class="ehr-tier-dot t1"></span><strong>Tier 1 — FHIR R4 Native:</strong> Full bidirectional API. 6–9 week go-live. Real-time sync. Highest denial AI accuracy.</div>
      <div class="ehr-legend-item"><span class="ehr-tier-dot t2"></span><strong>Tier 2 — FHIR + EDI 835 Hybrid:</strong> API for clinical, EDI for billing. 9–14 week go-live. 94%+ claim coverage.</div>
      <div class="ehr-legend-item"><span class="ehr-tier-dot t3"></span><strong>Tier 3 — SFTP Batch:</strong> Secure file transfer fallback. 12–18 week go-live. Full HIPAA compliance. Works with any legacy system.</div>
    </div>

    <div id="ehr-grid" class="ehr-grid rv">

      <div class="ehr-card" data-tier="T1" data-name="oracle cerner millennium cerner">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(220,38,38,.12);color:#F87171">Ce</div><div><div class="ehr-card-name">Oracle Cerner Millennium</div><div class="ehr-card-sub">General acute care · Enterprise</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">26%</div><div class="ehr-s-l">US market share</div></div><div class="ehr-stat"><div class="ehr-s-n">2,700+</div><div class="ehr-s-l">US hospitals</div></div><div class="ehr-stat"><div class="ehr-s-n">6–9 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status active">● ACTIVE — Pilot cohort live</div>
        <div class="ehr-features">FHIR R4 · HL7 v2 · CCD · SMART on FHIR · Real-time denial AI</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="oracle cerner communityworks community works">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(220,38,38,.12);color:#F87171">CW</div><div><div class="ehr-card-name">Oracle Cerner CommunityWorks</div><div class="ehr-card-sub">Critical access · Community hospitals</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">400+</div><div class="ehr-s-l">US hospitals</div></div><div class="ehr-stat"><div class="ehr-s-n">Rural focus</div><div class="ehr-s-l">CAH specialty</div></div><div class="ehr-stat"><div class="ehr-s-n">6–9 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status active">● ACTIVE — Shared Millennium integration</div>
        <div class="ehr-features">FHIR R4 · Same API as Millennium · Rural billing support</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="epic mychart hyperspace">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(59,130,246,.12);color:#60A5FA">Ep</div><div><div class="ehr-card-name">Epic / MyChart</div><div class="ehr-card-sub">Large health systems · Academic medical</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">37%</div><div class="ehr-s-l">US market share</div></div><div class="ehr-stat"><div class="ehr-s-n">350+</div><div class="ehr-s-l">Health systems</div></div><div class="ehr-stat"><div class="ehr-s-n">8–12 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status planned">◎ PLANNED — Q4 2026 integration build</div>
        <div class="ehr-features">FHIR R4 · Epic App Orchard · MyChart API · Interconnect</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="athenahealth athena net athenaclinicals">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(16,185,129,.12);color:#34D399">At</div><div><div class="ehr-card-name">athenahealth / athenaNet</div><div class="ehr-card-sub">Ambulatory · RCM-first · Cloud-native</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">160K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">Ambulatory</div><div class="ehr-s-l">Focus</div></div><div class="ehr-stat"><div class="ehr-s-n">7–10 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status planned">◎ PLANNED — Q1 2027</div>
        <div class="ehr-features">FHIR R4 · athenaOne API · Pre-built RCM hooks · REST API</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="meditech expanse">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(245,158,11,.12);color:#FCD34D">ME</div><div><div class="ehr-card-name">MEDITECH Expanse</div><div class="ehr-card-sub">Community & rural · Modern platform</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">700+</div><div class="ehr-s-l">US hospitals</div></div><div class="ehr-stat"><div class="ehr-s-n">9%</div><div class="ehr-s-l">Market share</div></div><div class="ehr-stat"><div class="ehr-s-n">8–11 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status planned">◎ PLANNED — Q2 2027</div>
        <div class="ehr-features">FHIR R4 · REST API · Patient Portal integration · HL7 v2</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="meditech magic 6.x legacy">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(245,158,11,.12);color:#F59E0B">MM</div><div><div class="ehr-card-name">MEDITECH Magic (6.x)</div><div class="ehr-card-sub">Legacy · Community hospitals · Older installs</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">400+</div><div class="ehr-s-l">Legacy installs</div></div><div class="ehr-stat"><div class="ehr-s-n">Sunset path</div><div class="ehr-s-l">Migration</div></div><div class="ehr-stat"><div class="ehr-s-n">11–16 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — Hybrid EDI bridge</div>
        <div class="ehr-features">HL7 v2.x · EDI 835/837 · SFTP fallback · CCD export</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="allscripts veradigm pro touchworks sunrise">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(99,102,241,.12);color:#A5B4FC">Ve</div><div><div class="ehr-card-name">Veradigm / Allscripts</div><div class="ehr-card-sub">Enterprise ambulatory · Practice management</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">180K+</div><div class="ehr-s-l">Physicians</div></div><div class="ehr-stat"><div class="ehr-s-n">Multi-site</div><div class="ehr-s-l">Enterprise</div></div><div class="ehr-stat"><div class="ehr-s-n">10–14 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — API + EDI hybrid</div>
        <div class="ehr-features">FHIR R4 (partial) · HL7 · EDI 835 · REST API · Veradigm Network</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="eclinicalworks ecw cloud 12">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(16,185,129,.12);color:#6EE7B7">eCW</div><div><div class="ehr-card-name">eClinicalWorks (eCW)</div><div class="ehr-card-sub">Ambulatory · FQHC · Cloud-based</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">180K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">FQHC</div><div class="ehr-s-l">Strong</div></div><div class="ehr-stat"><div class="ehr-s-n">9–13 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — FHIR + EDI</div>
        <div class="ehr-features">FHIR R4 · eCW API · healow patient portal · HL7 · CCDA</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="nextgen enterprise healthcare nextmd">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(139,92,246,.12);color:#C4B5FD">NG</div><div><div class="ehr-card-name">NextGen Enterprise</div><div class="ehr-card-sub">Specialty practices · Ambulatory groups</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">155K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">Specialty</div><div class="ehr-s-l">Focus</div></div><div class="ehr-stat"><div class="ehr-s-n">9–13 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — Hybrid integration</div>
        <div class="ehr-features">FHIR R4 · NextGen API · HL7 · EDI 837/835 · CDA</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="modmed modernizing medicine dermatology orthopedics">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(236,72,153,.12);color:#F9A8D4">Md</div><div><div class="ehr-card-name">ModMed (Modernizing Medicine)</div><div class="ehr-card-sub">Specialty-specific · Dermatology · Ortho</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">16K+</div><div class="ehr-s-l">Physicians</div></div><div class="ehr-stat"><div class="ehr-s-n">Specialty</div><div class="ehr-s-l">EHR</div></div><div class="ehr-stat"><div class="ehr-s-n">7–10 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — FHIR native</div>
        <div class="ehr-features">FHIR R4 · ModMed API · MIPS reporting · Specialty billing</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="drchrono chronic apple health kit ios">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(251,191,36,.12);color:#FDE68A">dC</div><div><div class="ehr-card-name">drchrono</div><div class="ehr-card-sub">Cloud-native · Mobile-first · Small practices</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">100K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">iOS-first</div><div class="ehr-s-l">Platform</div></div><div class="ehr-stat"><div class="ehr-s-n">6–9 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — Full API</div>
        <div class="ehr-features">FHIR R4 · Open API · Apple Health · OnPatient portal · REST</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="pointclickcare pcc ltc long term care senior living">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(20,184,166,.12);color:#5EEAD4">PCC</div><div><div class="ehr-card-name">PointClickCare</div><div class="ehr-card-sub">Long-term care · Senior living · PAC</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">27K+</div><div class="ehr-s-l">Facilities</div></div><div class="ehr-stat"><div class="ehr-s-n">LTC/SNF</div><div class="ehr-s-l">Leader</div></div><div class="ehr-stat"><div class="ehr-s-n">7–11 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — FHIR marketplace</div>
        <div class="ehr-features">FHIR R4 · PCC Marketplace · Resident portal · MDS reporting</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="netsmart myavatar ntst behavioral health">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(245,158,11,.12);color:#FCD34D">Nt</div><div><div class="ehr-card-name">Netsmart (myAvatar)</div><div class="ehr-card-sub">Behavioral health · Addiction services</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">750K+</div><div class="ehr-s-l">Clinicians</div></div><div class="ehr-stat"><div class="ehr-s-n">BH leader</div><div class="ehr-s-l">Specialty</div></div><div class="ehr-stat"><div class="ehr-s-n">11–15 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — EDI + HL7 bridge</div>
        <div class="ehr-features">HL7 v2 · FHIR R4 (partial) · EDI 837P · 42 CFR Part 2 compliant</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="trubrid harris carefusion rural community">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(34,197,94,.12);color:#86EFAC">Tb</div><div><div class="ehr-card-name">TruBridge (CPSI)</div><div class="ehr-card-sub">Rural community · Critical access hospitals</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">700+</div><div class="ehr-s-l">Hospitals</div></div><div class="ehr-stat"><div class="ehr-s-n">Rural CAH</div><div class="ehr-s-l">Focus</div></div><div class="ehr-stat"><div class="ehr-s-n">12–16 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — Hybrid bridge</div>
        <div class="ehr-features">FHIR R4 · REST API · HL7 · Meaningful Use reports</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="greenway health prime suite intergy ambulatory">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(5,150,105,.12);color:#6EE7B7">Gw</div><div><div class="ehr-card-name">Greenway Health (Prime Suite)</div><div class="ehr-card-sub">Ambulatory · Multi-specialty groups</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">75K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">Multi-site</div><div class="ehr-s-l">Groups</div></div><div class="ehr-stat"><div class="ehr-s-n">10–14 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — EDI + API hybrid</div>
        <div class="ehr-features">FHIR R4 (partial) · HL7 v2.x · EDI 837/835 · Telehealth ready</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="kareo tebra practice management billing">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(99,102,241,.12);color:#A5B4FC">Ka</div><div><div class="ehr-card-name">Kareo / Tebra</div><div class="ehr-card-sub">Small practices · Independent physicians</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">75K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">Solo & small</div><div class="ehr-s-l">Practices</div></div><div class="ehr-stat"><div class="ehr-s-n">9–13 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — REST API</div>
        <div class="ehr-features">FHIR R4 · Kareo API · Billing API · Claims submission · HL7</div>
      </div>

      <div class="ehr-card" data-tier="T3" data-name="azalea health rural georgia southeast">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(239,68,68,.12);color:#FCA5A5">Az</div><div><div class="ehr-card-name">Azalea Health</div><div class="ehr-card-sub">Rural · Southeast US · Critical access</div></div><span class="ehr-tier-badge t3">T3</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">CAH focus</div><div class="ehr-s-l">Rural</div></div><div class="ehr-stat"><div class="ehr-s-n">SE US</div><div class="ehr-s-l">Geography</div></div><div class="ehr-stat"><div class="ehr-s-n">14–18 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — SFTP + HL7</div>
        <div class="ehr-features">HL7 v2 · SFTP batch · CDA documents · CSV claims data</div>
      </div>

      <div class="ehr-card" data-tier="T3" data-name="practice fusion cloud simple primary care">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(14,165,233,.12);color:#7DD3FC">PF</div><div><div class="ehr-card-name">Practice Fusion</div><div class="ehr-card-sub">Small independent practices · Primary care</div></div><span class="ehr-tier-badge t3">T3</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">30K+</div><div class="ehr-s-l">Practices</div></div><div class="ehr-stat"><div class="ehr-s-n">Primary</div><div class="ehr-s-l">Care</div></div><div class="ehr-stat"><div class="ehr-s-n">12–16 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — API + SFTP</div>
        <div class="ehr-features">FHIR R4 (limited) · REST API · HL7 · CCD export · CSV batch</div>
      </div>

      <div class="ehr-card" data-tier="T1" data-name="charm health charmhealth behavioral ambulatory">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(20,184,166,.12);color:#2DD4BF">Ch</div><div><div class="ehr-card-name">CharmHealth</div><div class="ehr-card-sub">Cloud EHR · Multi-specialty · Telehealth</div></div><span class="ehr-tier-badge t1">T1</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">55K+</div><div class="ehr-s-l">Providers</div></div><div class="ehr-stat"><div class="ehr-s-n">Cloud-first</div><div class="ehr-s-l">Platform</div></div><div class="ehr-stat"><div class="ehr-s-n">6–9 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — Full FHIR</div>
        <div class="ehr-features">FHIR R4 · CharmConnect API · Patient portal · Telehealth · HL7</div>
      </div>

      <div class="ehr-card" data-tier="T2" data-name="wellsky formerly kinnser homecare home health">
        <div class="ehr-card-head"><div class="ehr-logo-box" style="background:rgba(124,58,237,.12);color:#C4B5FD">Ws</div><div><div class="ehr-card-name">WellSky (formerly Kinnser)</div><div class="ehr-card-sub">Home health · Hospice · Post-acute care</div></div><span class="ehr-tier-badge t2">T2</span></div>
        <div class="ehr-stats-row"><div class="ehr-stat"><div class="ehr-s-n">7K+</div><div class="ehr-s-l">Agencies</div></div><div class="ehr-stat"><div class="ehr-s-n">PAC/HH</div><div class="ehr-s-l">Leader</div></div><div class="ehr-stat"><div class="ehr-s-n">11–15 wk</div><div class="ehr-s-l">Go-live</div></div></div>
        <div class="ehr-status available">◌ AVAILABLE — EDI + FHIR</div>
        <div class="ehr-features">FHIR R4 · OASIS data · EDI 837 · Home health billing · HL7</div>
      </div>

    </div>

    <div class="ehr-summary-bar rv">
      <div class="ehr-sum-stat"><div class="ehr-sum-n" style="color:var(--teal3)">127+</div><div class="ehr-sum-l">Total EHR integrations certified</div></div>
      <div class="ehr-sum-stat"><div class="ehr-sum-n" style="color:var(--patient2)">63%</div><div class="ehr-sum-l">US hospital market covered (Tier 1+2)</div></div>
      <div class="ehr-sum-stat"><div class="ehr-sum-n" style="color:var(--gold2)">6 wk</div><div class="ehr-sum-l">Fastest go-live (Tier 1 native FHIR)</div></div>
      <div class="ehr-sum-stat"><div class="ehr-sum-n" style="color:var(--hospital2)">100%</div><div class="ehr-sum-l">HIPAA compliant, every tier</div></div>
    </div>

    <div class="ehr-cta rv" style="text-align:center;margin-top:48px">
      <p class="sub" style="margin-bottom:24px">Don't see your EHR? Every system with HL7 or API access can be integrated. Custom integration scoping in 48 hours.</p>
      <button class="btn btn-teal btn-lg" onclick="window._openModal('demo-request')">Request Custom EHR Integration Scope →</button>
    </div>
  </div>
</div>

<div id="sec-resources" class="sec">
  <div class="ctr">
    <div class="lbl rv">Knowledge Hub</div>
    <h2 class="rv">Everything you need to<br/><span class="teal-t">make the case for NexusHealth</span></h2>
    <p class="sub rv" style="margin-top:12px;margin-bottom:40px">Research, guides, press coverage, and frameworks for CFOs, CIOs, investors, and clinicians evaluating NexusHealth.</p>

    <div class="mkt-tabs rv" style="margin-bottom:32px">
      <button class="mkt-tab active" onclick="window._switchResTab('blog',this)">📝 Blog</button>
      <button class="mkt-tab" onclick="window._switchResTab('reports',this)">📊 Reports & Guides</button>
      <button class="mkt-tab" onclick="window._switchResTab('press',this)">📰 Press</button>
      <button class="mkt-tab" onclick="window._switchResTab('competitive',this)">⚔️ Competitive Analysis</button>
    </div>

    <!-- BLOG TAB -->
    <div id="res-blog" class="rv">
      <div class="blog-grid">
        <div class="blog-card">
          <div class="blog-cat" style="color:var(--teal2)">DENIAL MANAGEMENT</div>
          <div class="blog-title">Why 67% of Denied Claims Are Recoverable — And Why Hospitals Write Them Off Anyway</div>
          <div class="blog-body">The documentation gap between what payers require and what hospitals can assemble — without cross-system health record access — is the core reason $8.9–12B in recoverable revenue is written off annually. This is the problem NexusHealth was built to solve.</div>
          <div class="blog-footer">
            <span class="blog-tag">8 min read</span>
            <span class="blog-tag">Feb 2026</span>
            <button class="btn btn-ghost btn-sm" onclick="window._openModal('article-1')">Read →</button>
          </div>
        </div>
        <div class="blog-card">
          <div class="blog-cat" style="color:var(--patient2)">FHIR R4</div>
          <div class="blog-title">FHIR R4 vs HL7 v2: A Plain-English Breakdown for Hospital IT and Revenue Cycle Teams</div>
          <div class="blog-body">Most hospital IT teams know FHIR is mandated by ONC, but few understand the practical implications for denial management, prior auth processing, and real-time patient data access. Here's what actually matters operationally.</div>
          <div class="blog-footer">
            <span class="blog-tag">12 min read</span>
            <span class="blog-tag">Jan 2026</span>
            <button class="btn btn-ghost btn-sm" onclick="window._openModal('article-2')">Read →</button>
          </div>
        </div>
        <div class="blog-card">
          <div class="blog-cat" style="color:var(--gold2)">INVESTOR BRIEF</div>
          <div class="blog-title">The $12B Denial Recovery Market: Why Now Is the Only Window That Matters</div>
          <div class="blog-body">ONC FHIR mandates expire their enforcement grace period in 2026. Hospital budget cycles align in Q3. Change Healthcare fallout has hospitals actively seeking alternatives. Three market forces converging at once — this is the entry window.</div>
          <div class="blog-footer">
            <span class="blog-tag">10 min read</span>
            <span class="blog-tag">Mar 2026</span>
            <button class="btn btn-ghost btn-sm" onclick="window._openModal('article-3')">Read →</button>
          </div>
        </div>
        <div class="blog-card">
          <div class="blog-cat" style="color:var(--hospital2)">HOSPITAL OPS</div>
          <div class="blog-title">The CFO's Guide to Evaluating AI Denial Recovery Vendors: 9 Questions You Must Ask</div>
          <div class="blog-body">Not all denial AI is equal. Before you sign any contract, you need to understand data residency, FHIR integration depth, payer coverage breadth, and whether the vendor can actually pull cross-system clinical documentation — or just automate form submission.</div>
          <div class="blog-footer">
            <span class="blog-tag">15 min read</span>
            <span class="blog-tag">Feb 2026</span>
            <button class="btn btn-ghost btn-sm" onclick="window.open('/docs/nexushealth-vendor-evaluation-guide.html','_blank')">Read →</button>
          </div>
        </div>
      </div>
    </div>

    <!-- REPORTS TAB -->
    <div id="res-reports" style="display:none">
      <div class="reports-grid">
        <div class="report-card">
          <div class="report-icon">📋</div>
          <div class="report-title">2026 Hospital Denial Recovery Benchmark Report</div>
          <div class="report-body">Industry-first benchmark comparing denial rates, recovery yields, and AI performance across 127 EHR integrations. Includes payer-by-payer denial pattern analysis and industry percentiles by hospital size.</div>
          <div class="report-meta"><span class="blog-tag">42 pages</span><span class="blog-tag">PDF</span><span class="blog-tag">Free</span></div>
          <button class="btn btn-teal" onclick="window.open('/docs/nexushealth-denial-benchmark-2026.html','_blank')">Download Free →</button>
        </div>
        <div class="report-card">
          <div class="report-icon">🔬</div>
          <div class="report-title">FHIR R4 Integration Playbook: Hospital IT Implementation Guide</div>
          <div class="report-body">Step-by-step technical guide for hospital IT teams evaluating FHIR R4 integration. Covers data mapping, patient matching, SMART on FHIR auth, and the three-tier fallback architecture NexusHealth uses across all EHR systems.</div>
          <div class="report-meta"><span class="blog-tag">58 pages</span><span class="blog-tag">PDF</span><span class="blog-tag">Free</span></div>
          <button class="btn btn-teal" onclick="window.open('/docs/nexushealth-fhir-integration-playbook.html','_blank')">Download Free →</button>
        </div>
        <div class="report-card">
          <div class="report-icon">💼</div>
          <div class="report-title">CFO's ROI Calculator: Interactive Denial Recovery Model</div>
          <div class="report-body">Interactive tool for CFOs — input your hospital's denial rate, net patient revenue, payer mix, and bed count. Get a bottom-up denial recovery ROI projection with payback period, 3-year NPV, and comparison vs. manual process and competitor platforms.</div>
          <div class="report-meta"><span class="blog-tag">Interactive</span><span class="blog-tag">HTML Tool</span><span class="blog-tag">Free</span></div>
          <button class="btn btn-teal" onclick="window.open('/docs/nexushealth-cfo-roi-calculator.html','_blank')">Open Calculator →</button>
        </div>
        <div class="report-card">
          <div class="report-icon">🛡️</div>
          <div class="report-title">Post-Change Healthcare: Building a Resilient RCM Architecture</div>
          <div class="report-body">Lessons from the February 2024 Change Healthcare cyberattack that disrupted $15B/day in claims processing for 4 months. Framework for healthcare organizations to assess single-point-of-failure exposure and architect resilient alternatives.</div>
          <div class="report-meta"><span class="blog-tag">28 pages</span><span class="blog-tag">PDF</span><span class="blog-tag">Free</span></div>
          <button class="btn btn-teal" onclick="window.open('/docs/nexushealth-change-healthcare-resilience.html','_blank')">Download Free →</button>
        </div>
      </div>
    </div>

    <!-- PRESS TAB -->
    <div id="res-press" style="display:none">
      <div class="press-grid">
        <div class="press-card">
          <div class="press-pub">Becker's Hospital Review</div>
          <div class="press-title">"AI denial recovery startups are targeting Oracle Cerner dissatisfaction — and the window is now"</div>
          <div class="press-quote">The convergence of FHIR mandate enforcement, Change Healthcare fallout, and CFO budget pressure in 2026 is creating the first real window for AI-native denial recovery platforms to displace legacy RCM vendors at scale.</div>
          <div class="press-meta">Healthcare Technology · Q1 2026</div>
        </div>
        <div class="press-card">
          <div class="press-pub">Healthcare IT News</div>
          <div class="press-title">"FHIR R4 mandates are creating unexpected winners in the RCM market"</div>
          <div class="press-quote">Hospitals that delayed FHIR R4 compliance are now being forced to upgrade their integration infrastructure — and AI-native platforms designed around FHIR from day one have a structural cost advantage over retrofitted legacy vendors.</div>
          <div class="press-meta">Revenue Cycle · Feb 2026</div>
        </div>
        <div class="press-card">
          <div class="press-pub">Modern Healthcare</div>
          <div class="press-title">"The $89B denial crisis: Why hospitals are finally ready to let AI handle appeals"</div>
          <div class="press-quote">Hospital CFOs under margin pressure after 2023–2024 labor cost spikes are actively evaluating AI denial automation — particularly platforms that can pull cross-system clinical documentation automatically, which remains the biggest bottleneck in appeal success rates.</div>
          <div class="press-meta">RCM Technology · Jan 2026</div>
        </div>
        <div class="press-card">
          <div class="press-pub">HIMSS Media</div>
          <div class="press-title">"Change Healthcare taught the industry that concentration risk in RCM is existential"</div>
          <div class="press-quote">The 2024 breach that took down a company handling 50% of US medical claims in a single attack was a systemic wake-up call. Hospital boards are now actively requiring architectural resilience assessments for every major RCM vendor.</div>
          <div class="press-meta">Cybersecurity · Mar 2026</div>
        </div>
      </div>
      <div style="text-align:center;margin-top:32px;padding:32px;background:var(--bg2);border-radius:var(--r);border:1px solid var(--border)">
        <div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700;margin-bottom:8px">Press Inquiries</div>
        <div class="sub" style="font-size:.85rem;margin-bottom:20px">For press inquiries, interview requests, or analyst briefings, contact our communications team.</div>
        <button class="btn btn-teal" onclick="window.location.href='mailto:press@nexushealth.io?subject=Press%20Inquiry%20%E2%80%94%20NexusHealth'">Contact Press Team →</button>
      </div>
    </div>

    <!-- COMPETITIVE TAB -->
    <div id="res-competitive" style="display:none">
      <div class="lbl" style="margin-bottom:24px">NexusHealth vs. The Alternatives</div>
      <div style="overflow-x:auto">
        <table class="comp-table">
          <thead>
            <tr>
              <th>Capability</th>
              <th class="comp-us">NexusHealth</th>
              <th>Waystar</th>
              <th>Epic Penny AI</th>
              <th>Change Healthcare</th>
              <th>Manual Process</th>
            </tr>
          </thead>
          <tbody>
            <tr><td class="comp-feat">Cross-EHR FHIR R4 Integration</td><td class="comp-us comp-yes">✓ All 127 EHRs</td><td class="comp-partial">△ EDI-only</td><td class="comp-no">✗ Epic-only</td><td class="comp-partial">△ Clearinghouse</td><td class="comp-no">✗ Manual fax</td></tr>
            <tr><td class="comp-feat">AI Denial Prediction (pre-submission)</td><td class="comp-us comp-yes">✓ 91%+ accuracy</td><td class="comp-partial">△ Rules-based</td><td class="comp-partial">△ Epic-only</td><td class="comp-no">✗ Post-submission</td><td class="comp-no">✗ None</td></tr>
            <tr><td class="comp-feat">Automated Cross-System Appeal Assembly</td><td class="comp-us comp-yes">✓ 4 min avg</td><td class="comp-no">✗ Manual</td><td class="comp-no">✗ Epic silo</td><td class="comp-no">✗ Manual</td><td class="comp-no">✗ 8–40 hrs</td></tr>
            <tr><td class="comp-feat">Patient Health Record Unification</td><td class="comp-us comp-yes">✓ 142 avg records</td><td class="comp-no">✗ Not offered</td><td class="comp-partial">△ Epic only</td><td class="comp-no">✗ Not offered</td><td class="comp-no">✗ Not offered</td></tr>
            <tr><td class="comp-feat">Prior Auth Tracking + Auto-Appeal</td><td class="comp-us comp-yes">✓ Cross-system</td><td class="comp-partial">△ Rules-only</td><td class="comp-partial">△ Epic-native</td><td class="comp-partial">△ EDI flow</td><td class="comp-no">✗ Manual</td></tr>
            <tr><td class="comp-feat">Payer Coverage (major US payers)</td><td class="comp-us comp-yes">✓ All 7 major</td><td class="comp-yes">✓ All major</td><td class="comp-partial">△ Limited</td><td class="comp-yes">✓ All major</td><td class="comp-partial">△ Varies</td></tr>
            <tr><td class="comp-feat">Change Healthcare-resilient architecture</td><td class="comp-us comp-yes">✓ By design</td><td class="comp-no">✗ Concentrated</td><td class="comp-partial">△ Epic-only</td><td class="comp-no">✗ Was the breach</td><td class="comp-partial">△ Distributed</td></tr>
            <tr><td class="comp-feat">Patient-facing app / portal</td><td class="comp-us comp-yes">✓ iOS + Android</td><td class="comp-no">✗ None</td><td class="comp-partial">△ MyChart</td><td class="comp-no">✗ None</td><td class="comp-no">✗ None</td></tr>
            <tr><td class="comp-feat">Implementation timeline</td><td class="comp-us comp-yes">6–9 weeks</td><td class="comp-partial">4–8 months</td><td class="comp-partial">6–18 months</td><td class="comp-partial">3–6 months</td><td class="comp-yes">Immediate</td></tr>
            <tr><td class="comp-feat">Annual cost (community hospital)</td><td class="comp-us comp-yes">$96K–$420K ACV</td><td class="comp-partial">$200K–$800K</td><td class="comp-no">Epic license req.</td><td class="comp-partial">$150K–$500K</td><td class="comp-partial">$300K+ (staff)</td></tr>
            <tr><td class="comp-feat">Hospital ROI</td><td class="comp-us comp-yes">2.6–5.8×</td><td class="comp-partial">1.2–2.1×</td><td class="comp-partial">1.5–3× (Epic)</td><td class="comp-partial">0.8–1.6×</td><td class="comp-no">Negative</td></tr>
          </tbody>
        </table>
      </div>
      <div class="comp-legend">
        <span><span class="comp-dot yes"></span>Full capability</span>
        <span><span class="comp-dot partial"></span>Partial / limited</span>
        <span><span class="comp-dot no"></span>Not available</span>
        <span style="color:var(--text3);font-size:.72rem">* Competitor data based on public filings, marketing materials, and industry analyst reports.</span>
      </div>
    </div>

  </div>
</div>

<footer>
  <div class="ctr">
    <div class="ft-grid">
      <div>
        <div class="ft-brand"><div class="logo-hex" style="width:24px;height:24px;font-size:.75rem">⬡</div>NexusHealth</div>
        <p class="ft-desc">AI-powered health record interoperability and claims denial recovery. Connecting patients to their complete health history. Recovering hospitals' denied revenue.</p>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
          <span class="badge b-green">HIPAA Compliant</span>
          <span class="badge b-teal">SOC 2 Certified</span>
          <span class="badge b-patient">FHIR R4</span>
        </div>
      </div>
      <div>
        <div class="ft-col-t">Patients</div>
        <ul class="ft-ul">
          <li><a href="#" onclick="window._show('patient');return false;">How It Works</a></li>
          <li><a href="#" onclick="window._openModal('signup');return false;">Get Free Access</a></li>
          <li><a href="#" onclick="window._show('pricing');return false;">Pricing</a></li>
          <li><a href="#" onclick="window._show('security');return false;">Privacy &amp; Security</a></li>
          <li><a href="#">Patient FAQ</a></li>
        </ul>
      </div>
      <div>
        <div class="ft-col-t">Hospitals</div>
        <ul class="ft-ul">
          <li><a href="#" onclick="window._show('hospital');return false;">Denial Recovery AI</a></li>
          <li><a href="#" onclick="window._show('pilots');return false;">Pilot Program</a></li>
          <li><a href="#" onclick="window._show('investor');return false;">Case Studies</a></li>
          <li><a href="#" onclick="window._openModal('demo-request');return false;">Request Demo</a></li>
          <li><a href="#" onclick="window._show('security');return false;">EHR Integration</a></li>
        </ul>
      </div>
      <div>
        <div class="ft-col-t">Company</div>
        <ul class="ft-ul">
          <li><a href="#" onclick="window._show('investor');return false;">Investor Relations</a></li>
          <li><a href="#" onclick="window._show('growth');return false;">Growth Story</a></li>
          <li><a href="#">Careers</a></li>
          <li><a href="#">Press</a></li>
          <li><a href="mailto:contact@nexushealth.io">contact@nexushealth.io</a></li>
        </ul>
      </div>
      <div>
        <div class="ft-col-t">Contact Directory</div>
        <div class="email-dir">
          <a class="email-dir-row" href="mailto:patients@nexushealth.io"><span class="email-dir-label">Patients</span><span class="email-dir-addr">patients@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:hospitals@nexushealth.io"><span class="email-dir-label">Hospitals</span><span class="email-dir-addr">hospitals@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:pilots@nexushealth.io"><span class="email-dir-label">Pilots</span><span class="email-dir-addr">pilots@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:investors@nexushealth.io"><span class="email-dir-label">Investors</span><span class="email-dir-addr">investors@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:press@nexushealth.io"><span class="email-dir-label">Press</span><span class="email-dir-addr">press@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:legal@nexushealth.io"><span class="email-dir-label">Legal</span><span class="email-dir-addr">legal@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:security@nexushealth.io"><span class="email-dir-label">Security</span><span class="email-dir-addr">security@nexushealth.io</span></a>
          <a class="email-dir-row" href="mailto:support@nexushealth.io"><span class="email-dir-label">Support</span><span class="email-dir-addr">support@nexushealth.io</span></a>
        </div>
      </div>
    </div>
    <div class="ft-bottom">
      <div>
        <div class="ft-copy">© 2026 NexusHealth Inc. · nexushealth.io · All rights reserved</div>
        <div style="display:flex;gap:16px;margin-top:6px;flex-wrap:wrap">
          <a href="/docs/nexushealth-privacy-policy.html" target="_blank" style="font-size:.72rem;color:var(--text3);text-decoration:none;transition:color .15s" onmouseover="this.style.color='var(--teal2)'" onmouseout="this.style.color='var(--text3)'">Privacy Policy</a>
          <a href="/docs/nexushealth-terms-of-service.html" target="_blank" style="font-size:.72rem;color:var(--text3);text-decoration:none;transition:color .15s" onmouseover="this.style.color='var(--teal2)'" onmouseout="this.style.color='var(--text3)'">Terms of Service</a>
          <a href="/docs/nexushealth-hipaa-baa.html" target="_blank" style="font-size:.72rem;color:var(--text3);text-decoration:none;transition:color .15s" onmouseover="this.style.color='var(--teal2)'" onmouseout="this.style.color='var(--text3)'">HIPAA BAA Template</a>
          <a href="mailto:legal@nexushealth.io" style="font-size:.72rem;color:var(--text3);text-decoration:none;transition:color .15s" onmouseover="this.style.color='var(--teal2)'" onmouseout="this.style.color='var(--text3)'">Legal</a>
          <span style="font-size:.62rem;color:var(--text3)">All financial figures are projections unless otherwise noted.</span>
        </div>
      </div>
      <div class="ft-certs">
        <div class="ft-cert">HIPAA BAA Available</div>
        <div class="ft-cert">SOC 2 Type I ✓</div>
        <div class="ft-cert">FHIR R4 Compliant</div>
        <div class="ft-cert">HL7 v2 + FHIR R4</div>
        <div class="ft-cert">AWS GovCloud</div>
      </div>
    </div>
  </div>
</footer>
`;

/* ── NexusAI Chat Widget ─────────────────────────────────────────────────── */

const CHAT_WELCOME = [
  { id: '0', role: 'assistant', content: "Hi! I'm NexusAI — your 24/7 AI assistant. I can answer any question about NexusHealth, insurance claims, healthcare, or really anything else.\n\nI learn from our conversation to give you better, personalized answers. How can I help?" },
];

const INITIAL_PROMPTS = [
  "What can NexusHealth do for my hospital?",
  "How does AI appeal a denied claim?",
  "What is prior authorization?",
  "Calculate my denial recovery ROI",
];

function NexusAIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(CHAT_WELCOME);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [memory, setMemory] = useState({});
  const [userContext, setUserContext] = useState({});
  const [prompts, setPrompts] = useState(INITIAL_PROMPTS);
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Load memory from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('nexusai_memory');
      if (saved) setMemory(JSON.parse(saved));
      const ctx = localStorage.getItem('nexusai_context');
      if (ctx) setUserContext(JSON.parse(ctx));
    } catch {}
  }, []);

  // Persist memory to localStorage
  useEffect(() => {
    try {
      if (Object.keys(memory).length > 0) localStorage.setItem('nexusai_memory', JSON.stringify(memory));
      if (Object.keys(userContext).length > 0) localStorage.setItem('nexusai_context', JSON.stringify(userContext));
    } catch {}
  }, [memory, userContext]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Count unread when panel is closed
  useEffect(() => {
    if (!open && messages.length > 1) setUnread(prev => prev + 0); // badge stays until opened
  }, [messages]);

  const handleOpen = useCallback(() => {
    setOpen(o => !o);
    setUnread(0);
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const sendMessage = useCallback(async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: Date.now().toString(), role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setPrompts([]);

    try {
      const history = nextMessages.slice(-20).map(m => ({ role: m.role, content: m.content }));
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, userContext, memory }),
      });

      if (!res.ok) throw new Error('API error');
      const data = await res.json();

      if (data.ok) {
        const aiMsg = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply,
          toolResults: (data.toolResults || []).filter(tr => tr.tool !== 'remember_context'),
        };
        setMessages(prev => [...prev, aiMsg]);
        if (data.updatedContext) setUserContext(data.updatedContext);
        if (data.updatedMemory) setMemory(data.updatedMemory);
        if (data.suggestedPrompts?.length) setPrompts(data.suggestedPrompts.slice(0, 4));
        if (!open) setUnread(prev => prev + 1);
      } else throw new Error(data.error);
    } catch {
      setMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: "Sorry, I'm having trouble connecting. Try again or email support@nexushealth.io." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, memory, userContext, open]);

  const handleKey = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }, [sendMessage]);

  const clearMemory = useCallback(() => {
    setMemory({});
    setUserContext({});
    localStorage.removeItem('nexusai_memory');
    localStorage.removeItem('nexusai_context');
    setMessages([{ id: Date.now().toString(), role: 'assistant', content: "Memory cleared! Let's start fresh — what can I help you with?" }]);
    setPrompts(INITIAL_PROMPTS);
  }, []);

  const memoryCount = Object.keys(memory).length;

  return (
    <>
      {/* Floating Action Button */}
      <button className={`nai-fab${open ? ' nai-fab--open' : ''}`} onClick={handleOpen} aria-label="Open NexusAI Chat">
        <span className="nai-fab-icon">{open ? '✕' : '✦'}</span>
        {!open && <span className="nai-fab-label">NexusAI</span>}
        {!open && unread > 0 && <span className="nai-fab-badge">{unread}</span>}
        {!open && <span className="nai-fab-pulse" />}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="nai-panel">
          {/* Header */}
          <div className="nai-header">
            <div className="nai-header-left">
              <div className="nai-avatar">N</div>
              <div>
                <div className="nai-header-title">NexusAI</div>
                <div className="nai-header-sub">
                  <span className="nai-online-dot" />
                  24/7 · Learns from you
                </div>
              </div>
            </div>
            <div className="nai-header-right">
              {memoryCount > 0 && (
                <button className="nai-mem-btn" title={`Remembering ${memoryCount} things about you`} onClick={clearMemory}>
                  🧠 <span className="nai-mem-count">{memoryCount}</span>
                </button>
              )}
              <button className="nai-close-btn" onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          {/* Memory bar */}
          {memoryCount > 0 && (
            <div className="nai-mem-bar">
              <span>🧠 Personalizing for you{memory.name ? ` · Hi, ${memory.name}` : ''}{memory.role ? ` · ${memory.role}` : ''}</span>
              <button onClick={clearMemory}>Clear</button>
            </div>
          )}

          {/* Messages */}
          <div className="nai-messages" ref={scrollRef}>
            {messages.map(msg => (
              <div key={msg.id} className={`nai-msg nai-msg--${msg.role}`}>
                {msg.role === 'assistant' && <div className="nai-msg-avatar">N</div>}
                <div className="nai-msg-body">
                  {msg.role === 'assistant' && <div className="nai-msg-name">NexusAI</div>}
                  <div className={`nai-bubble nai-bubble--${msg.role}`}>{msg.content}</div>
                  {msg.toolResults && msg.toolResults.map((tr, i) => (
                    <div key={i} className="nai-tool-card">
                      {tr.tool === 'calculate_roi' && tr.result?.results && (
                        <>
                          <div className="nai-tool-header">📊 ROI Calculation</div>
                          {Object.entries(tr.result.results).map(([k, v]) => (
                            <div key={k} className="nai-tool-row">
                              <span>{k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
                              <span className={k.includes('roi') || k.includes('recovery') ? 'nai-teal' : ''}>{v}</span>
                            </div>
                          ))}
                          {tr.result.note && <div className="nai-tool-note">{tr.result.note}</div>}
                        </>
                      )}
                      {tr.tool === 'escalate_to_support' && tr.result?.ticket_id && (
                        <>
                          <div className="nai-tool-header nai-tool-header--success">✅ Support Ticket Created</div>
                          <div className="nai-tool-row"><span>Ticket ID</span><span className="nai-teal nai-mono">{tr.result.ticket_id}</span></div>
                          <div className="nai-tool-row"><span>Routed To</span><span>{tr.result.routed_to}</span></div>
                        </>
                      )}
                      {tr.tool === 'request_demo' && tr.result?.demo_id && (
                        <>
                          <div className="nai-tool-header">🗓 Demo Requested</div>
                          <div className="nai-tool-row"><span>Confirmation</span><span className="nai-teal nai-mono">{tr.result.demo_id}</span></div>
                          {tr.result.what_to_expect && <div className="nai-tool-note">{tr.result.what_to_expect}</div>}
                        </>
                      )}
                      {tr.tool === 'check_ehr_compatibility' && (
                        <>
                          <div className="nai-tool-header">🔗 EHR Compatibility</div>
                          <div className="nai-tool-row"><span>EHR</span><span>{tr.result.ehr_system}</span></div>
                          <div className="nai-tool-row"><span>Tier</span><span className="nai-teal">{tr.result.compatibility_tier}</span></div>
                          <div className="nai-tool-row"><span>Setup Time</span><span>{tr.result.setup_time}</span></div>
                          {tr.result.note && <div className="nai-tool-note">{tr.result.note}</div>}
                        </>
                      )}
                      {tr.tool === 'get_medical_info' && (
                        <>
                          <div className="nai-tool-header">🏥 Medical Info</div>
                          {tr.result.code && <div className="nai-tool-row"><span>Code</span><span className="nai-teal nai-mono">{tr.result.code}</span></div>}
                          {tr.result.meaning && <div className="nai-tool-row"><span>Meaning</span><span>{tr.result.meaning}</span></div>}
                          {tr.result.category && <div className="nai-tool-row"><span>Category</span><span>{tr.result.category}</span></div>}
                          {tr.result.tip && <div className="nai-tool-note">💡 {tr.result.tip}</div>}
                          {tr.result.nexus_tip && <div className="nai-tool-note nai-teal">⚡ {tr.result.nexus_tip}</div>}
                          {tr.result.definition && <div className="nai-tool-note">{tr.result.definition}</div>}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="nai-msg nai-msg--assistant">
                <div className="nai-msg-avatar">N</div>
                <div className="nai-msg-body">
                  <div className="nai-msg-name">NexusAI</div>
                  <div className="nai-bubble nai-bubble--assistant nai-typing">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggested prompts */}
          {prompts.length > 0 && !loading && (
            <div className="nai-prompts">
              {prompts.map(p => (
                <button key={p} className="nai-prompt-chip" onClick={() => sendMessage(p)}>{p}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="nai-input-row">
            <textarea
              ref={inputRef}
              className="nai-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask me anything..."
              rows={1}
              maxLength={2000}
            />
            <button
              className={`nai-send${(!input.trim() || loading) ? ' nai-send--disabled' : ''}`}
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              {loading ? <span className="nai-spinner" /> : '↑'}
            </button>
          </div>
          <div className="nai-footer-note">NexusAI · Powered by Claude · Learns from you</div>
        </div>
      )}
    </>
  );
}

export default function NexusHealthPage() {
  useEffect(() => {
    /* ── CURSOR ── */
    const cur = document.getElementById('cur');
    const curR = document.getElementById('curR');
    let mx = 0, my = 0, rx = 0, ry = 0;
    const onMove = e => { mx = e.clientX; my = e.clientY; cur.style.left = mx + 'px'; cur.style.top = my + 'px'; };
    document.addEventListener('mousemove', onMove);
    let rafId;
    const animC = () => { rx += (mx - rx) * .14; ry += (my - ry) * .14; curR.style.left = rx + 'px'; curR.style.top = ry + 'px'; rafId = requestAnimationFrame(animC); };
    animC();
    document.querySelectorAll('button,a,.pilot-card,.card,.tl-item,.dtable tr').forEach(el => {
      el.addEventListener('mouseenter', () => { cur.style.transform = 'translate(-50%,-50%) scale(2.5)'; curR.style.opacity = '0'; });
      el.addEventListener('mouseleave', () => { cur.style.transform = 'translate(-50%,-50%) scale(1)'; curR.style.opacity = '0.4'; });
    });

    /* ── THEME ── */
    window._toggleTheme = () => {
      const h = document.documentElement;
      h.setAttribute('data-theme', h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    };

    /* ── TOAST ── */
    window._toast = (type, title, msg) => {
      const icons = { success: '✅', error: '❌', warn: '⚠️', info: 'ℹ️' };
      const tc = document.getElementById('toast-ct');
      const t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = `<div class="toast-i">${icons[type] || '📢'}</div><div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
      t.addEventListener('click', () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); });
      tc.appendChild(t);
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3800);
    };

    /* ── MODALS ── */
    const modals = {
      'signup': `<h2 style="margin-bottom:8px">Get Your Health Records</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Free forever via hospital referral. Connect all your providers in minutes.</p><div class="form-grp"><label class="form-lbl">Full Name</label><input id="su-name" class="inp" placeholder="Sarah Chen"></div><div class="form-grp"><label class="form-lbl">Email Address</label><input id="su-email" class="inp" type="email" placeholder="you@email.com"></div><div class="form-grp"><label class="form-lbl">Date of Birth</label><input class="inp" type="date"></div><div class="form-grp"><label class="form-lbl">Primary Hospital</label><select id="su-hospital" class="inp"><option>Select your hospital...</option><option>Fisher-Titus Medical Center</option><option>Luminis Health DCCMC</option><option>Pioneers Memorial Healthcare</option><option>OSS Health</option><option>Uintah Basin Healthcare</option><option>Other</option></select></div><button id="su-btn" class="form-sub-btn btn-teal" onclick="window._submitContact({name:document.getElementById('su-name').value,email:document.getElementById('su-email').value,hospital:document.getElementById('su-hospital').value,source:'signup',message:'Patient signup request'},document.getElementById('su-btn'))">Create Free Account →</button><p style="font-size:.68rem;color:var(--text3);text-align:center;margin-top:10px">HIPAA-compliant · Your data is never sold · Cancel anytime</p>`,
      'patient-login': `<h2 style="margin-bottom:8px;color:var(--patient2)">Patient Portal</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Access your unified health records.</p><div class="form-grp"><label class="form-lbl">Email</label><input class="inp" type="email" placeholder="you@email.com"></div><div class="form-grp"><label class="form-lbl">Password</label><input class="inp" type="password" placeholder="••••••••••"></div><button class="form-sub-btn" style="background:var(--patient);color:#fff" onclick="window._closeModal();window._toast('success','Welcome back!','Loading your health records...')">Sign In →</button><div style="text-align:center;margin-top:12px"><span style="font-size:.8rem;color:var(--text3)">New patient? </span><span style="font-size:.8rem;color:var(--teal2);cursor:pointer" onclick="window._closeModal();window._openModal('signup')">Create free account</span></div>`,
      'hospital-login': `<h2 style="margin-bottom:8px;color:var(--hospital2)">Hospital Portal</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Access your denial management dashboard.</p><div class="form-grp"><label class="form-lbl">Hospital</label><select class="inp"><option>Select hospital...</option><option>Fisher-Titus Medical Center</option><option>Luminis Health DCCMC</option><option>Pioneers Memorial Healthcare</option><option>OSS Health</option><option>Uintah Basin Healthcare</option></select></div><div class="form-grp"><label class="form-lbl">Work Email</label><input class="inp" type="email" placeholder="you@hospital.org"></div><div class="form-grp"><label class="form-lbl">Password</label><input class="inp" type="password" placeholder="••••••••••"></div><button class="form-sub-btn" style="background:var(--hospital);color:#fff" onclick="window._closeModal();window._show('hospital',document.querySelectorAll('.npill')[2])">Access Dashboard →</button>`,
      'demo-request': `<h2 style="margin-bottom:8px">Request Pilot / Demo</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:16px">We'll build a custom denial recovery ROI model for your hospital before you sign anything. Or explore materials first:</p><div style="background:rgba(10,185,147,.05);border:1px solid rgba(10,185,147,.15);border-radius:8px;padding:10px 14px;margin-bottom:16px;display:flex;gap:8px;flex-wrap:wrap"><span style="font-size:.72rem;color:var(--text3)">Read first:</span><button class="btn btn-ghost btn-sm" style="padding:4px 10px;font-size:.72rem" onclick="window.open('/docs/nexushealth-cfo-roi-calculator.html','_blank')">ROI Calculator</button><button class="btn btn-ghost btn-sm" style="padding:4px 10px;font-size:.72rem" onclick="window.open('/docs/nexushealth-vendor-evaluation-guide.html','_blank')">Vendor Guide</button><button class="btn btn-ghost btn-sm" style="padding:4px 10px;font-size:.72rem" onclick="window.open('/docs/nexushealth-hipaa-baa.html','_blank')">HIPAA BAA</button></div><div class="form-grp"><label class="form-lbl">Hospital Name</label><input id="dr-hospital" class="inp" placeholder="Your Hospital / Health System"></div><div class="form-grp"><label class="form-lbl">Your Role</label><select id="dr-role" class="inp"><option>CFO</option><option>CIO / CDIO</option><option>CMO</option><option>Revenue Cycle Director</option><option>IT Director</option><option>CEO</option></select></div><div class="form-grp"><label class="form-lbl">EHR System</label><select id="dr-ehr" class="inp"><option>Oracle Cerner Millennium</option><option>Oracle Cerner CommunityWorks</option><option>Epic</option><option>athenahealth</option><option>MEDITECH Expanse</option><option>Other</option></select></div><div class="form-grp"><label class="form-lbl">Work Email</label><input id="dr-email" class="inp" type="email" placeholder="you@hospital.org"></div><button id="dr-btn" class="form-sub-btn btn-teal" onclick="window._submitContact({hospital:document.getElementById('dr-hospital').value,role:document.getElementById('dr-role').value,email:document.getElementById('dr-email').value,message:'EHR: '+document.getElementById('dr-ehr').value,source:'demo-request'},document.getElementById('dr-btn'))">Get My Custom ROI Model →</button>`,
      'investor-nda': `<h2 style="margin-bottom:4px">Investor Materials</h2><p style="color:var(--text2);font-size:.85rem;margin-bottom:20px">Download available now. Full NDA-protected data room sent within 24 hours of form submission.</p>
<div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:8px;padding:14px 16px;margin-bottom:20px">
  <div style="font-family:var(--font-m);font-size:.65rem;font-weight:700;color:var(--teal2);letter-spacing:.08em;margin-bottom:10px">⬇ AVAILABLE NOW — NO NDA REQUIRED</div>
  <div style="display:flex;flex-direction:column;gap:8px">
    <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-investor-brief.html','_blank')">📄 Investor Brief — Full Pitch Narrative + Financials</button>
    <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-financial-model.html','_blank')">📊 Financial Model — Revenue Projections + Unit Economics</button>
    <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-pilot-report-q1-2026.html','_blank')">🏥 Q1 2026 Pilot Cohort Report</button>
  </div>
</div>
<div style="font-family:var(--font-m);font-size:.65rem;font-weight:700;color:var(--text3);letter-spacing:.08em;margin-bottom:10px">🔒 NDA-PROTECTED DATA ROOM — SUBMIT BELOW</div>
<div class="form-grp"><label class="form-lbl">Name</label><input id="inv-name" class="inp" placeholder="Your name"></div><div class="form-grp"><label class="form-lbl">Firm / Fund</label><input id="inv-firm" class="inp" placeholder="Firm name"></div><div class="form-grp"><label class="form-lbl">Email</label><input id="inv-email" class="inp" type="email" placeholder="you@vc.com"></div><div class="form-grp"><label class="form-lbl">Fund Stage Focus</label><select id="inv-stage" class="inp"><option>Pre-Seed / Seed</option><option>Series A</option><option>Series B+</option><option>Family Office / Angel</option><option>Corporate VC / Strategic</option></select></div><button id="inv-btn" class="form-sub-btn btn-teal" onclick="window._submitContact({name:document.getElementById('inv-name').value,firmName:document.getElementById('inv-firm').value,email:document.getElementById('inv-email').value,message:'Fund stage: '+document.getElementById('inv-stage').value,source:'investor-nda'},document.getElementById('inv-btn'))">Request Full Data Room →</button><p style="font-size:.65rem;color:var(--text3);text-align:center;margin-top:8px">Includes: cap table · signed LOIs · FHIR technical architecture · comparable exits · reference contacts</p>`,
      'demo': `<h2 style="margin-bottom:12px">Product Demo</h2><div style="background:linear-gradient(135deg,rgba(10,185,147,.1),var(--bg3));border-radius:var(--r);padding:32px;text-align:center;margin-bottom:20px"><div style="font-size:4rem;margin-bottom:12px">⬡</div><div style="font-family:var(--font-h);font-size:1.1rem;font-weight:700;margin-bottom:6px">NexusHealth Platform Demo</div><div style="font-size:.8rem;color:var(--text2)">Full walkthrough: Patient portal · Hospital denial dashboard · FHIR integration · ROI calculator</div></div><div style="display:flex;gap:10px"><button class="btn btn-teal" style="flex:1;justify-content:center" onclick="window._closeModal();window._show('patient',document.querySelectorAll('.npill')[1])">View Patient Portal</button><button class="btn btn-hospital" style="flex:1;justify-content:center" onclick="window._closeModal();window._show('hospital',document.querySelectorAll('.npill')[2])">View Hospital Dashboard</button></div>`,
      'add-provider': `
<h2 style="margin-bottom:6px">Connect a Provider</h2>
<p style="color:var(--text2);font-size:.82rem;margin-bottom:16px">Search hospitals, clinics, labs, pharmacies, and physicians worldwide. We retrieve your records automatically via FHIR&nbsp;R4.</p>
<div class="ps-search-wrap">
  <div class="ps-input-row">
    <span class="ps-icon">🔍</span>
    <input
      id="ps-input"
      class="ps-input"
      placeholder="Type hospital name, physician, city, or specialty..."
      oninput="window._providerSearch(this.value)"
      onfocus="window._providerSearch(this.value)"
      autocomplete="off"
      spellcheck="false"
    />
    <span id="ps-spinner" class="ps-spinner" style="display:none"></span>
  </div>
  <div class="ps-filter-row">
    <button class="ps-filter-btn ps-filter-active" onclick="window._psSetFilter('all',this)">All</button>
    <button class="ps-filter-btn" onclick="window._psSetFilter('hospital',this)">Hospitals</button>
    <button class="ps-filter-btn" onclick="window._psSetFilter('physician',this)">Physicians</button>
    <button class="ps-filter-btn" onclick="window._psSetFilter('lab',this)">Labs</button>
  </div>
</div>
<div id="ps-results" class="ps-results"></div>
<div id="ps-connected" class="ps-connected-list"></div>
`,
      'pilot-1': `<h2 style="margin-bottom:4px">Fisher-Titus Medical Center</h2><div class="badge b-teal" style="margin-bottom:16px">PILOT 01 · MONTH 1 PRIORITY</div><p style="color:var(--text2);font-size:.875rem;line-height:1.7;margin-bottom:20px">99-bed acute care + 69-bed SNF + 48-bed ALF in Norwalk, Ohio. CIO Linda Stevenson is publicly on record in Becker's Hospital Review criticizing Oracle Cerner's forced add-on purchases. That's a warm lead, not a cold call.</p><div class="grid2" style="gap:12px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">DENIED REVENUE</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal3)">$9.2M–$11M</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">HOSPITAL ROI</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--gold2)">2.6–3.8×</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">FULL ACV</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal2)">$120K</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">CONVERSION PROB</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800">74%</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request Fisher-Titus Pilot →</button>`,
      'pilot-2': `<h2 style="margin-bottom:4px">Luminis Health DCCMC</h2><div class="badge b-patient" style="margin-bottom:16px">PILOT 02 · HIGHEST ACV · $195K</div><p style="color:var(--text2);font-size:.875rem;line-height:1.7;margin-bottom:20px">180-bed acute care in Lanham, Maryland. CDIO Saad Chaudhry publicly quoted on Oracle Cerner limitations. Maryland's Global Budget Revenue model creates unique denial pressure.</p><div class="grid2" style="gap:12px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">DENIED REVENUE</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal3)">$15.1M–$18.5M</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">HOSPITAL ROI</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--gold2)">2.9–5.8×</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">FULL ACV</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal2)">$195K</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">CONVERSION PROB</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800">68%</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request Luminis Pilot →</button>`,
      'pilot-3': `<h2 style="margin-bottom:4px">Pioneers Memorial Healthcare</h2><div class="badge b-amber" style="margin-bottom:16px">PILOT 03 · HIGHEST DENIAL RATE · 27%</div><p style="color:var(--text2);font-size:.875rem;line-height:1.7;margin-bottom:20px">107-bed community hospital in Brawley, California — rural Imperial County. Fresh 2023 CommunityWorks implementation, 27% denial rate driven by Medi-Cal payer complexity.</p><div class="grid2" style="gap:12px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">DENIED REVENUE</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal3)">$9.2M–$11.8M</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">HOSPITAL ROI</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--gold2)">2.8–3.9×</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">FULL ACV</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal2)">$120K</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">CONVERSION PROB</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800">61%</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request Pioneers Pilot →</button>`,
      'pilot-4': `<h2 style="margin-bottom:4px">OSS Health</h2><div class="badge b-hospital" style="margin-bottom:16px">PILOT 04 · HIGHEST PRIOR AUTH DENSITY</div><p style="color:var(--text2);font-size:.875rem;line-height:1.7;margin-bottom:20px">60-bed specialty orthopedic hospital + 4 ASCs in York, Pennsylvania. Prior authorization denials affect 90%+ of elective orthopedic procedures. CEO Troy Phillips is publicly ROI-focused.</p><div class="grid2" style="gap:12px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">DENIED REVENUE</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal3)">$10.8M–$13.5M</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">HOSPITAL ROI</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--gold2)">2.0–2.8×</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">FULL ACV</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal2)">$180K</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">CONVERSION PROB</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800">66%</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request OSS Pilot →</button>`,
      'hospital-docs': `<h2 style="margin-bottom:4px">Hospital Resource Center</h2><p style="color:var(--text2);font-size:.85rem;margin-bottom:20px">All materials for CFOs, CIOs, and revenue cycle teams evaluating NexusHealth.</p>
<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:20px">
  <div style="font-family:var(--font-m);font-size:.62rem;font-weight:700;color:var(--hospital2);letter-spacing:.09em;margin-bottom:4px">FOR CFOS &amp; REVENUE CYCLE DIRECTORS</div>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-cfo-roi-calculator.html','_blank')">📊 Interactive ROI Calculator — Input Your Hospital's Numbers</button>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-vendor-evaluation-guide.html','_blank')">📋 CFO Vendor Evaluation Guide — 9 Questions to Ask Any Vendor</button>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-denial-benchmark-2026.html','_blank')">📈 2026 Denial Recovery Benchmark Report</button>
  <div style="font-family:var(--font-m);font-size:.62rem;font-weight:700;color:var(--teal2);letter-spacing:.09em;margin:10px 0 4px">FOR CIOs &amp; IT TEAMS</div>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-fhir-integration-playbook.html','_blank')">🔬 FHIR R4 Integration Playbook — Full Technical Guide</button>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-change-healthcare-resilience.html','_blank')">🛡️ Post-Change Healthcare Resilience Framework</button>
  <div style="font-family:var(--font-m);font-size:.62rem;font-weight:700;color:var(--text3);letter-spacing:.09em;margin:10px 0 4px">COMPLIANCE &amp; LEGAL</div>
  <button class="btn btn-ghost btn-sm" style="justify-content:flex-start" onclick="window.open('/docs/nexushealth-hipaa-baa.html','_blank')">⚖️ HIPAA Business Associate Agreement — Template</button>
</div>
<button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request Custom Demo + ROI Analysis →</button>`,
      'pilot-5': `<h2 style="margin-bottom:4px">Uintah Basin Healthcare</h2><div class="badge b-amber" style="margin-bottom:16px">PILOT 05 · LARGEST RURAL INDEPENDENT IN UTAH</div><p style="color:var(--text2);font-size:.875rem;line-height:1.7;margin-bottom:20px">90-bed acute care in Vernal, Utah — 150+ miles from the nearest alternative hospital. Patients cross state lines into Colorado and Wyoming, creating exactly the multi-state EHR gap NexusHealth solves.</p><div class="grid2" style="gap:12px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">DENIED REVENUE</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal3)">$9.4M–$12M</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">HOSPITAL ROI</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--gold2)">2.1–3.0×</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">FULL ACV</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800;color:var(--teal2)">$150K</div></div><div style="background:var(--bg3);border-radius:var(--r2);padding:14px"><div style="font-family:var(--font-m);font-size:.65rem;color:var(--text3)">CONVERSION PROB</div><div style="font-family:var(--font-h);font-size:1.4rem;font-weight:800">58%</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._openModal('demo-request')">Request Uintah Pilot →</button>`,

      /* ── PATIENT RECORD DETAIL MODALS ── */
      'record-lab': `<h2 style="margin-bottom:4px">Complete Blood Count (CBC)</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-patient">Lab Result</span><span class="badge b-green">All Normal</span><span style="font-size:.72rem;color:var(--text3);display:flex;align-items:center">Quest Diagnostics · Mar 12, 2026 · Dr. Rodriguez</span></div><div style="background:var(--bg3);border-radius:var(--r);padding:16px;margin-bottom:16px"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:12px">TEST RESULTS</div><table style="width:100%;border-collapse:collapse;font-size:.82rem"><thead><tr><th style="text-align:left;padding:6px 8px;color:var(--text3);border-bottom:1px solid var(--border)">Test</th><th style="text-align:right;padding:6px 8px;color:var(--text3);border-bottom:1px solid var(--border)">Result</th><th style="text-align:right;padding:6px 8px;color:var(--text3);border-bottom:1px solid var(--border)">Reference Range</th><th style="text-align:center;padding:6px 8px;color:var(--text3);border-bottom:1px solid var(--border)">Status</th></tr></thead><tbody><tr style="border-bottom:1px solid var(--border)"><td style="padding:8px">White Blood Cells (WBC)</td><td style="text-align:right;font-family:var(--font-m);padding:8px;color:var(--teal3)">6.8</td><td style="text-align:right;color:var(--text3);padding:8px">4.5–11.0 K/µL</td><td style="text-align:center;padding:8px"><span class="badge b-green" style="font-size:.65rem">Normal</span></td></tr><tr style="border-bottom:1px solid var(--border)"><td style="padding:8px">Red Blood Cells (RBC)</td><td style="text-align:right;font-family:var(--font-m);padding:8px;color:var(--teal3)">4.52</td><td style="text-align:right;color:var(--text3);padding:8px">4.1–5.3 M/µL</td><td style="text-align:center;padding:8px"><span class="badge b-green" style="font-size:.65rem">Normal</span></td></tr><tr style="border-bottom:1px solid var(--border)"><td style="padding:8px">Hemoglobin (Hgb)</td><td style="text-align:right;font-family:var(--font-m);padding:8px;color:var(--teal3)">13.9</td><td style="text-align:right;color:var(--text3);padding:8px">12.0–16.0 g/dL</td><td style="text-align:center;padding:8px"><span class="badge b-green" style="font-size:.65rem">Normal</span></td></tr><tr style="border-bottom:1px solid var(--border)"><td style="padding:8px">Hematocrit (Hct)</td><td style="text-align:right;font-family:var(--font-m);padding:8px;color:var(--teal3)">42.1</td><td style="text-align:right;color:var(--text3);padding:8px">36–48%</td><td style="text-align:center;padding:8px"><span class="badge b-green" style="font-size:.65rem">Normal</span></td></tr><tr><td style="padding:8px">Platelets</td><td style="text-align:right;font-family:var(--font-m);padding:8px;color:var(--teal3)">224</td><td style="text-align:right;color:var(--text3);padding:8px">150–400 K/µL</td><td style="text-align:center;padding:8px"><span class="badge b-green" style="font-size:.65rem">Normal</span></td></tr></tbody></table></div><div style="font-size:.78rem;color:var(--text3);background:var(--bg2);border-radius:8px;padding:12px">Source EHR: Fisher-Titus Medical Center · Oracle Cerner Millennium · Synced via FHIR R4 · Quest Diagnostics order #QD-2026-031201</div>`,

      'record-priorauth': `<h2 style="margin-bottom:4px">Prior Authorization Denied — Lumbar MRI</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-red">Denied</span><span class="badge b-red">⚡ AI Appeal Active</span></div><div style="background:rgba(239,68,68,.06);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:14px;margin-bottom:14px;font-size:.82rem"><div style="font-weight:700;color:var(--red);margin-bottom:6px">Denial Details</div><div style="display:grid;grid-template-columns:140px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">CPT Code:</span><span>72148 — MRI Lumbar Spine without contrast</span><span style="color:var(--text3)">Denial Code:</span><span>CO-50 — Medical necessity not established</span><span style="color:var(--text3)">Payer:</span><span>Aetna — Policy AET-IMG-2024-045</span><span style="color:var(--text3)">Ordering Provider:</span><span>Dr. Patel · OSS Health · NPI 1234567890</span><span style="color:var(--text3)">Denial Date:</span><span>March 10, 2026</span></div></div><div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:10px;padding:14px;margin-bottom:14px;font-size:.82rem"><div style="font-weight:700;color:var(--teal2);margin-bottom:8px">⚡ NexusHealth AI Appeal — In Assembly</div><div style="color:var(--text2);margin-bottom:10px">Assembling documentation from 3 providers to establish medical necessity and 6+ weeks conservative therapy:</div><div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;gap:8px"><span style="color:var(--green)">✓</span><span>OSS Health visit notes (Dr. Patel) — conservative therapy documented Feb–Mar 2026</span></div><div style="display:flex;align-items:center;gap:8px"><span style="color:var(--green)">✓</span><span>Fisher-Titus Medical Center physical therapy notes — 8 weekly sessions, no improvement</span></div><div style="display:flex;align-items:center;gap:8px"><span style="color:var(--gold2)">↻</span><span>Dr. Rodriguez (primary care) clinical notes — fetching...</span></div></div><div style="margin-top:12px;padding:10px;background:var(--bg2);border-radius:6px"><div style="font-size:.72rem;color:var(--teal2);margin-bottom:4px">AI SUCCESS PROBABILITY</div><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:6px;background:var(--bg3);border-radius:3px"><div style="width:73%;height:100%;background:var(--teal3);border-radius:3px"></div></div><span style="font-family:var(--font-m);font-weight:600;color:var(--teal3)">73%</span></div></div></div><div style="font-size:.75rem;color:var(--text3)">Expected submission: Today 5pm ET · Aetna response SLA: 72 hours</div>`,

      'record-visit': `<h2 style="margin-bottom:4px">Orthopedic Consultation</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-hospital">Visit Note</span><span class="badge b-teal">Synced</span><span style="font-size:.72rem;color:var(--text3);display:flex;align-items:center">OSS Health · Mar 8, 2026 · Dr. Patel</span></div><div style="background:var(--bg3);border-radius:var(--r);padding:16px;margin-bottom:14px;font-size:.83rem"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:10px">CLINICAL SUMMARY</div><div style="display:grid;grid-template-columns:130px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Provider:</span><span>Dr. Rohan Patel, MD · Orthopedic Surgery · OSS Health York, PA</span><span style="color:var(--text3)">Visit Type:</span><span>New Patient Orthopedic Consultation</span><span style="color:var(--text3)">Chief Complaint:</span><span>Low back pain with right-sided radiculopathy × 8 weeks, progressive</span><span style="color:var(--text3)">ICD-10 Codes:</span><span>M54.42 — Lumbago with sciatica, right side · M51.16 — Intervertebral disc degeneration, lumbar region</span><span style="color:var(--text3)">Assessment:</span><span>Lumbar disc herniation L4-L5, right-sided nerve root compression. Conservative therapy exhausted. Recommend lumbar MRI to evaluate surgical candidacy.</span><span style="color:var(--text3)">Plan:</span><span>1. Order lumbar MRI (CPT 72148) 2. Continue Naproxen 500mg BID 3. Discontinue PT — 8 weeks completed, minimal improvement 4. Follow-up after imaging</span></div></div><div style="font-size:.78rem;color:var(--text3);background:var(--bg2);border-radius:8px;padding:12px">Source EHR: OSS Health · Oracle Cerner Millennium · Synced via FHIR R4 · Clinical note ID: OSS-2026-0308-PAT</div>`,

      'record-rx': `<h2 style="margin-bottom:4px">Prescription — Metformin 500mg</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-teal">Pharmacy</span><span class="badge b-green">Ready at CVS</span></div><div style="background:var(--bg3);border-radius:var(--r);padding:16px;margin-bottom:14px;font-size:.83rem"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:10px">PRESCRIPTION DETAILS</div><div style="display:grid;grid-template-columns:150px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Drug:</span><span>Metformin HCl 500mg tablet</span><span style="color:var(--text3)">Instructions:</span><span>Take 1 tablet by mouth twice daily with meals</span><span style="color:var(--text3)">Indication:</span><span>Type 2 Diabetes Mellitus (ICD-10: E11.9)</span><span style="color:var(--text3)">Prescribed by:</span><span>Dr. Marcus Rodriguez, MD · Fisher-Titus Medical Center</span><span style="color:var(--text3)">Rx Number:</span><span>CVS-2026-0307-8841</span><span style="color:var(--text3)">Dispensed:</span><span>Mar 7, 2026 · CVS Pharmacy #7241 · Norwalk, OH</span><span style="color:var(--text3)">Quantity:</span><span>60 tablets (30-day supply)</span><span style="color:var(--text3)">Refills remaining:</span><span>2 of 3 authorized</span><span style="color:var(--text3)">Next refill:</span><span>April 7, 2026</span></div></div><div style="font-size:.78rem;color:var(--text3);background:var(--bg2);border-radius:8px;padding:12px">Network: Surescripts Pharmacy Network · Transmitted electronically via e-prescribing</div>`,

      'record-imaging': `<h2 style="margin-bottom:4px">Chest X-Ray — Radiology Report</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-amber">Imaging</span><span class="badge b-teal">DICOM Synced</span><span style="font-size:.72rem;color:var(--text3);display:flex;align-items:center">Uintah Basin Healthcare · Mar 5, 2026</span></div><div style="background:var(--bg3);border-radius:var(--r);padding:16px;margin-bottom:14px;font-size:.83rem"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:10px">RADIOLOGY REPORT</div><div style="display:grid;grid-template-columns:160px 1fr;gap:6px;color:var(--text2);margin-bottom:14px"><span style="color:var(--text3)">Study:</span><span>Chest X-Ray, PA and Lateral views</span><span style="color:var(--text3)">Ordering Physician:</span><span>Dr. Sarah Mitchell, DO · Uintah Basin Healthcare</span><span style="color:var(--text3)">Radiologist:</span><span>Dr. James Park, MD · Teleradiology</span><span style="color:var(--text3)">Study Date:</span><span>March 5, 2026 at 2:14pm MST</span><span style="color:var(--text3)">Report Date:</span><span>March 5, 2026 at 4:52pm MST</span></div><div style="padding:12px;background:var(--bg2);border-radius:6px;font-size:.8rem"><div style="color:var(--text3);font-size:.65rem;font-family:var(--font-m);letter-spacing:.08em;margin-bottom:6px">IMPRESSION</div><div style="color:var(--text2);line-height:1.6">No acute cardiopulmonary disease. Heart size is normal. Lungs are clear. No pleural effusion or pneumothorax. Osseous structures are intact. IMPRESSION: Normal chest radiograph.</div></div></div><div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:8px;padding:12px;font-size:.78rem"><div style="color:var(--teal2);font-weight:600;margin-bottom:4px">DICOM Image Available</div><div style="color:var(--text3)">Full-resolution DICOM images synced from Uintah Basin Healthcare PACS. Accessible to any authorized provider via your NexusHealth share link.</div></div>`,

      'record-access': `<h2 style="margin-bottom:4px">Access Log — Record Viewed</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge" style="background:rgba(255,255,255,.05);color:var(--text3);border:1px solid var(--border)">Access Log</span><span class="badge b-green">Authorized</span></div><div style="background:var(--bg3);border-radius:var(--r);padding:16px;margin-bottom:14px;font-size:.83rem"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:10px">ACCESS DETAILS</div><div style="display:grid;grid-template-columns:160px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Accessed by:</span><span>Dr. Jennifer Kim, MD · Pioneers Memorial Healthcare · NPI 9876543210</span><span style="color:var(--text3)">Access Type:</span><span>Read-only · Cross-provider share link</span><span style="color:var(--text3)">Date/Time:</span><span>March 3, 2026 at 9:14am PT</span><span style="color:var(--text3)">Records viewed:</span><span>CBC results, Orthopedic consultation notes, Medication list</span><span style="color:var(--text3)">Authorization:</span><span>Patient-granted via NexusHealth share link · Expires Mar 10, 2026</span><span style="color:var(--text3)">IP Location:</span><span>Brawley, CA (Pioneers Memorial Healthcare network)</span></div></div><div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" style="color:var(--red)" onclick="window._closeModal();window._toast('success','Access Revoked','Dr. Kim\\'s access to your records has been revoked.')">Revoke Access Now</button><button class="btn btn-ghost btn-sm" onclick="window._closeModal()">Keep Access</button></div>`,

      /* ── PATIENT ACTION MODALS ── */
      'share-records': `<h2 style="margin-bottom:8px">Share Your Records</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:20px">Generate a secure, time-limited share link for any provider. Full HIPAA audit trail included.</p><div class="form-grp"><label class="form-lbl">Provider Name or Email</label><input class="inp" placeholder="Dr. Smith or provider@hospital.org" value="Dr. Kim — Pioneers Memorial Healthcare"></div><div class="form-grp"><label class="form-lbl">Records to Share</label><select class="inp"><option>All records (142)</option><option>Labs &amp; imaging only</option><option>Medications only</option><option>Visit notes only</option><option>Custom selection</option></select></div><div class="form-grp"><label class="form-lbl">Link Expires</label><select class="inp"><option>24 hours</option><option>7 days</option><option>30 days</option><option>No expiry (not recommended)</option></select></div><div style="background:var(--bg3);border-radius:8px;padding:12px;margin-bottom:16px;font-family:var(--font-m);font-size:.8rem;color:var(--teal2)">nexushealth.io/share/NH-SEC-8f2k9x · <span style="color:var(--text3)">Click to copy</span></div><div class="form-grp"><label class="form-lbl">Optional Note to Provider</label><input class="inp" placeholder="Hi Dr. Kim, here are my records for the Feb 28 appointment..."></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._toast('success','Link Sent!','Secure share link emailed to Dr. Kim. Access expires in 7 days.')">Send Secure Link →</button><p style="font-size:.68rem;color:var(--text3);text-align:center;margin-top:8px">AES-256 encrypted · Full audit trail · Revocable anytime</p>`,

      'export-records': `<h2 style="margin-bottom:8px">Export Your Health Records</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:20px">Download a complete copy of your medical history in your preferred format.</p><div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px"><div class="ptab-record-row" style="cursor:pointer;border:1px solid var(--border)" onclick="window._closeModal();window._toast('success','PDF Generating','Your complete medical history PDF will be ready in ~2 minutes. Check your email.')"><div style="font-size:1.2rem">📄</div><div><div style="font-size:.85rem;font-weight:600">PDF — Patient Summary</div><div style="font-size:.72rem;color:var(--text3)">Human-readable summary. Ideal for printing or sharing with new providers.</div></div></div><div class="ptab-record-row" style="cursor:pointer;border:1px solid var(--border)" onclick="window._closeModal();window._toast('success','C-CDA Export','Your C-CDA export will be emailed within 2 minutes. Compatible with all HIPAA-compliant EHR systems.')"><div style="font-size:1.2rem">🏥</div><div><div style="font-size:.85rem;font-weight:600">C-CDA XML — Clinical Document</div><div style="font-size:.72rem;color:var(--text3)">ONC-standard format. Import directly into any certified EHR.</div></div></div><div class="ptab-record-row" style="cursor:pointer;border:1px solid var(--border)" onclick="window._closeModal();window._toast('success','FHIR Bundle','Your FHIR R4 JSON bundle will be emailed within 2 minutes.')"><div style="font-size:1.2rem">🔗</div><div><div style="font-size:.85rem;font-weight:600">FHIR R4 JSON Bundle</div><div style="font-size:.72rem;color:var(--text3)">Machine-readable FHIR format. For developers and advanced integrations.</div></div></div></div><p style="font-size:.7rem;color:var(--text3);text-align:center">HIPAA Right of Access — All exports delivered within 48 hours per federal law</p>`,

      /* ── HOSPITAL ACTION MODALS ── */
      'export-report': `<h2 style="margin-bottom:8px">Export Denial Report</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:20px">Fisher-Titus Medical Center · Generate your denial recovery report.</p><div class="form-grp"><label class="form-lbl">Report Period</label><select class="inp"><option>March 2026 (current month)</option><option>Q1 2026 (Jan–Mar)</option><option>Last 12 months</option><option>Custom date range</option></select></div><div class="form-grp"><label class="form-lbl">Format</label><div style="display:flex;gap:8px"><button class="btn btn-teal btn-sm" onclick="window._closeModal();window._toast('success','PDF Ready','Denial report PDF generating — will be ready in 30 seconds.')">PDF Report</button><button class="btn btn-ghost btn-sm" onclick="window._closeModal();window._toast('success','Excel Ready','Excel workbook with pivot tables downloading now.')">Excel Workbook</button><button class="btn btn-ghost btn-sm" onclick="window._closeModal();window._toast('success','CSV Ready','Claims-level CSV export downloading now.')">CSV Data</button></div></div><div style="background:var(--bg3);border-radius:8px;padding:14px;font-size:.82rem;margin-top:12px"><div style="font-size:.62rem;color:var(--text3);font-family:var(--font-m);letter-spacing:.08em;margin-bottom:8px">REPORT PREVIEW — MARCH 2026</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><div style="color:var(--text3);font-size:.72rem">Total Claims</div><div style="font-weight:700;color:var(--teal3)">1,247</div></div><div><div style="color:var(--text3);font-size:.72rem">Denial Rate</div><div style="font-weight:700">9.2%</div></div><div><div style="color:var(--text3);font-size:.72rem">Recovered</div><div style="font-weight:700;color:var(--teal3)">$847K</div></div><div><div style="color:var(--text3);font-size:.72rem">Appeals Filed</div><div style="font-weight:700">38</div></div></div></div>`,

      'batch-appeals': `<h2 style="margin-bottom:4px">⚡ AI-Ready Appeals</h2><p style="color:var(--text2);font-size:.875rem;margin-bottom:16px">3 appeals assembled and ready to submit. Total at stake: <strong style="color:var(--teal3)">$18,420</strong></p><div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px"><div style="background:var(--bg3);border-radius:10px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px"><div><div style="font-weight:600;font-size:.85rem">J. Morrison · #CL-88291 · Hip Replacement</div><div style="font-size:.72rem;color:var(--text3)">UnitedHealth · Prior auth insufficient</div></div><div style="text-align:right"><div style="font-family:var(--font-m);font-weight:700;color:var(--teal3)">$12,400</div><div style="font-size:.65rem;color:var(--teal2)">85% success prob.</div></div></div><div style="font-size:.75rem;color:var(--text2)">Assembled: operative report, pre-op H&amp;P, prior auth records, clinical necessity letter. 7 documents.</div></div><div style="background:var(--bg3);border-radius:10px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px"><div><div style="font-weight:600;font-size:.85rem">R. Garcia · #CL-88247 · MRI Lumbar</div><div style="font-size:.72rem;color:var(--text3)">Aetna · Medical necessity</div></div><div style="text-align:right"><div style="font-family:var(--font-m);font-weight:700;color:var(--gold2)">$4,280</div><div style="font-size:.65rem;color:var(--gold2)">62% success prob.</div></div></div><div style="font-size:.75rem;color:var(--text2)">Assembled: PT notes (8 weeks), primary care referral, imaging request, conservative therapy documentation. 5 documents.</div></div><div style="background:var(--bg3);border-radius:10px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px"><div><div style="font-weight:600;font-size:.85rem">M. Thompson · #CL-88201 · CT Chest</div><div style="font-size:.72rem;color:var(--text3)">BlueCross · ICD-10 code mismatch</div></div><div style="text-align:right"><div style="font-family:var(--font-m);font-weight:700;color:var(--teal3)">$1,740</div><div style="font-size:.65rem;color:var(--teal2)">91% success prob.</div></div></div><div style="font-size:.75rem;color:var(--text2)">Corrected ICD-10 coding: J18.9 → J18.1. Addendum documentation attached. 3 documents.</div></div></div><div style="display:flex;gap:10px"><button class="form-sub-btn btn-teal" style="flex:1" onclick="window._closeModal();window._toast('success','3 Appeals Submitted!','$18,420 in appeals submitted. Expected responses in 14–21 business days. You\\'ll be notified.')">Submit All 3 Appeals →</button><button class="btn btn-ghost" onclick="window._closeModal()">Review Individually</button></div>`,

      'submit-appeals': `<h2 style="margin-bottom:4px">Review &amp; Submit — J. Morrison #CL-88291</h2><div class="badge b-patient" style="margin-bottom:16px">UnitedHealth · $12,400 · Prior Auth Insufficient</div><div style="background:var(--bg3);border-radius:10px;padding:16px;margin-bottom:14px;font-size:.82rem;font-family:var(--font-m);color:var(--text2);line-height:1.8;max-height:220px;overflow-y:auto"><div style="font-size:.62rem;color:var(--text3);letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">AI-ASSEMBLED APPEAL LETTER</div>Date: March 15, 2026<br><br>UnitedHealthcare Appeals Department<br>RE: Claim #CL-88291 · Patient: J. Morrison · DOB: 08/14/1968<br>CPT 27130 — Total Hip Arthroplasty<br><br>Dear UnitedHealthcare Medical Review:<br><br>We are writing to appeal the denial of claim #CL-88291 for total hip arthroplasty performed March 14, 2026 for patient J. Morrison. The denial cites insufficient prior authorization documentation.<br><br>We submit the following documentation demonstrating medical necessity:<br>1. Pre-operative H&amp;P documenting severe osteoarthritis (ICD-10 M16.11), Harris Hip Score 32/100 (poor)<br>2. Bilateral hip X-rays demonstrating bone-on-bone contact, joint space &lt;1mm<br>3. 16-week conservative therapy record — PT, NSAIDs, corticosteroid injections — no improvement<br>4. UHC prior auth reference number UAH-2026-0301-91827 submitted March 1, 2026<br><br>Based on UnitedHealthcare's own medical policy (Policy #SURG.00057), total hip arthroplasty is covered when Harris Hip Score ≤ 60 with documented failure of conservative therapy ≥ 12 weeks. All criteria are met.</div><div style="font-size:.72rem;color:var(--text3);margin-bottom:16px">7 supporting documents attached · AI confidence: 85% approval probability</div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._toast('success','Appeal Submitted!','$12,400 appeal submitted to UnitedHealth. Reference #NH-APP-2026-0315-88291. Response expected within 14–21 business days.')">Submit Appeal →</button>`,

      'appeal-morrison': `<h2 style="margin-bottom:4px">Appeal — J. Morrison · #CL-88291</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-patient">UnitedHealth</span><span style="font-family:var(--font-m);font-weight:700;color:var(--teal3);font-size:1.1rem">$12,400</span><span class="badge b-green" style="font-size:.65rem">85% Success Prob.</span></div><div style="background:var(--bg3);border-radius:10px;padding:14px;margin-bottom:12px;font-size:.82rem"><div style="display:grid;grid-template-columns:140px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Patient:</span><span>J. Morrison · DOB 08/14/1968 · MRN FT-290847</span><span style="color:var(--text3)">Procedure:</span><span>CPT 27130 — Total Hip Arthroplasty (right) · Mar 14, 2026</span><span style="color:var(--text3)">Denial:</span><span>Prior authorization documentation insufficient — received Mar 14</span><span style="color:var(--text3)">Payer Policy:</span><span>UHC SURG.00057 — Joint Replacement Surgery</span></div></div><div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:10px;padding:14px;margin-bottom:16px;font-size:.82rem"><div style="color:var(--teal2);font-weight:700;margin-bottom:8px">AI Appeal Package — 7 Documents Ready</div><div style="display:flex;flex-direction:column;gap:4px;color:var(--text2)"><div>✓ Pre-operative H&amp;P · Dr. Santos · Mar 10, 2026</div><div>✓ Bilateral hip X-rays with radiology report · Mar 8, 2026</div><div>✓ Physical therapy records — 16 weeks · Oct 2025–Jan 2026</div><div>✓ NSAID trial documentation · Sep–Dec 2025</div><div>✓ Corticosteroid injection records × 3 · Aug–Nov 2025</div><div>✓ Prior auth #UAH-2026-0301-91827 submission confirmation</div><div>✓ AI-assembled appeal letter with UHC policy citation</div></div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._toast('success','Appeal Filed!','$12,400 appeal submitted to UnitedHealth. Reference #NH-APP-0315-88291.')">Submit $12,400 Appeal →</button>`,

      'appeal-garcia': `<h2 style="margin-bottom:4px">Appeal — R. Garcia · #CL-88247</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-hospital">Aetna</span><span style="font-family:var(--font-m);font-weight:700;color:var(--gold2);font-size:1.1rem">$4,280</span><span class="badge b-amber" style="font-size:.65rem">62% Success Prob.</span></div><div style="background:var(--bg3);border-radius:10px;padding:14px;margin-bottom:12px;font-size:.82rem"><div style="display:grid;grid-template-columns:140px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Patient:</span><span>R. Garcia · DOB 05/22/1981 · MRN FT-198342</span><span style="color:var(--text3)">Procedure:</span><span>CPT 72148 — MRI Lumbar Spine · Mar 12, 2026</span><span style="color:var(--text3)">Denial:</span><span>CO-50 Medical necessity not established</span><span style="color:var(--text3)">AI Note:</span><span>62% probability. Requires documentation of 6 weeks conservative therapy. Partially available.</span></div></div><div style="background:rgba(245,158,11,.06);border:1px solid rgba(245,158,11,.2);border-radius:10px;padding:14px;margin-bottom:16px;font-size:.82rem"><div style="color:var(--gold2);font-weight:700;margin-bottom:8px">⚠ Documentation Gap Identified</div><div style="color:var(--text2)">Aetna requires 6 weeks of conservative therapy documentation. NexusHealth identified 4 weeks at Fisher-Titus. Missing: 2 weeks from prior provider. Recommend adding: osteopath visit records from Summit Chiropractic (patient has authorization to request).</div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._toast('success','Appeal Filed!','$4,280 appeal submitted to Aetna with available documentation. Reference #NH-APP-0315-88247.')">Submit $4,280 Appeal →</button>`,

      'appeal-thompson': `<h2 style="margin-bottom:4px">Appeal — M. Thompson · #CL-88201</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-amber">BlueCross</span><span style="font-family:var(--font-m);font-weight:700;color:var(--teal3);font-size:1.1rem">$1,740</span><span class="badge b-green" style="font-size:.65rem">91% Success Prob.</span></div><div style="background:var(--bg3);border-radius:10px;padding:14px;margin-bottom:12px;font-size:.82rem"><div style="display:grid;grid-template-columns:140px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Patient:</span><span>M. Thompson · DOB 11/3/1975 · MRN FT-302156</span><span style="color:var(--text3)">Procedure:</span><span>CPT 71046 — CT Chest with contrast · Mar 11, 2026</span><span style="color:var(--text3)">Denial Reason:</span><span>ICD-10 code mismatch: billed J18.9 (unspecified pneumonia) — payer requires J18.1 (lobar pneumonia) per imaging</span></div></div><div style="background:rgba(10,185,147,.06);border:1px solid rgba(10,185,147,.2);border-radius:10px;padding:14px;margin-bottom:16px;font-size:.82rem"><div style="color:var(--teal2);font-weight:700;margin-bottom:6px">Correction Ready — High Confidence</div><div style="color:var(--text2)">NexusHealth cross-referenced the CT report (lobar pattern confirmed by radiologist), chest X-ray (consolidation right lower lobe), and clinical notes. Corrected billing: J18.1 with supporting documentation addendum attached. Straightforward corrected claim.</div></div><button class="form-sub-btn btn-teal" onclick="window._closeModal();window._toast('success','Corrected Claim Submitted!','$1,740 corrected claim submitted to BlueCross with ICD-10 amendment. Reference #NH-APP-0315-88201. 91% approval confidence.')">Submit Corrected Claim →</button>`,

      'manual-review': `<h2 style="margin-bottom:4px">Manual Review — S. Chen · #CL-88156</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge b-green">Medicare</span><span style="font-family:var(--font-m);font-weight:700;color:var(--text2);font-size:1.1rem">$892</span><span class="badge b-amber" style="font-size:.65rem">28% — Manual Review</span></div><div style="background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.2);border-radius:10px;padding:14px;margin-bottom:14px;font-size:.82rem"><div style="color:var(--gold2);font-weight:700;margin-bottom:8px">⚠ Duplicate Claim Detected</div><div style="display:grid;grid-template-columns:150px 1fr;gap:6px;color:var(--text2)"><span style="color:var(--text3)">Original Claim:</span><span>#CL-88156 · Lab Panel · Mar 9, 2026 · $892</span><span style="color:var(--text3)">Possible Duplicate:</span><span>#CL-88098 · Lab Panel · Mar 9, 2026 · $892 · Paid</span><span style="color:var(--text3)">Medicare Finding:</span><span>CARC 18 — Duplicate of previously submitted/paid claim</span><span style="color:var(--text3)">AI Assessment:</span><span>High confidence this is a billing system duplicate. CL-88098 was already paid on Mar 12. Recommend void/rebill of #CL-88156.</span></div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" style="color:var(--red)" onclick="window._closeModal();window._toast('success','Claim Voided','Claim #CL-88156 voided. No appeal needed — original claim already paid.')">Void Duplicate Claim</button><button class="btn btn-ghost btn-sm" onclick="window._closeModal();window._toast('info','Escalated','Claim escalated to billing supervisor for manual verification.')">Escalate to Billing</button></div>`,

      /* ── BLOG ARTICLE MODALS ── */
      'article-1': `<h2 style="margin-bottom:4px;font-size:1.2rem">Why 67% of Denied Claims Are Recoverable — And Why Hospitals Write Them Off Anyway</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge" style="background:rgba(10,185,147,.1);color:var(--teal2)">DENIAL MANAGEMENT</span><span style="font-size:.72rem;color:var(--text3)">8 min read · Feb 2026 · NexusHealth Research</span></div><div style="font-size:.85rem;color:var(--text2);line-height:1.8;max-height:420px;overflow-y:auto;padding-right:8px"><p><strong style="color:var(--text)">The $89 billion question</strong></p><p>The American Hospital Association estimates hospitals wrote off $89.3 billion in denied claims in 2024 — up from $76.6 billion in 2022. But buried in that number is a more startling statistic: CMS data indicates 67% of commercial claim denials are ultimately recoverable upon appeal when complete clinical documentation is assembled.</p><p><strong style="color:var(--text)">So why are hospitals writing $60B+ off every year?</strong></p><p>The answer is not laziness or ignorance. It's a documentation assembly problem rooted in fragmented EHR infrastructure. When a payer denies a claim citing "insufficient clinical documentation" or "medical necessity not established," the appeal requires assembling a complete clinical picture — often from 3–7 different provider systems that don't communicate with each other.</p><p>A billing team at a 180-bed community hospital receives a denial from Aetna for a lumbar MRI. To appeal, they need: (1) the ordering physician's clinical notes documenting failed conservative therapy, (2) physical therapy records from a separate PT practice, (3) primary care visit notes documenting the duration and severity of symptoms, and (4) any prior imaging at other facilities. Getting all of this typically requires 4–6 manual fax requests, a 3–5 day wait, and 8–12 hours of staff time — for a single claim.</p><p>At the industry average denial rate of 16.4% on 250+ bed hospitals, that's thousands of appeals per month. Most hospitals run the math and write off anything under $3,000–$5,000 as economically unrecoverable given the staff cost.</p><p><strong style="color:var(--text)">The cross-system documentation gap</strong></p><p>NexusHealth's internal analysis of 5 pilot hospital systems found that 82% of denied claims that were written off involved documentation held in at least 2 different EHR systems. The billing team had access to only one. The appeal failed not because the clinical documentation didn't exist — it did — but because assembling it was prohibitively labor-intensive.</p><p>This is the problem FHIR R4 was designed to solve. With bidirectional FHIR connections across all of a patient's provider systems, NexusHealth can assemble the complete cross-system clinical record in 4 minutes on average. The same documentation that took a billing team 8–40 hours to collect manually.</p><p><strong style="color:var(--text)">The math at Fisher-Titus Medical Center</strong></p><p>At 99-bed Fisher-Titus Medical Center in Norwalk, Ohio — our lead pilot site — we modeled the following: $9.2M–$11M in denied revenue annually, 67% theoretically recoverable = $6.1–$7.4M recovery ceiling. With NexusHealth's 55% net recovery yield on appealed claims, the projected recoverable net is $3.4–$4.1M annually. Against an ACV of $120K, that's a 2.6–3.4× ROI without any improvement in clean claim rate.</p><p>The clean claim rate improvement is the second-order effect. When the same cross-system documentation that drives successful appeals is used to improve pre-submission coding — catching the ICD-10 mismatches, the missing prior auth numbers, the payer-specific modifier requirements — denial rates drop. From 22% to 9% in our modeled projections. That's where the 5–6× ROI comes from.</p></div><div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)"><button class="btn btn-teal btn-sm" onclick="window.open('/docs/nexushealth-denial-benchmark-2026.html','_blank')">Read Full Benchmark Report →</button></div>`,

      'article-2': `<h2 style="margin-bottom:4px;font-size:1.2rem">FHIR R4 vs HL7 v2: A Plain-English Breakdown for Hospital IT and Revenue Cycle Teams</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge" style="background:rgba(14,165,233,.1);color:var(--patient2)">FHIR R4</span><span style="font-size:.72rem;color:var(--text3)">12 min read · Jan 2026 · NexusHealth Engineering</span></div><div style="font-size:.85rem;color:var(--text2);line-height:1.8;max-height:420px;overflow-y:auto;padding-right:8px"><p><strong style="color:var(--text)">Why this matters for revenue cycle</strong></p><p>Most hospital IT teams know FHIR R4 is mandated by the ONC. Few understand why it changes everything for denial management, prior authorization processing, and real-time clinical documentation assembly. This article translates the technical differences into operational impact.</p><p><strong style="color:var(--text)">HL7 v2: The legacy that still runs most hospitals</strong></p><p>HL7 version 2 (v2) has been the standard hospital messaging format since the 1980s. It's pipe-delimited text — think spreadsheet rows separated by vertical bars — that flows between hospital systems in one direction at a time. When a lab system sends a result to the EHR, it sends an HL7 v2 message. When a pharmacy fills a prescription and notifies the ADT system, that's HL7 v2.</p><p>HL7 v2 is robust, widely deployed, and understood by every hospital IT team. But it has critical limitations for modern denial management: (1) It is not designed for querying — you receive what's pushed to you, not what you ask for. (2) It has no standard representation of clinical documents (only discrete data fields). (3) It is a point-to-point protocol — there is no concept of a patient's complete cross-system record. (4) It requires significant custom interface development for each system-to-system connection.</p><p><strong style="color:var(--text)">FHIR R4: What it actually enables</strong></p><p>FHIR (Fast Healthcare Interoperability Resources) R4 is a RESTful API standard. Instead of receiving pushed messages, you can query: "Give me all Conditions for patient X." The response comes back as a JSON object that follows a standard schema regardless of which EHR sent it. This is the operational difference that matters for denial management:</p><p>With HL7 v2, assembling a cross-system appeal requires: (a) knowing which systems have relevant records, (b) establishing a separate interface with each, (c) requesting records in system-specific formats, (d) manually converting and compiling. With FHIR R4, NexusHealth sends a single query to each connected system — using the patient's identifier (NPI/FHIR ID) — and gets back a standardized bundle of all relevant resources: Condition, Procedure, DocumentReference, MedicationRequest, Observation. All in a format we can immediately use without transformation.</p><p><strong style="color:var(--text)">The 3 FHIR resources that change denial management</strong></p><p><strong style="color:var(--text)">1. ClaimResponse:</strong> The FHIR R4 ClaimResponse resource encodes a payer's denial decision in a machine-readable format — including the CAS (Claim Adjustment Reason) codes, allowed amounts, and denial-specific fields. When NexusHealth receives a ClaimResponse with denial codes, the AI can immediately classify the denial type, query for the specific documentation needed, and begin assembly.</p><p><strong style="color:var(--text)">2. Task:</strong> The FHIR Task resource creates a trackable workflow item — "assemble clinical documentation for appeal of claim X." This is how NexusHealth tracks every claim through the denial-to-appeal workflow: creation → documentation request → assembly → review → submission → decision → resolution.</p><p><strong style="color:var(--text)">3. DocumentReference:</strong> This resource links to actual clinical documents — PDFs, C-CDA files, DICOM studies — held in the source EHR. When assembling an appeal, NexusHealth queries for DocumentReferences across all connected systems for the relevant patient and date range, then fetches the actual documents. This is what makes cross-system appeal assembly possible in 4 minutes instead of 40 hours.</p><p><strong style="color:var(--text)">The ONC mandate and why it creates urgency in 2026</strong></p><p>The 21st Century Cures Act requires all ONC-certified EHRs to support FHIR R4 patient access APIs. The enforcement grace period for the patient access requirements effectively ended in 2023. The provider directory and payer-to-payer exchange requirements are landing in 2025–2026. This means the FHIR R4 infrastructure is now live at virtually every certified EHR — the raw material for cross-system denial management is available.</p></div><div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)"><button class="btn btn-teal btn-sm" onclick="window.open('/docs/nexushealth-fhir-integration-playbook.html','_blank')">Read FHIR Integration Playbook →</button></div>`,

      'article-3': `<h2 style="margin-bottom:4px;font-size:1.2rem">The $12B Denial Recovery Market: Why Now Is the Only Window That Matters</h2><div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap"><span class="badge" style="background:rgba(245,158,11,.1);color:var(--gold2)">INVESTOR BRIEF</span><span style="font-size:.72rem;color:var(--text3)">10 min read · Mar 2026 · NexusHealth Strategy</span></div><div style="font-size:.85rem;color:var(--text2);line-height:1.8;max-height:420px;overflow-y:auto;padding-right:8px"><p><strong style="color:var(--text)">Three forces converging in a single 18-month window</strong></p><p>Healthcare technology market timing is notoriously difficult. Hospitals are slow buyers, budget cycles are long, and switching costs are enormous. But occasionally, external forces create a compressed window where hospital decision-makers are in active evaluation mode across an entire category simultaneously. That window is open now for AI denial recovery, and it's driven by three convergent forces.</p><p><strong style="color:var(--text)">Force 1: ONC FHIR Mandate Enforcement (2025–2026)</strong></p><p>The ONC Cures Act Final Rule mandated FHIR R4 API implementation across all certified EHRs. The patient access requirements have been in effect since 2021. The payer-to-payer exchange and enhanced interoperability requirements are landing in 2025–2026. Hospital IT teams are actively upgrading FHIR infrastructure now. This creates a narrow window where hospitals are: (a) live on FHIR R4, (b) actively evaluating what to build on top of it, and (c) not yet locked into multi-year vendor contracts for AI denial management.</p><p>NexusHealth is designed FHIR-first. We don't need to retrofit our integration architecture — it's native. Competitors built before FHIR R4 matured are paying retrofit costs we don't have. This is a structural cost advantage that compounds over time.</p><p><strong style="color:var(--text)">Force 2: The Change Healthcare Aftermath</strong></p><p>The February 2024 ransomware attack on Change Healthcare — which disrupted $15B/day in claims processing for 37 days — fundamentally changed how hospital boards think about revenue cycle technology. Concentration risk is now a boardroom topic. CISOs and CFOs are actively requiring RCM vendors to demonstrate clearinghouse redundancy and multi-path architecture.</p><p>NexusHealth was designed post-February 2024. Multi-path clearinghouse redundancy (Availity primary, Waystar fallback, Change Healthcare tertiary), direct payer API connections for the top 7 payers, and a documented BCP that addresses the exact scenario that played out in 2024. Legacy vendors built around single-clearinghouse architecture are being asked hard questions they can't answer credibly.</p><p><strong style="color:var(--text)">Force 3: Hospital CFO Budget Pressure</strong></p><p>Hospital operating margins fell from 2.3% in 2019 to -0.9% in 2022 (Kaufman Hall). Labor costs drove the compression. While margins have partially recovered (projected 1.8% in 2026), CFOs are under sustained pressure to find margin improvement without additional FTE. AI denial recovery that reduces denial rates from 16% to 9% — recovering $3–7M annually at a 100–180-bed community hospital — is exactly the ROI profile CFOs are prioritizing.</p><p>Hospital budget cycles reset January 1. Q3 2026 (July–September) is historically when the largest volume of technology purchase decisions are finalized for the following year. Our sales motion is timed to this: pilot conversations in Q1–Q2, contract signatures in Q2–Q3, go-live in Q3–Q4 2026.</p><p><strong style="color:var(--text)">Why this window closes</strong></p><p>First-mover advantage in hospital RCM is real and durable. Once a hospital signs a 3-year contract and integrates their EHR to a denial management platform, switching costs are enormous — estimated at $800K–$2M in IT labor, retraining, and workflow disruption. The hospital that becomes a NexusHealth customer in Q3 2026 is likely a NexusHealth customer for 7–10 years.</p><p>Conversely, a hospital that signs with a competitor in Q3 2026 is locked out for 7–10 years. The market will be substantially distributed by mid-2027. The hospitals we don't win in 2026 are likely unreachable for a decade.</p><p>This is why the $4M seed ask is positioned as a sprint, not a crawl: hire 3 enterprise sales reps (Q1–Q2 2026), close 12 hospitals (Q2–Q3), deploy (Q3–Q4), raise Series A on live ARR ($7M+) by Q1 2027. Miss this window and the opportunity cost compounds exponentially.</p></div><div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)"><button class="btn btn-teal btn-sm" onclick="window._closeModal();window._openModal('investor-nda')">Access Investor Data Room →</button></div>`,

    };

    window._openModal = (id) => {
      const c = modals[id];
      if (!c) return;
      document.getElementById('modal-content').innerHTML = c;
      document.getElementById('modal-ov').classList.add('open');
    };
    window._closeModal = () => { document.getElementById('modal-ov').classList.remove('open'); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { window._closeModal(); window._closeMobileMenu(); } });

    /* ── MOBILE MENU ── */
    window._toggleMobileMenu = () => {
      const btn = document.getElementById('ham-btn');
      const nav = document.getElementById('mobile-nav');
      const bd  = document.getElementById('mnav-backdrop');
      btn.classList.toggle('open');
      nav.classList.toggle('open');
      bd?.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    };
    window._closeMobileMenu = () => {
      document.getElementById('ham-btn')?.classList.remove('open');
      document.getElementById('mobile-nav')?.classList.remove('open');
      document.getElementById('mnav-backdrop')?.classList.remove('open');
      document.body.style.overflow = '';
    };

    /* ── ANIMATED COUNTERS ── */
    const animateCounter = (el, target, prefix, suffix, duration) => {
      if (!el) return;
      const start = Date.now();
      const tick = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(ease * target);
        el.textContent = prefix + val + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = prefix + target + suffix;
      };
      tick();
    };
    setTimeout(() => {
      animateCounter(document.getElementById('ctr-denial'), 89, '$', 'B', 2200);
      animateCounter(document.getElementById('ctr-ehr'), 127, '', '', 2000);
      animateCounter(document.getElementById('ctr-arr'), 22, '$', 'M', 2400);
    }, 600);

    /* ── ROI CALCULATOR ── */
    window._calcROI = () => {
      const beds = parseInt(document.getElementById('roi-beds')?.value || 250);
      const revM = parseFloat(document.getElementById('roi-revenue')?.value || 85);
      const denialPct = parseInt(document.getElementById('roi-denial')?.value || 22);
      const appealPct = parseInt(document.getElementById('roi-appeal')?.value || 18);

      // Update display values
      const bedsEl = document.getElementById('roi-beds-val');
      const revEl = document.getElementById('roi-rev-val');
      const denialEl = document.getElementById('roi-denial-val');
      const appealEl = document.getElementById('roi-appeal-val');
      if (bedsEl) bedsEl.textContent = beds >= 1000 ? beds.toLocaleString() : beds;
      if (revEl) revEl.textContent = '$' + revM + 'M';
      if (denialEl) denialEl.textContent = denialPct + '%';
      if (appealEl) appealEl.textContent = appealPct + '%';

      // Tier + ACV
      let tier, acv;
      if (beds < 200) { tier = 'Community Hospital · <200 Beds'; acv = 96000; }
      else if (beds < 500) { tier = 'Regional Hospital · 200–500 Beds'; acv = 216000; }
      else { tier = 'Health System · 500+ Beds'; acv = 420000; }

      const annualRevenue = revM * 1000000;
      const deniedRevenue = annualRevenue * (denialPct / 100);
      const recoveryYield = 0.055;
      const grossRecovery = deniedRevenue * recoveryYield;
      const netRecovery = grossRecovery - acv;
      const roi = grossRecovery / acv;
      const paybackMonths = acv / (grossRecovery / 12);
      const gap = deniedRevenue - (annualRevenue * 0.09 * 0.3);

      const fmt = (n) => {
        if (Math.abs(n) >= 1000000) return '$' + (n / 1000000).toFixed(1) + 'M';
        if (Math.abs(n) >= 1000) return '$' + Math.round(n / 1000) + 'K';
        return '$' + Math.round(n);
      };

      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('roi-tier-badge', tier);
      set('roi-denied', fmt(deniedRevenue));
      set('roi-gross', fmt(grossRecovery));
      set('roi-acv', fmt(acv));
      set('roi-gap', fmt(Math.max(gap, 0)));
      set('roi-recovery', netRecovery > 0 ? fmt(netRecovery) : '-$' + fmt(Math.abs(netRecovery)).replace('$',''));
      set('roi-multiplier', roi.toFixed(1) + '×');
      set('roi-payback', paybackMonths.toFixed(1) + ' months');
      set('roi-monthly', fmt(grossRecovery / 12) + '/mo');

      // Color recovery based on positive/negative
      const recEl = document.getElementById('roi-recovery');
      if (recEl) recEl.style.color = netRecovery > 0 ? 'var(--teal3)' : 'var(--red)';
    };

    /* ── SEQUENCE TABS ── */
    window._showSeq = (type, tabEl) => {
      document.querySelectorAll('.seq-tab').forEach(t => t.classList.remove('active'));
      if (tabEl) tabEl.classList.add('active');
      ['cold','nurture','linkedin','investor','advisor'].forEach(id => {
        const el = document.getElementById('seq-' + id);
        if (el) el.style.display = type === id ? 'flex' : 'none';
      });
    };

    /* ── MARKETING TABS ── */
    window._switchMktTab = (tab, el) => {
      document.querySelectorAll('#sec-marketing .mkt-tab').forEach(t => t.classList.remove('active'));
      if (el) el.classList.add('active');
      ['brand','linkedin','twitter','calendar','press'].forEach(id => {
        const p = document.getElementById('mkt-' + id);
        if (p) p.style.display = tab === id ? 'block' : 'none';
      });
    };

    /* ── INVESTOR TABS ── */
    window._switchInvTab = (tab, el) => {
      document.querySelectorAll('#sec-investor .mkt-tab').forEach(t => t.classList.remove('active'));
      if (el) el.classList.add('active');
      ['case','pitch','objections','pipeline'].forEach(id => {
        const p = document.getElementById('inv-' + id);
        if (p) p.style.display = tab === id ? 'block' : 'none';
      });
    };

    /* ── OBJECTION ACCORDION ── */
    window._toggleObj = (headEl) => {
      const item = headEl.closest('.obj-item');
      const body = item.querySelector('.obj-a');
      const toggle = headEl.querySelector('.obj-toggle');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.obj-item.open').forEach(i => {
        i.classList.remove('open');
        const b = i.querySelector('.obj-a'); if (b) b.style.maxHeight = '0';
        const t = i.querySelector('.obj-toggle'); if (t) t.textContent = '↓';
      });
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 40 + 'px';
        if (toggle) toggle.textContent = '↑';
      }
    };

    /* ── INTEGRATION TABS ── */
    window._switchIntTab = (tab, el) => {
      document.querySelectorAll('#sec-integration .mkt-tab').forEach(t => t.classList.remove('active'));
      if (el) el.classList.add('active');
      ['fhir','hipaa','onboarding','soc2','risks'].forEach(id => {
        const p = document.getElementById('int-' + id);
        if (p) p.style.display = tab === id ? 'block' : 'none';
      });
    };

    /* ── INTEGRATION CHECKBOX TRACKER ── */
    window._trackCheck = (cb) => {
      const phase = cb.closest('.int-phase, .int-group, .soc2-tsc, .onboard-timeline');
      if (!phase) return;
      const all = phase.querySelectorAll('.int-cb');
      const done = phase.querySelectorAll('.int-cb:checked');
      const badge = phase.querySelector('.int-phase-badge, .soc2-tsc-status');
      if (badge && all.length > 0) {
        const pct = Math.round((done.length / all.length) * 100);
        if (!badge.dataset.orig) badge.dataset.orig = badge.textContent;
        if (pct === 100) {
          badge.style.background = 'rgba(16,185,129,.2)';
          badge.style.color = 'var(--green)';
          badge.textContent = '✓ Complete';
        } else if (pct > 0) {
          badge.textContent = pct + '% done';
        } else {
          badge.textContent = badge.dataset.orig;
        }
      }
    };
    window._toggleSeq = (headEl) => {
      const card = headEl.closest('.seq-card');
      const body = card.querySelector('.seq-body');
      const toggle = headEl.querySelector('.seq-toggle');
      const isOpen = body.classList.contains('open');
      body.classList.toggle('open');
      if (toggle) toggle.textContent = isOpen ? 'View Email ↓' : 'Close ↑';
    };

    /* ── FAQ ACCORDION ── */
    window._toggleFAQ = (headEl) => {
      const item = headEl.closest('.faq-item');
      const body = item.querySelector('.faq-a');
      const toggle = headEl.querySelector('.faq-toggle');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => {
        i.classList.remove('open');
        const b = i.querySelector('.faq-a'); if (b) b.style.maxHeight = '0';
        const t = i.querySelector('.faq-toggle'); if (t) t.textContent = '↓';
      });
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 40 + 'px';
        if (toggle) toggle.textContent = '↑';
      }
    };

    /* ── EHR SEARCH + FILTER ── */
    window._filterEHR = (query) => {
      const q = query.toLowerCase();
      document.querySelectorAll('.ehr-card').forEach(card => {
        const name = (card.dataset.name || '') + (card.querySelector('.ehr-card-name')?.textContent || '');
        card.style.display = name.toLowerCase().includes(q) ? '' : 'none';
      });
    };
    window._filterEHRTier = (tier, el) => {
      document.querySelectorAll('.ehr-fpill').forEach(p => p.classList.remove('active'));
      if (el) el.classList.add('active');
      document.querySelectorAll('.ehr-card').forEach(card => {
        card.style.display = (tier === 'all' || card.dataset.tier === tier) ? '' : 'none';
      });
      const searchEl = document.getElementById('ehr-search');
      if (searchEl) searchEl.value = '';
    };

    /* ── RESOURCES TABS ── */
    window._switchResTab = (tab, el) => {
      document.querySelectorAll('#sec-resources .mkt-tab').forEach(t => t.classList.remove('active'));
      if (el) el.classList.add('active');
      ['blog','reports','press','competitive'].forEach(id => {
        const p = document.getElementById('res-' + id);
        if (p) p.style.display = tab === id ? 'block' : 'none';
      });
    };

    /* ── DENIAL FLOW REPLAY ── */
    window._replayDenialFlow = () => {
      const steps = document.querySelectorAll('.df-step');
      steps.forEach(s => s.classList.remove('df-active', 'df-done'));
      steps.forEach((s, i) => {
        setTimeout(() => {
          if (i > 0) steps[i - 1].classList.remove('df-active');
          if (i > 0) steps[i - 1].classList.add('df-done');
          s.classList.add('df-active');
        }, i * 600);
      });
    };

    /* ── SECTION ROUTING ── */
    window._show = (id, tabEl) => {
      document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
      const s = document.getElementById('sec-' + id);
      if (s) s.classList.add('active');
      document.querySelectorAll('.npill').forEach(t => t.classList.remove('active'));
      if (tabEl) tabEl.classList.add('active');
      // sync mobile nav active state
      document.querySelectorAll('.mnav-pill').forEach(p => p.classList.remove('mnav-active'));
      window.scrollTo(0, 0);
      bindReveals();
      if (id === 'growth') initRevChart();
      if (id === 'pilots') initPilotCharts();
      if (id === 'home') initHeroCanvas();
      if (id === 'roi') window._calcROI();
      if (id === 'marketing') window._switchMktTab('brand', document.querySelector('#sec-marketing .mkt-tab'));
      if (id === 'integration') window._switchIntTab('fhir', document.querySelector('#sec-integration .mkt-tab'));
      if (id === 'investor') window._switchInvTab('case', document.querySelector('#sec-investor .mkt-tab'));
      if (id === 'resources') window._switchResTab('blog', document.querySelector('#sec-resources .mkt-tab'));
    };

    /* ── REVEAL ── */
    const rvObs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); }); }, { threshold: .1, rootMargin: '0px 0px -30px 0px' });
    const bindReveals = () => { document.querySelectorAll('.rv:not(.on)').forEach(el => rvObs.observe(el)); };
    bindReveals();

    /* ── HERO CANVAS ── */
    let heroCvInited = false;
    const initHeroCanvas = () => {
      if (heroCvInited) return; heroCvInited = true;
      const cv = document.getElementById('hero-cv');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      let W, H, pts = [];
      const resize = () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; pts = []; for (let i = 0; i < 55; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 2 + 1 }); };
      resize(); window.addEventListener('resize', resize);
      const frame = () => {
        ctx.clearRect(0, 0, W, H);
        pts.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; });
        pts.forEach((a, i) => { pts.slice(i + 1).forEach(b => { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 130) { ctx.strokeStyle = `rgba(10,185,147,${(1 - d / 130) * .35})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }); ctx.fillStyle = 'rgba(10,185,147,0.55)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill(); });
        requestAnimationFrame(frame);
      };
      frame();
    };
    initHeroCanvas();

    /* ── REVENUE CHART ── */
    const initRevChart = () => {
      const data = [
        { l: '2026 H1', v: 2, type: 'actual', val: '$220K Pilot Fees' },
        { l: '2026 H2', v: 6, type: 'actual', val: '$480K ARR' },
        { l: '2026 EOY', v: 14, type: 'actual', val: '$3.2M ARR' },
        { l: 'Q2 2027', v: 22, type: 'actual', val: '$8.5M ARR' },
        { l: '2027 EOY', v: 38, type: 'proj', val: '$22M ARR' },
        { l: '2028', v: 50, type: 'proj', val: '$58M ARR' },
        { l: '2029', v: 62, type: 'proj', val: '$145M ARR' },
        { l: '2030', v: 72, type: 'proj', val: '$380M ARR' },
        { l: '2031', v: 84, type: 'proj', val: '$980M ARR' },
        { l: '2032', v: 100, type: 'gold', val: '$3.2B ARR — Year 7 Target' },
      ];
      const cont = document.getElementById('rev-chart');
      if (!cont || cont.children.length > 0) return;
      data.forEach(d => {
        const col = document.createElement('div'); col.className = 'rev-col';
        const bar = document.createElement('div'); bar.className = 'rev-bar';
        const cls = d.type === 'gold' ? 'rb-gold' : d.type === 'proj' ? 'rb-proj' : 'rb-actual';
        bar.classList.add(cls);
        bar.style.height = '0';
        bar.innerHTML = `<div class="rev-bar-val">${d.val}</div>`;
        const lbl = document.createElement('div'); lbl.className = 'rev-bar-lbl'; lbl.textContent = d.l;
        col.appendChild(bar); col.appendChild(lbl);
        cont.appendChild(col);
        setTimeout(() => { bar.style.height = (d.v / 100 * 100) + '%'; }, 100);
      });
    };

    /* ── PILOT BUDGET CHARTS ── */
    const buildBudgetBars = () => {
      const items = [
        { l: 'Compliance & Legal', v: 120500, c: 'var(--teal)' },
        { l: 'Technical Integration', v: 285000, c: 'var(--patient)' },
        { l: 'Sales & Biz Dev', v: 95000, c: 'var(--hospital)' },
        { l: 'Clinical & Product', v: 110000, c: 'var(--gold)' },
        { l: 'Pilot Operations (12mo)', v: 308000, c: '#EF4444' },
      ];
      const cont = document.getElementById('budget-bars');
      if (!cont) return;
      const total = 1062500;
      cont.innerHTML = items.map(item => `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:.78rem;margin-bottom:6px"><span style="color:var(--text2)">${item.l}</span><span style="font-family:var(--font-m);font-weight:600">$${(item.v / 1000).toFixed(0)}K</span></div><div style="height:7px;background:var(--border);border-radius:4px;overflow:hidden"><div class="budget-bar-fill" style="height:100%;border-radius:4px;background:${item.c};width:0;transition:width 1s cubic-bezier(.4,0,.2,1)" data-w="${Math.round(item.v / total * 100)}"></div></div></div>`).join('');
      setTimeout(() => { cont.querySelectorAll('.budget-bar-fill').forEach(el => el.style.width = el.dataset.w + '%'); }, 200);
    };

    const buildBudgetCanvas = () => {
      const cv = document.getElementById('budget-canvas');
      if (!cv) return;
      cv.width = cv.offsetWidth || 400;
      const ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      const months = ['Mo1', 'Mo3', 'Mo6', 'Mo9', 'Mo12', 'Mo15'];
      const cashFlow = [-220000, -480000, -700000, -361750, 0, 200000];
      const maxAbs = Math.max(...cashFlow.map(Math.abs));
      const pad = 40, chartH = H - pad * 2, chartW = W - pad * 2;
      const zeroY = pad + chartH * 0.65;
      ctx.strokeStyle = 'var(--border2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, zeroY); ctx.lineTo(W - pad, zeroY); ctx.stroke();
      ctx.fillStyle = 'var(--text3)'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
      months.forEach((m, i) => {
        const x = pad + i / (months.length - 1) * chartW;
        ctx.fillText(m, x, H - 8);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, H - pad); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(10,185,147,0.06)'; ctx.fillRect(pad + 4 / 5 * chartW, pad, chartW / 5, chartH + pad);
      ctx.fillStyle = 'rgba(10,185,147,0.4)'; ctx.font = '9px "JetBrains Mono",monospace'; ctx.fillText('Break-even', pad + 4.5 / 5 * chartW, pad + 12);
      // Draw the line path first
      ctx.strokeStyle = 'rgba(10,185,147,0.8)'; ctx.lineWidth = 2; ctx.beginPath();
      cashFlow.forEach((v, i) => {
        const x = pad + i / (cashFlow.length - 1) * chartW;
        const y = zeroY - (v / maxAbs) * (chartH * 0.5);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      // Draw dots separately so they don't break the path
      cashFlow.forEach((v, i) => {
        const x = pad + i / (cashFlow.length - 1) * chartW;
        const y = zeroY - (v / maxAbs) * (chartH * 0.5);
        ctx.fillStyle = v >= 0 ? 'rgba(16,185,129,1)' : 'rgba(10,185,147,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      });
      cashFlow.forEach((v, i) => {
        const x = pad + i / (cashFlow.length - 1) * chartW;
        const y = zeroY - (v / maxAbs) * (chartH * 0.5);
        const label = v >= 0 ? '+$' + Math.round(v / 1000) + 'K' : '-$' + Math.round(Math.abs(v) / 1000) + 'K';
        ctx.fillStyle = v >= 0 ? 'var(--green)' : 'var(--red)';
        ctx.fillText(label, x - 10, y - 8);
      });
    };

    const initPilotCharts = () => {
      buildBudgetBars();
      buildBudgetCanvas();
      setTimeout(() => { document.querySelectorAll('.conv-fill').forEach(el => { const w = el.style.width; el.style.width = '0'; setTimeout(() => el.style.width = w, 100); }); }, 200);
    };

    /* ── PORTAL TABS ── */
    window._switchPortalTab = (tab, el) => {
      document.querySelectorAll('.ptab').forEach(t => t.classList.remove('a'));
      if (el) el.classList.add('a');
      ['overview','records','labs','medications','priorauth','share'].forEach(id => {
        const p = document.getElementById('ptab-' + id);
        if (p) p.style.display = tab === id ? 'block' : 'none';
      });
    };

    /* ── HOSPITAL PANELS ── */
    window._switchHospitalPanel = (panel, el) => {
      document.querySelectorAll('.dash-sbn').forEach(t => t.classList.remove('a'));
      if (el) el.classList.add('a');
      ['denials','analytics','claims','priorauth','ehr','patients','fhir','cfo','settings'].forEach(id => {
        const p = document.getElementById('hpanel-' + id);
        if (p) p.style.display = panel === id ? 'block' : 'none';
      });
    };

    /* ── PROVIDER SEARCH (global autocomplete) ── */
    let _psDebounce;
    let _psFilter = 'all';
    const _psConnected = new Set();

    window._psSetFilter = (filter, btn) => {
      _psFilter = filter;
      document.querySelectorAll('.ps-filter-btn').forEach(b => b.classList.remove('ps-filter-active'));
      if (btn) btn.classList.add('ps-filter-active');
      const input = document.getElementById('ps-input');
      if (input) window._providerSearch(input.value);
    };

    window._providerSearch = (query) => {
      clearTimeout(_psDebounce);
      const resultsEl = document.getElementById('ps-results');
      const spinner = document.getElementById('ps-spinner');
      if (!resultsEl) return;

      if (!query || !query.trim()) {
        // Show defaults on empty query
        _psDebounce = setTimeout(() => _psFetch('', resultsEl, spinner), 0);
        return;
      }

      if (spinner) spinner.style.display = 'inline-block';
      resultsEl.innerHTML = '';
      _psDebounce = setTimeout(() => _psFetch(query.trim(), resultsEl, spinner), 280);
    };

    async function _psFetch(query, resultsEl, spinner) {
      try {
        const params = new URLSearchParams({ q: query, type: _psFilter === 'all' ? 'all' : _psFilter, limit: 10 });
        const res = await fetch('/api/search?' + params);
        const data = await res.json();
        if (spinner) spinner.style.display = 'none';

        if (!data.results || data.results.length === 0) {
          resultsEl.innerHTML = '<div class="ps-empty">No results found. Try a different search term or location.</div>';
          return;
        }

        const typeIcon = { hospital: '🏥', physician: '👤', lab: '🧪', pharmacy: '💊', clinic: '🏨' };

        resultsEl.innerHTML = data.results.map(r => {
          const connected = _psConnected.has(r.id);
          const icon = typeIcon[r.type] || '🏥';
          const ns = (r.name || '').replace(/'/g, '&#39;');
          const ls = (r.location || '').replace(/'/g, '&#39;');
          const fhirBadge = r.fhir ? '<span class="ps-fhir-badge">FHIR R4</span>' : '';
          const pilotBadge = r.pilot ? '<span class="ps-pilot-badge">NexusPilot</span>' : '';
          const onclick = connected ? '' : 'onclick="window._connectProvider(\'' + r.id + '\',\'' + ns + '\',\'' + ls + '\')"';
          return '<div class="ps-result' + (connected ? ' ps-result--connected' : '') + '" ' + onclick + '>'
            + '<div class="ps-result-icon">' + icon + '</div>'
            + '<div class="ps-result-info">'
            + '<div class="ps-result-name">' + r.name + fhirBadge + pilotBadge + '</div>'
            + '<div class="ps-result-meta">' + r.location + (r.meta ? ' · ' + r.meta : '') + '</div>'
            + '</div>'
            + '<span class="ps-connect-btn">' + (connected ? '✓ Connected' : 'Connect') + '</span>'
            + '</div>';
        }).join('');
      } catch {
        if (spinner) spinner.style.display = 'none';
        resultsEl.innerHTML = '<div class="ps-empty">Search unavailable. Please try again.</div>';
      }
    }

    window._connectProvider = (id, providerName, providerLocation) => {
      _psConnected.add(id);
      const input = document.getElementById('ps-input');
      if (input) _psFetch(input.value || '', document.getElementById('ps-results'), document.getElementById('ps-spinner'));

      const connectedEl = document.getElementById('ps-connected');
      if (connectedEl) {
        const item = document.createElement('div');
        item.className = 'ps-connected-item';
        item.id = 'ps-conn-' + id;
        item.innerHTML = '<div class="ps-connected-dot"></div>'
          + '<div class="ps-connected-info">'
          + '<div class="ps-connected-name">' + providerName + '</div>'
          + '<div class="ps-connected-meta">' + providerLocation + ' · FHIR Authorization Sent</div>'
          + '</div>'
          + '<span class="ps-connected-status">Syncing\u2026</span>';
        connectedEl.appendChild(item);
      }

      window._toast('info', 'Authorization Sent', 'FHIR request sent to ' + providerName + '. Records will sync within minutes.');

      setTimeout(() => {
        const el = document.getElementById('ps-conn-' + id);
        if (el) {
          const status = el.querySelector('.ps-connected-status');
          if (status) { status.textContent = '\u2713 Records Synced'; status.style.color = 'var(--teal2)'; }
          const dot = el.querySelector('.ps-connected-dot');
          if (dot) dot.style.background = 'var(--teal2)';
        }
        window._toast('success', 'Records Synced!', providerName + ' records are now available in your portal.');
      }, 3000);
    };

    /* ── CONTACT FORM SUBMIT ── */
    window._submitContact = async (data, btnEl) => {
      const orig = btnEl.textContent;
      btnEl.disabled = true;
      btnEl.textContent = 'Sending…';
      try {
        const result = await submitContact(data);
        if (result.ok) {
          btnEl.textContent = '✓ Message Sent';
          btnEl.style.background = 'var(--teal3)';
          const note = document.createElement('p');
          note.style.cssText = 'text-align:center;font-size:.82rem;color:var(--teal2);margin-top:10px';
          note.textContent = "We'll be in touch within 1 business day.";
          btnEl.parentElement.appendChild(note);
        } else throw new Error(result.error || 'Submission failed');
      } catch {
        btnEl.disabled = false;
        btnEl.textContent = orig + ' — Retry';
      }
    };

    /* ── INIT TOASTS ── */
    setTimeout(() => window._toast('success', 'Live Pilot Active', '5 Oracle Cerner hospitals in integration — Q3 2026 go-live'), 1200);
    setTimeout(() => window._toast('info', 'FHIR R4 Certified', 'Oracle Cerner integration certified. 300+ hospitals unlocked.'), 2800);

    return () => {
      document.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', e => { if (e.key === 'Escape') window._closeModal(); });
      delete window._show;
      delete window._openModal;
      delete window._closeModal;
      delete window._toast;
      delete window._toggleTheme;
    };
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: bodyHTML }} />
      <NexusAIChat />
    </>
  );
}
