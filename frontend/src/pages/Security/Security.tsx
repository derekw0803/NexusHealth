/**
 * Security page - NexusHealth security & compliance
 * Route: /security
 */
import React from 'react';

const COMPLIANCE = [
  {
    icon: 'Shield',
    name: 'HIPAA',
    status: 'Compliant',
    desc: 'Full Business Associate compliance. BAAs signed with every vendor in the supply chain. Annual risk assessments.',
  },
  {
    icon: 'Lock',
    name: 'SOC 2 Type I',
    status: 'Certified',
    desc: 'Security trust services criteria audit completed. Type II in progress. Continuous monitoring via Vanta.',
  },
  {
    icon: 'Globe',
    name: 'FHIR R4',
    status: 'ONC Certified',
    desc: 'ONC-certified FHIR R4 API. 21st Century Cures Act compliant. CommonWell and Carequality network connected.',
  },
  {
    icon: 'Cloud',
    name: 'AWS GovCloud',
    status: 'Deployed',
    desc: 'Multi-region US GovCloud deployment. FIPS 140-2 key management. AES-256 encryption at rest and in transit.',
  },
] as const;

const FEATURE_CARDS = [
  {
    icon: 'Testing',
    title: 'Penetration Tested',
    body: 'Third-party pen test completed Q1 2026. Zero critical findings. Annual testing schedule. SIEM monitoring 24/7.',
  },
  {
    icon: 'Resilient',
    title: 'Change Healthcare Immune',
    body: "Zero-knowledge architecture has no single honeypot. The February 2024 Change Healthcare breach affected centralized systems. We're not one.",
  },
  {
    icon: 'Audit',
    title: 'Patient Audit Trails',
    body: 'Every record access logged to the second. Patients see exactly who viewed what and when. Full revocation rights at any time.',
  },
] as const;

export default function Security(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-security" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Security &amp; Compliance</div>
        <h2 className="rv">
          Built for the most regulated
          <br />
          industry on earth.
        </h2>
        <p className="sub rv mt-3">
          Zero-knowledge architecture. No single honeypot. Certified, audited, and
          penetration-tested before the first byte of PHI enters the platform.
        </p>

        <div className="rv mt-10 grid grid-cols-4 gap-[14px] max-[1100px]:grid-cols-2 max-md:grid-cols-1">
          {COMPLIANCE.map((item) => (
            <div
              key={item.name}
              className="rounded-card border border-border bg-bg-2 px-5 py-[26px] text-center transition hover:-translate-y-[3px] hover:border-teal/25"
            >
              <span className="mb-[11px] block text-[1.9rem]">{item.icon}</span>
              <div className="mb-[5px] font-heading text-[0.95rem] font-bold">{item.name}</div>
              <div className="mb-3 text-[0.75rem] leading-[1.6] text-text-2">{item.desc}</div>
              <div className="inline-flex rounded-full border border-teal/20 bg-teal/10 px-2.5 py-[3px] font-mono-ui text-[0.67rem] text-teal-2">
                {item.status}
              </div>
            </div>
          ))}
        </div>

        <div className="grid3 rv mt-[18px]" style={{ gap: '16px' }}>
          {FEATURE_CARDS.map((item) => (
            <div key={item.title} className="card">
              <div className="mb-2.5 text-[1.5rem]">{item.icon}</div>
              <h3 className="mb-2">{item.title}</h3>
              <p className="text-[0.85rem] leading-[1.7] text-text-2">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="rv mt-12">
          <div className="lbl mb-5">Zero-Knowledge Architecture</div>
          <div className="rounded-card border border-border bg-bg-2 p-10 text-center">
            <div className="mx-auto grid max-w-[800px] grid-cols-3 items-center gap-6 max-md:grid-cols-1">
              <div className="flex flex-col gap-2.5">
                <div className="rounded-card border border-teal/20 bg-teal/8 p-[14px] font-mono-ui text-[0.72rem]">
                  Epic · Oracle Cerner
                  <br />
                  athenahealth · MEDITECH
                  <br />+ 122 more EHRs
                </div>
                <div className="font-mono-ui text-[0.68rem] text-text-3">Source Systems</div>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="w-full rounded-card border border-teal/30 bg-[linear-gradient(135deg,rgba(10,185,147,.15),rgba(10,185,147,.05))] p-5">
                  <div className="logo-hex mx-auto mb-2.5">[]</div>
                  <div className="text-center font-heading text-[0.9rem] font-bold">NexusHealth</div>
                  <div className="mt-1 text-center font-mono-ui text-[0.68rem] text-text-3">
                    Zero-Knowledge Layer
                    <br />
                    FHIR R4 · HL7 · AES-256
                  </div>
                </div>
                <div className="rounded-full bg-teal/8 px-3 py-1 font-mono-ui text-[0.65rem] text-teal-2">
                  AWS GovCloud Multi-Region
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="rounded-card border border-patient/20 bg-patient/8 p-[14px] font-mono-ui text-[0.72rem]">
                  Patients · Doctors
                  <br />
                  Hospitals · Payers
                  <br />
                  Pharmacies
                </div>
                <div className="font-mono-ui text-[0.68rem] text-text-3">Consumers</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rv mt-14 rounded-card border border-border bg-bg-2 p-12 text-center">
          <div className="lbl mb-4 justify-center">Security Documentation</div>
          <h2 className="mb-3 text-[1.8rem]">
            Request our full
            <br />
            security package
          </h2>
          <p className="sub mx-auto mb-7 text-center">
            SOC 2 report, pen test summary, HIPAA compliance attestation, disaster recovery runbook, and RTO/RPO commitments available under NDA.
          </p>
          <div className="flex flex-wrap justify-center gap-[14px]">
            <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>
              Request Security Package
            </button>
            <a href="mailto:security@nexushealth.io" className="btn btn-ghost btn-lg no-underline">
              security@nexushealth.io {'->'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
