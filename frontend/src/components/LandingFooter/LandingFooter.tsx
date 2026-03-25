/**
 * LandingFooter — shared footer markup (migrated from legacy landing page).
 *
 * Note: Some links use window._show(section) which only works on the "/" landing
 * page (where section ids like `sec-patient` exist). On other routes we
 * redirect back to "/" to avoid dead clicks.
 */
import React from 'react';

function showOrRedirect(sectionId: string): void {
  const target = document.getElementById('sec-' + sectionId);
  if (target) {
    window._show?.(sectionId);
    return;
  }
  window.location.href = '/';
}

function stopAnchor(e: React.MouseEvent<HTMLElement>): void {
  e.preventDefault();
  e.stopPropagation();
}

export function LandingFooter(): React.ReactElement {
  return (
    <footer>
      <div className="ctr">
        <div className="ft-grid">
          <div>
            <div className="ft-brand">
              <div
                className="logo-hex"
                style={{ width: 24, height: 24, fontSize: '.75rem' }}
              >
                ⬡
              </div>
              NexusHealth
            </div>

            <p className="ft-desc">
              AI-powered health record interoperability and claims denial recovery. Connecting
              patients to their complete health history. Recovering hospitals' denied
              revenue.
            </p>

            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
              <span className="badge b-green">HIPAA Compliant</span>
              <span className="badge b-teal">SOC 2 Certified</span>
              <span className="badge b-patient">FHIR R4</span>
            </div>
          </div>

          <div>
            <div className="ft-col-t">Patients</div>
            <ul className="ft-ul">
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('patient'); }}>
                  How It Works
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); window._openModal?.('signup'); }}>
                  Get Free Access
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('pricing'); }}>
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('security'); }}>
                  Privacy &amp; Security
                </a>
              </li>
              <li>
                <a href="#" onClick={stopAnchor}>
                  Patient FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="ft-col-t">Hospitals</div>
            <ul className="ft-ul">
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('hospital'); }}>
                  Denial Recovery AI
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('pilots'); }}>
                  Pilot Program
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('investor'); }}>
                  Case Studies
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); window._openModal?.('demo-request'); }}>
                  Request Demo
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('security'); }}>
                  EHR Integration
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="ft-col-t">Company</div>
            <ul className="ft-ul">
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('investor'); }}>
                  Investor Relations
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { stopAnchor(e); showOrRedirect('growth'); }}>
                  Growth Story
                </a>
              </li>
              <li>
                <a href="#" onClick={stopAnchor}>
                  Careers
                </a>
              </li>
              <li>
                <a href="#" onClick={stopAnchor}>
                  Press
                </a>
              </li>
              <li>
                <a href="mailto:contact@nexushealth.io">contact@nexushealth.io</a>
              </li>
            </ul>
          </div>

          <div>
            <div className="ft-col-t">Contact Directory</div>
            <div className="email-dir">
              <a className="email-dir-row" href="mailto:patients@nexushealth.io">
                <span className="email-dir-label">Patients</span>
                <span className="email-dir-addr">patients@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:hospitals@nexushealth.io">
                <span className="email-dir-label">Hospitals</span>
                <span className="email-dir-addr">hospitals@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:pilots@nexushealth.io">
                <span className="email-dir-label">Pilots</span>
                <span className="email-dir-addr">pilots@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:investors@nexushealth.io">
                <span className="email-dir-label">Investors</span>
                <span className="email-dir-addr">investors@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:press@nexushealth.io">
                <span className="email-dir-label">Press</span>
                <span className="email-dir-addr">press@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:legal@nexushealth.io">
                <span className="email-dir-label">Legal</span>
                <span className="email-dir-addr">legal@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:security@nexushealth.io">
                <span className="email-dir-label">Security</span>
                <span className="email-dir-addr">security@nexushealth.io</span>
              </a>
              <a className="email-dir-row" href="mailto:support@nexushealth.io">
                <span className="email-dir-label">Support</span>
                <span className="email-dir-addr">support@nexushealth.io</span>
              </a>
            </div>
          </div>
        </div>

        <div className="ft-bottom">
          <div>
            <div className="ft-copy">© 2026 NexusHealth Inc. · nexushealth.io · All rights reserved</div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '6px', flexWrap: 'wrap' }}>
              <a
                href="/docs/nexushealth-privacy-policy.html"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: '.72rem',
                  color: 'var(--text3)',
                  textDecoration: 'none',
                  transition: 'color .15s',
                }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--teal2)'; }}
                onMouseOut={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text3)'; }}
              >
                Privacy Policy
              </a>
              <a
                href="/docs/nexushealth-terms-of-service.html"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: '.72rem',
                  color: 'var(--text3)',
                  textDecoration: 'none',
                  transition: 'color .15s',
                }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--teal2)'; }}
                onMouseOut={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text3)'; }}
              >
                Terms of Service
              </a>
              <a
                href="/docs/nexushealth-hipaa-baa.html"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: '.72rem',
                  color: 'var(--text3)',
                  textDecoration: 'none',
                  transition: 'color .15s',
                }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--teal2)'; }}
                onMouseOut={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text3)'; }}
              >
                HIPAA BAA Template
              </a>
              <a
                href="mailto:legal@nexushealth.io"
                style={{ fontSize: '.72rem', color: 'var(--text3)', textDecoration: 'none' }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--teal2)'; }}
                onMouseOut={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text3)'; }}
              >
                Legal
              </a>
              <span style={{ fontSize: '.62rem', color: 'var(--text3)' }}>
                All financial figures are projections unless otherwise noted.
              </span>
            </div>
          </div>

          <div className="ft-certs">
            <div className="ft-cert">HIPAA BAA Available</div>
            <div className="ft-cert">SOC 2 Type I ✓</div>
            <div className="ft-cert">FHIR R4 Compliant</div>
            <div className="ft-cert">HL7 v2 + FHIR R4</div>
            <div className="ft-cert">AWS GovCloud</div>
          </div>
        </div>
      </div>
    </footer>
  );
}

