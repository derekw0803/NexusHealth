/**
 * About page — NexusHealth company, mission, and team
 * Route: /about
 */
import React from 'react';

const REG_EVENTS = [
  { yr: '2016', dot: 'reg-dot-done', icon: '✓', title: '21st Century Cures Act signed', body: 'Mandated information blocking prohibition and FHIR-based API access for EHR vendors.' },
  { yr: '2020', dot: 'reg-dot-done', icon: '✓', title: 'ONC Final Rule published', body: 'Required all certified EHRs to provide FHIR R4 APIs to patients and authorized third parties.' },
  { yr: 'APRIL 2021', dot: 'reg-dot-done', icon: '✓', title: 'Information Blocking takes effect', body: 'Penalties for obstructing patient record access. EHRs legally required to open APIs by deadline.' },
  { yr: 'JAN 2023', dot: 'reg-dot-done', icon: '✓', title: 'FHIR R4 compliance deadline', body: 'All certified EHRs must support FHIR R4 SMART on FHIR 2.0. Cross-system access legally guaranteed.' },
  { yr: 'FEB 2024', dot: 'reg-dot-done', icon: '✓', title: 'Change Healthcare breach', body: 'Centralized health data infrastructure fails. $22B impact. 190M patient records compromised. Distributed architecture mandate becomes obvious.' },
  { yr: 'NOW', dot: 'reg-dot-now', icon: '◉', title: 'NexusHealth launches', body: 'The first FHIR-native, zero-knowledge network layer built on top of the mandatory API infrastructure — combining denied revenue recovery with patient record FHIA.' },
];

const VALUES = [
  { icon: '🔬', title: 'Data Precision', body: 'Every claim, every record, every transaction — verifiable, auditable, and correct. We never round up or hedge our numbers.' },
  { icon: '⚡', title: 'Urgency as a Feature', body: 'The cost of inaction is calculable — and specific. We build software that communicates that reality and acts on it faster than any human workflow.' },
  { icon: '🛡️', title: 'Privacy-First Architecture', body: 'We store nothing we don\'t have to. We encrypt everything we do store. Patients can revoke access to any record, from any provider, at any time.' },
  { icon: '🤝', title: 'Align with Hospitals, Not Against Them', body: 'We are infrastructure. We\'re not replacing hospital revenue cycle teams — we\'re giving them a superpower. When the hospital wins, we win.' },
  { icon: '📋', title: 'Regulatory Respect', body: 'We built on top of federally mandated infrastructure. We don\'t lobby for exceptions. HIPAA, FHIR, SOC 2 — these are features, not compliance burdens.' },
  { icon: '🔭', title: 'Patient-First, Always', body: 'A free patient tier isn\'t charity — it\'s architecture. Patient data completeness is what makes hospital denial recovery 79% accurate instead of 37%.' },
];

const TEAM = [
  { av: '👤', initials: 'D', name: 'David W.', role: 'CEO & CO-FOUNDER', bio: 'Built and sold two SaaS companies. Former EHR implementation consultant — watched denial management fail up close at 12 hospitals over 8 years.' },
  { av: '👤', initials: 'M', name: 'Dr. Maya P., MD', role: 'CMO & CO-FOUNDER', bio: 'Pulmonologist. Spent 11 years watching prior auth denials hurt patient outcomes. Designed the clinical validation framework that drives 79% appeal win rates.' },
  { av: '👤', initials: 'J', name: 'James R.', role: 'CTO & CO-FOUNDER', bio: '10 years in healthcare SaaS. Built FHIR R4 integrations at Epic App Orchard and Cerner Open Developer Experience before both were mandated.' },
  { av: '👤', initials: 'S', name: 'Sarah T., CPA', role: 'CFO', bio: 'Former VP Revenue Cycle at a 400-bed IDN. Oversaw $240M in annual claims. Designed the NexusHealth pricing model based on firsthand CFO psychology.' },
];

