/**
 * Security page — NexusHealth security & compliance
 * Route: /security
 */
import React from 'react';

const COMPLIANCE = [
  {
    icon: '🛡️', name: 'HIPAA', status: '✓ COMPLIANT',
    desc: 'Full Business Associate compliance. BAAs signed with every vendor in the supply chain. Annual risk assessments.',
  },
  {
    icon: '🔐', name: 'SOC 2 Type I', status: '✓ CERTIFIED',
    desc: 'Security trust services criteria audit completed. Type II in progress. Continuous monitoring via Vanta.',
  },
  {
    icon: '🌐', name: 'FHIR R4', status: '✓ ONC CERTIFIED',
    desc: 'ONC-certified FHIR R4 API. 21st Century Cures Act compliant. CommonWell and Carequality network connected.',
  },
  {
    icon: '☁️', name: 'AWS GovCloud', status: '✓ DEPLOYED',
    desc: 'Multi-region US GovCloud deployment. FIPS 140-2 key management. AES-256 encryption at rest and in transit.',
  },
];

const FEATURE_CARDS = [
  {
    icon: '🔬', title: 'Penetration Tested',
    body: 'Third-party pen test completed Q1 2026. Zero critical findings. Annual testing schedule. SIEM monitoring 24/7.',
  },
  {
    icon: '⚡', title: 'Change Healthcare Immune',
    body: 'Zero-knowledge architecture has no single honeypot. The February 2024 Change Healthcare breach affected centralized systems. We\'re not one.',
  },
  {
    icon: '👁️', title: 'Patient Audit Trails',
    body: 'Every record access logged to the second. Patients see exactly who viewed what and when. Full revocation rights at any time.',
  },
];

export default function Security(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-security" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Security &amp; Compliance</div>
        <h2 className="rv">Built for the most regulated<br />industry on earth.</h2>
        <p className="sub rv" style={{ marginTop: '12px' }}>
          Zero-knowledge architecture. No single honeypot. Certified, audited, and
          penetration-tested before the first byte of PHI enters the platform.
        </p>

        {/* Compliance grid */}
        <div className="comp-grid rv">
          {COMPLIANCE.map((c) => (
            <div key={c.name} className="comp-card">
              <span className="comp-icon">{c.icon}</span>
              <div className="comp-name">{c.name}</div>
              <div className="comp-desc">{c.desc}</div>
              <div className="comp-status">{c.status}</div>
            </div>
          ))}
        </div>

        {/* Feature cards */}
        <div className="grid3 rv" style={{ gap: '16px', marginTop: '18px' }}>
          {FEATURE_CARDS.map((f) => (
            <div key={f.title} className="card">
              <div style={{ fontSize: '1.5rem', marginBottom: '10px' }}>{f.icon}</div>
              <h3 style={{ marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.7 }}>{f.body}</p>
            </div>
          ))}
        </div>

        {/* Zero-Knowledge Architecture diagram */}
        <div style={{ marginTop: '48px' }} className="rv">
          <div className="lbl" style={{ marginBottom: '20px' }}>Zero-Knowledge Architecture</div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '40px', textAlign: 'center' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px', alignItems: 'center', maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: 'rgba(10,185,147,.08)', border: '1px solid rgba(10,185,147,.2)', borderRadius: 'var(--r)', padding: '14px', fontFamily: 'var(--font-m)', fontSize: '.72rem' }}>
                  Epic · Oracle Cerner<br />athenahealth · MEDITECH<br />+ 122 more EHRs
                </div>
                <div style={{ fontSize: '.68rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>Source Systems</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'linear-gradient(135deg,rgba(10,185,147,.15),rgba(10,185,147,.05))', border: '1px solid rgba(10,185,147,.3)', borderRadius: 'var(--r)', padding: '20px', width: '100%' }}>
                  <div className="logo-hex" style={{ margin: '0 auto 10px' }}>⬡</div>
                  <div style={{ fontFamily: 'var(--font-h)', fontSize: '.9rem', fontWeight: 700, textAlign: 'center' }}>NexusHealth</div>
                  <div style={{ fontSize: '.68rem', color: 'var(--text3)', fontFamily: 'var(--font-m)', textAlign: 'center', marginTop: '4px' }}>
                    Zero-Knowledge Layer<br />FHIR R4 · HL7 · AES-256
                  </div>
                </div>
                <div style={{ fontSize: '.65rem', color: 'var(--teal2)', fontFamily: 'var(--font-m)', background: 'rgba(10,185,147,.08)', padding: '4px 12px', borderRadius: '100px' }}>
                  AWS GovCloud Multi-Region
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: 'rgba(14,165,233,.08)', border: '1px solid rgba(14,165,233,.2)', borderRadius: 'var(--r)', padding: '14px', fontFamily: 'var(--font-m)', fontSize: '.72rem' }}>
                  Patients · Doctors<br />Hospitals · Payers<br />Pharmacies
                </div>
                <div style={{ fontSize: '.68rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>Consumers</div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact CTA */}
        <div style={{ marginTop: '56px', textAlign: 'center', padding: '48px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }} className="rv">
          <div className="lbl" style={{ justifyContent: 'center', marginBottom: '16px' }}>Security Documentation</div>
          <h2 style={{ marginBottom: '12px', fontSize: '1.8rem' }}>Request our full<br />security package</h2>
          <p className="sub" style={{ margin: '0 auto 28px', textAlign: 'center' }}>
            SOC 2 report, pen test summary, HIPAA compliance attestation, disaster recovery runbook, and RTO/RPO commitments available under NDA.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>Request Security Package</button>
            <a href="mailto:security@nexushealth.io" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>security@nexushealth.io ↗</a>
          </div>
        </div>
      </div>
    </div>
  );
}
