import React from 'react';

function showOrRedirect(sectionId: string): void {
  const target = document.getElementById('sec-' + sectionId);
  if (target) {
    window._show?.(sectionId);
    return;
  }
  window.location.href = '/';
}

function stopAnchor(event: React.MouseEvent<HTMLElement>): void {
  event.preventDefault();
  event.stopPropagation();
}

const linkClass = 'text-[0.85rem] text-text-2 transition hover:text-teal-2';
const metaLinkClass = 'text-[0.72rem] text-text-3 transition hover:text-teal-2';
const badgeClass =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-ui text-[0.7rem] font-medium';

const footerColumns = [
  {
    title: 'Patients',
    links: [
      { label: 'How It Works', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('patient'); } },
      { label: 'Get Free Access', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); window._openModal?.('signup'); } },
      { label: 'Pricing', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('pricing'); } },
      { label: 'Privacy & Security', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('security'); } },
      { label: 'Patient FAQ', onClick: stopAnchor },
    ],
  },
  {
    title: 'Hospitals',
    links: [
      { label: 'Denial Recovery AI', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('hospital'); } },
      { label: 'Pilot Program', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('pilots'); } },
      { label: 'Case Studies', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('investor'); } },
      { label: 'Request Demo', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); window._openModal?.('demo-request'); } },
      { label: 'EHR Integration', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('security'); } },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Investor Relations', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('investor'); } },
      { label: 'Growth Story', onClick: (e: React.MouseEvent<HTMLElement>) => { stopAnchor(e); showOrRedirect('growth'); } },
      { label: 'Careers', onClick: stopAnchor },
      { label: 'Press', onClick: stopAnchor },
      { label: 'contact@nexushealth.io', href: 'mailto:contact@nexushealth.io' },
    ],
  },
] as const;

const contactDirectory = [
  ['Patients', 'patients@nexushealth.io'],
  ['Hospitals', 'hospitals@nexushealth.io'],
  ['Pilots', 'pilots@nexushealth.io'],
  ['Investors', 'investors@nexushealth.io'],
  ['Press', 'press@nexushealth.io'],
  ['Legal', 'legal@nexushealth.io'],
  ['Security', 'security@nexushealth.io'],
  ['Support', 'support@nexushealth.io'],
] as const;

const legalLinks = [
  ['Privacy Policy', '/docs/nexushealth-privacy-policy.html'],
  ['Terms of Service', '/docs/nexushealth-terms-of-service.html'],
  ['HIPAA BAA Template', '/docs/nexushealth-hipaa-baa.html'],
] as const;

export function LandingFooter(): React.ReactElement {
  return (
    <footer className="border-t border-border bg-bg px-4 pb-9 pt-15 sm:px-6 lg:px-12">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-11 grid gap-11 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <div className="mb-2.5 flex items-center gap-2 font-heading text-[1.1rem] font-extrabold">
              <div className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-linear-to-br from-teal to-teal-2 text-xs text-white shadow-[0_0_16px_rgba(10,185,147,0.45)]">
                ⬡
              </div>
              NexusHealth
            </div>

            <p className="max-w-[280px] text-[0.83rem] leading-7 text-text-2">
              AI-powered health record interoperability and claims denial recovery. Connecting
              patients to their complete health history. Recovering hospitals&apos; denied
              revenue.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`${badgeClass} border-green/20 bg-green/10 text-[#6EE7B7]`}>HIPAA Compliant</span>
              <span className={`${badgeClass} border-teal/20 bg-teal/12 text-teal-2`}>SOC 2 Certified</span>
              <span className={`${badgeClass} border-patient/20 bg-patient/10 text-patient-2`}>FHIR R4</span>
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <div className="mb-3.5 font-mono-ui text-[0.68rem] uppercase tracking-[0.1em] text-text-3">
                {column.title}
              </div>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href ?? '#'}
                      className={linkClass}
                      onClick={link.onClick}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <div className="mb-3.5 font-mono-ui text-[0.68rem] uppercase tracking-[0.1em] text-text-3">
              Contact Directory
            </div>
            <div className="flex flex-col gap-1">
              {contactDirectory.map(([label, email]) => (
                <a
                  key={email}
                  className="flex items-center justify-between gap-3 border-b border-border py-1.5 text-text-2 transition hover:text-teal-2"
                  href={`mailto:${email}`}
                >
                  <span className="shrink-0 font-mono-ui text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-text-3">
                    {label}
                  </span>
                  <span className="text-right text-[0.72rem] text-teal-2">{email}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-border pt-6 lg:flex-row lg:items-center">
          <div>
            <div className="font-mono-ui text-[0.75rem] text-text-3">
              © 2026 NexusHealth Inc. · nexushealth.io · All rights reserved
            </div>

            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-2">
              {legalLinks.map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={metaLinkClass}
                >
                  {label}
                </a>
              ))}
              <a href="mailto:legal@nexushealth.io" className={metaLinkClass}>
                Legal
              </a>
              <span className="text-[0.62rem] text-text-3">
                All financial figures are projections unless otherwise noted.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {['HIPAA BAA Available', 'SOC 2 Type I ✓', 'FHIR R4 Compliant', 'HL7 v2 + FHIR R4', 'AWS GovCloud'].map(
              (item) => (
                <div
                  key={item}
                  className="rounded-full border border-border bg-bg-2 px-2.5 py-1 font-mono-ui text-[0.65rem] text-text-3"
                >
                  {item}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