export default function About(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-about" className="sec active">
      <div className="ctr">
        <div className="lbl rv">About NexusHealth</div>
        <h2 className="rv">We built the thing<br /><span className="teal-t">that shouldn't exist yet.</span></h2>
        <p className="sub rv" style={{ marginTop: '12px' }}>
          The health data layer. The denied-revenue recovery engine. The patient records system that
          hospital IT departments said was technically impossible — until federal law made it mandatory.
        </p>

        {/* Mission block */}
        <div className="about-mission rv">
          <div className="about-mission-quote">
            "<span className="tq">The American healthcare system spends $89 billion losing money</span> that it already earned, on claims that are legally, medically, and procedurally recoverable — and not one of the major EHR vendors is structurally permitted to fix it."
          </div>
          <div className="about-mission-attr">— The founding insight, 2025</div>
        </div>

        {/* Problem split */}
        <div style={{ marginTop: '40px' }}>
          <div className="lbl rv">The Problems We Solve</div>
        </div>
        <div className="problem-split rv">
          <div className="prob-col prob-col-p">
            <div className="prob-col-label">
              <span style={{ width: '20px', height: '20px', background: 'rgba(14,165,233,.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem' }}>P</span>
              Patient Problem
            </div>
            <div className="prob-col-title">Your health data is<br />scattered across 12 systems<br />and nobody can see it all.</div>
            <div className="prob-stat-list">
              <div className="prob-stat">
                <div className="prob-stat-n">93M</div>
                <div className="prob-stat-desc">US patients affected by prior authorization denials every year — often because one doctor can't see another's records</div>
              </div>
              <div className="prob-stat">
                <div className="prob-stat-n">4.1×</div>
                <div className="prob-stat-desc">NexusHealth patients open their health app 4.1× per week vs the 0.3× average for any health app</div>
              </div>
            </div>
          </div>
          <div className="prob-col prob-col-h">
            <div className="prob-col-label">
              <span style={{ width: '20px', height: '20px', background: 'rgba(139,92,246,.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem' }}>H</span>
              Hospital Problem
            </div>
            <div className="prob-col-title">$89B in recoverable<br />denied revenue gets<br />written off every year.</div>
            <div className="prob-stat-list">
              <div className="prob-stat">
                <div className="prob-stat-n">22%</div>
                <div className="prob-stat-desc">Average hospital claim denial rate. Every 1% reduction is $1M+ per 100-bed facility per year in recovered revenue</div>
              </div>
              <div className="prob-stat">
                <div className="prob-stat-n">79%</div>
                <div className="prob-stat-desc">NexusHealth appeal win rate vs 37% industry average — driven by complete cross-system patient documentation</div>
              </div>
            </div>
          </div>
        </div>

        {/* Why now — regulatory timeline */}
        <div style={{ marginTop: '56px' }}>
          <div className="lbl rv">Why Now</div>
          <h2 className="rv" style={{ marginBottom: '8px' }}>Regulatory mandate created<br /><span className="teal-t">our infrastructure, free.</span></h2>
          <p className="sub rv" style={{ marginBottom: '0' }}>
            We didn't need to negotiate data access. Federal law required EHRs to open FHIR R4 APIs.
            We built on top of that mandate.
          </p>
        </div>
        <div className="reg-timeline">
          {REG_EVENTS.map((e) => (
            <div key={e.yr} className="reg-event">
              <div className={`reg-dot ${e.dot}`}>{e.icon}</div>
              <div>
                <div className="reg-year">{e.yr}</div>
                <div className="reg-title">{e.title}</div>
                <div className="reg-body">{e.body}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Values */}
        <div style={{ marginTop: '64px' }}>
          <div className="lbl rv">Our Values</div>
          <h2 className="rv" style={{ marginBottom: '40px' }}>
            What we believe about<br /><span className="teal-t">how this gets built right</span>
          </h2>
        </div>
        <div className="values-grid rv">
          {VALUES.map((v) => (
            <div key={v.title} className="val-card">
              <span className="val-icon">{v.icon}</span>
              <div className="val-title">{v.title}</div>
              <div className="val-body">{v.body}</div>
            </div>
          ))}
        </div>

        {/* Team */}
        <div style={{ marginTop: '64px' }}>
          <div className="lbl rv">The Team</div>
          <h2 className="rv" style={{ marginBottom: '40px' }}>
            People who've lived<br /><span className="teal-t">inside the problem.</span>
          </h2>
        </div>
        <div className="team-grid rv">
          {TEAM.map((t) => (
            <div key={t.name} className="team-card">
              <div className="team-av" style={{ background: 'var(--teal-dim)', color: 'var(--teal3)' }}>{t.initials}</div>
              <div className="team-name">{t.name}</div>
              <div className="team-role">{t.role}</div>
              <div className="team-bio">{t.bio}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ marginTop: '64px', textAlign: 'center', padding: '48px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }} className="rv">
          <div className="lbl" style={{ justifyContent: 'center', marginBottom: '16px' }}>Join the Mission</div>
          <h2 style={{ marginBottom: '12px', fontSize: '1.8rem' }}>We're building the infrastructure<br />healthcare was promised.</h2>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '28px' }}>
            <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>Work With Us</button>
            <button className="btn btn-ghost btn-lg" onClick={() => openModal('investor-nda')}>Investor Inquiries</button>
          </div>
        </div>
      </div>
    </div>
  );
}
