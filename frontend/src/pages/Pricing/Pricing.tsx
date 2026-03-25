/**
 * Pricing page — NexusHealth pricing tiers
 * Route: /pricing
 */
import React from 'react';

export default function Pricing(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-pricing" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Pricing</div>
        <h2 className="rv">
          Simple. Scalable.<br />
          <span className="teal-t">ROI-positive from month one.</span>
        </h2>
        <p className="sub rv" style={{ marginTop: '12px' }}>
          Patients get free access through their hospital. Hospitals recover multiples of their
          investment within the first 90 days.
        </p>

        <div className="price-grid rv">
          {/* Patient Free */}
          <div className="price-card">
            <div className="price-name">Patient Free</div>
            <div className="price-price">$0</div>
            <div className="price-period">forever, via hospital referral</div>
            <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginBottom: '4px' }} onClick={() => openModal('signup')}>
              Get Free Access
            </button>
            <div className="price-div" />
            <ul className="price-ul">
              <li><span className="ck">✓</span> Full health record aggregation</li>
              <li><span className="ck">✓</span> Real-time lab &amp; imaging results</li>
              <li><span className="ck">✓</span> Medication history (all pharmacies)</li>
              <li><span className="ck">✓</span> Access audit trail</li>
              <li><span className="xx">—</span> Prior auth status tracking</li>
              <li><span className="xx">—</span> Secure provider sharing</li>
              <li><span className="xx">—</span> Family accounts</li>
            </ul>
          </div>

          {/* Patient Premium */}
          <div className="price-card feat">
            <div className="price-feat-badge">MOST POPULAR</div>
            <div className="price-name" style={{ marginTop: '14px' }}>Patient Premium</div>
            <div className="price-price" style={{ color: 'var(--teal3)' }}>
              $9<span style={{ fontSize: '1.5rem' }}>.99</span>
            </div>
            <div className="price-period">per month · cancel anytime</div>
            <button className="btn btn-teal" style={{ width: '100%', justifyContent: 'center', marginBottom: '4px' }} onClick={() => openModal('signup')}>
              Start Free 30-Day Trial
            </button>
            <div className="price-div" />
            <ul className="price-ul">
              <li><span className="ck">✓</span> Everything in Free</li>
              <li><span className="ck">✓</span> Prior auth status tracking</li>
              <li><span className="ck">✓</span> Secure one-tap provider sharing</li>
              <li><span className="ck">✓</span> Smart health alerts &amp; reminders</li>
              <li><span className="ck">✓</span> Export complete medical history</li>
              <li><span className="ck">✓</span> Family accounts (up to 5)</li>
              <li><span className="ck">✓</span> DICOM imaging viewer</li>
            </ul>
          </div>

          {/* Hospital Enterprise */}
          <div className="price-card">
            <div className="price-name">Hospital Enterprise</div>
            <div className="price-price">$120<span style={{ fontSize: '1.4rem' }}>K</span></div>
            <div className="price-period">per year · starting ACV · scales with beds</div>
            <button className="btn btn-hospital" style={{ width: '100%', justifyContent: 'center', marginBottom: '4px' }} onClick={() => openModal('demo-request')}>
              Request Pilot Demo
            </button>
            <div className="price-div" />
            <ul className="price-ul">
              <li><span className="ck">✓</span> Denial AI (22% → 9% reduction)</li>
              <li><span className="ck">✓</span> EHR FHIR integration (6–12 wks)</li>
              <li><span className="ck">✓</span> CFO revenue cycle dashboard</li>
              <li><span className="ck">✓</span> Automated appeal generation</li>
              <li><span className="ck">✓</span> Patient app activation (zero CAC)</li>
              <li><span className="ck">✓</span> Dedicated customer success mgr</li>
              <li><span className="ck">✓</span> SLA + HIPAA BAA included</li>
            </ul>
          </div>
        </div>

        {/* CTA Banner */}
        <div
          className="rv"
          style={{
            marginTop: '64px', textAlign: 'center', padding: '60px 40px',
            background: 'linear-gradient(135deg,rgba(10,185,147,.08),var(--bg2))',
            border: '1px solid rgba(10,185,147,.2)', borderRadius: 'var(--r)',
          }}
        >
          <div className="lbl" style={{ justifyContent: 'center', marginBottom: '16px' }}>Get Started Today</div>
          <h2 style={{ marginBottom: '12px' }}>Your records. Your health.<br /><span className="teal-t">Yours.</span></h2>
          <p className="sub" style={{ margin: '0 auto 32px', textAlign: 'center' }}>
            Join thousands of patients getting full visibility into their health data — and the hospitals recovering millions in denied claims.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-teal btn-lg" onClick={() => openModal('signup')}>Get Your Records Free →</button>
            <button className="btn btn-hospital btn-lg" onClick={() => openModal('demo-request')}>Book Hospital Demo</button>
            <a href="mailto:investors@nexushealth.io" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>Investor Inquiries ↗</a>
          </div>
        </div>
      </div>
    </div>
  );
}
