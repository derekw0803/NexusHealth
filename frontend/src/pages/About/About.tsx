/**
 * About page - NexusHealth company, mission, and team
 * Route: /about
 */
import React from 'react';

const REG_EVENTS = [
  {
    yr: '2016',
    kind: 'done',
    icon: 'OK',
    title: '21st Century Cures Act signed',
    body: 'Mandated information blocking prohibition and FHIR-based API access for EHR vendors.',
  },
  {
    yr: '2020',
    kind: 'done',
    icon: 'OK',
    title: 'ONC Final Rule published',
    body: 'Required all certified EHRs to provide FHIR R4 APIs to patients and authorized third parties.',
  },
  {
    yr: 'APRIL 2021',
    kind: 'done',
    icon: 'OK',
    title: 'Information Blocking takes effect',
    body: 'Penalties for obstructing patient record access. EHRs legally required to open APIs by deadline.',
  },
  {
    yr: 'JAN 2023',
    kind: 'done',
    icon: 'OK',
    title: 'FHIR R4 compliance deadline',
    body: 'All certified EHRs must support FHIR R4 SMART on FHIR 2.0. Cross-system access legally guaranteed.',
  },
  {
    yr: 'FEB 2024',
    kind: 'done',
    icon: 'OK',
    title: 'Change Healthcare breach',
    body: 'Centralized health data infrastructure fails. $22B impact. 190M patient records compromised. Distributed architecture mandate becomes obvious.',
  },
  {
    yr: 'NOW',
    kind: 'now',
    icon: 'NOW',
    title: 'NexusHealth launches',
    body: 'The first FHIR-native, zero-knowledge network layer built on top of the mandatory API infrastructure - combining denied revenue recovery with patient record FHIA.',
  },
] as const;

const VALUES = [
  {
    icon: 'Precision',
    title: 'Data Precision',
    body: 'Every claim, every record, every transaction - verifiable, auditable, and correct. We never round up or hedge our numbers.',
  },
  {
    icon: 'Urgency',
    title: 'Urgency as a Feature',
    body: 'The cost of inaction is calculable - and specific. We build software that communicates that reality and acts on it faster than any human workflow.',
  },
  {
    icon: 'Privacy',
    title: 'Privacy-First Architecture',
    body: "We store nothing we don't have to. We encrypt everything we do store. Patients can revoke access to any record, from any provider, at any time.",
  },
  {
    icon: 'Alignment',
    title: 'Align with Hospitals, Not Against Them',
    body: "We are infrastructure. We're not replacing hospital revenue cycle teams - we're giving them a superpower. When the hospital wins, we win.",
  },
  {
    icon: 'Regulation',
    title: 'Regulatory Respect',
    body: "We built on top of federally mandated infrastructure. We don't lobby for exceptions. HIPAA, FHIR, SOC 2 - these are features, not compliance burdens.",
  },
  {
    icon: 'Patients',
    title: 'Patient-First, Always',
    body: "A free patient tier isn't charity - it's architecture. Patient data completeness is what makes hospital denial recovery 79% accurate instead of 37%.",
  },
] as const;

const TEAM = [
  {
    initials: 'D',
    name: 'David W.',
    role: 'CEO & CO-FOUNDER',
    bio: 'Built and sold two SaaS companies. Former EHR implementation consultant - watched denial management fail up close at 12 hospitals over 8 years.',
  },
  {
    initials: 'M',
    name: 'Dr. Maya P., MD',
    role: 'CMO & CO-FOUNDER',
    bio: 'Pulmonologist. Spent 11 years watching prior auth denials hurt patient outcomes. Designed the clinical validation framework that drives 79% appeal win rates.',
  },
  {
    initials: 'J',
    name: 'James R.',
    role: 'CTO & CO-FOUNDER',
    bio: '10 years in healthcare SaaS. Built FHIR R4 integrations at Epic App Orchard and Cerner Open Developer Experience before both were mandated.',
  },
  {
    initials: 'S',
    name: 'Sarah T., CPA',
    role: 'CFO',
    bio: 'Former VP Revenue Cycle at a 400-bed IDN. Oversaw $240M in annual claims. Designed the NexusHealth pricing model based on firsthand CFO psychology.',
  },
] as const;

function timelineDotClass(kind: 'done' | 'now'): string {
  if (kind === 'done') {
    return 'bg-[linear-gradient(135deg,var(--teal),var(--teal2))] text-white shadow-[0_0_16px_rgba(10,185,147,.4)]';
  }
  return 'border-2 border-teal-2 bg-bg-2 text-teal-2 shadow-[0_0_20px_rgba(10,185,147,.25)]';
}

export default function About(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-about" className="sec active">
      <div className="ctr">
        <div className="lbl rv">About NexusHealth</div>
        <h2 className="rv">
          We built the thing
          <br />
          <span className="teal-t">that should not exist yet.</span>
        </h2>
        <p className="sub rv mt-3">
          The health data layer. The denied-revenue recovery engine. The patient records system that
          hospital IT departments said was technically impossible - until federal law made it mandatory.
        </p>

        <div className="rv relative mt-12 overflow-hidden rounded-card border border-teal/14 bg-[linear-gradient(160deg,rgba(10,185,147,.07),rgba(14,165,233,.04),var(--bg))] px-14 py-16 max-[900px]:px-5 max-[900px]:py-9">
          <div className="pointer-events-none absolute top-[-80px] right-[-80px] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(10,185,147,.12),transparent_70%)]" />
          <div className="relative mb-5 max-w-[820px] font-heading text-[clamp(1.4rem,3vw,2.2rem)] font-extrabold leading-[1.25] tracking-[-0.03em]">
            &quot;<span className="text-teal-3">The American healthcare system spends $89 billion losing money</span> that it already earned, on claims that are legally, medically, and procedurally recoverable - and not one of the major EHR vendors is structurally permitted to fix it.&quot;
          </div>
          <div className="relative font-mono-ui text-[0.82rem] text-text-3">- The founding insight, 2025</div>
        </div>

        <div className="mt-10">
          <div className="lbl rv">The Problems We Solve</div>
        </div>
        <div className="rv mt-12 grid grid-cols-2 gap-[2px] overflow-hidden rounded-card bg-border max-[900px]:grid-cols-1">
          <div className="bg-[linear-gradient(160deg,#070F1A,#0A1828)] px-11 py-12 max-[900px]:px-7 max-[900px]:py-9">
            <div className="mb-5 flex items-center gap-2 font-mono-ui text-[0.65rem] uppercase tracking-[0.12em] text-patient-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-patient/20 text-[0.7rem]">P</span>
              Patient Problem
            </div>
            <div className="mb-4 font-heading text-[1.5rem] font-extrabold leading-[1.2] tracking-[-0.03em] text-patient-2">
              Your health data is
              <br />
              scattered across 12 systems
              <br />
              and nobody can see it all.
            </div>
            <div className="mt-7 flex flex-col gap-4">
              <div className="flex items-start gap-[14px]">
                <div className="min-w-20 shrink-0 font-heading text-[1.6rem] font-extrabold leading-none tracking-[-0.04em] text-patient-2">93M</div>
                <div className="pt-0.5 text-[0.82rem] leading-[1.65] text-white/52">
                  US patients affected by prior authorization denials every year - often because one doctor cannot see another&apos;s records
                </div>
              </div>
              <div className="flex items-start gap-[14px]">
                <div className="min-w-20 shrink-0 font-heading text-[1.6rem] font-extrabold leading-none tracking-[-0.04em] text-patient-2">4.1x</div>
                <div className="pt-0.5 text-[0.82rem] leading-[1.65] text-white/52">
                  NexusHealth patients open their health app 4.1x per week vs the 0.3x average for any health app
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[linear-gradient(160deg,#0E0720,#180B38)] px-11 py-12 max-[900px]:px-7 max-[900px]:py-9">
            <div className="mb-5 flex items-center gap-2 font-mono-ui text-[0.65rem] uppercase tracking-[0.12em] text-hospital-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-hospital/20 text-[0.7rem]">H</span>
              Hospital Problem
            </div>
            <div className="mb-4 font-heading text-[1.5rem] font-extrabold leading-[1.2] tracking-[-0.03em] text-hospital-2">
              $89B in recoverable
              <br />
              denied revenue gets
              <br />
              written off every year.
            </div>
            <div className="mt-7 flex flex-col gap-4">
              <div className="flex items-start gap-[14px]">
                <div className="min-w-20 shrink-0 font-heading text-[1.6rem] font-extrabold leading-none tracking-[-0.04em] text-hospital-2">22%</div>
                <div className="pt-0.5 text-[0.82rem] leading-[1.65] text-white/52">
                  Average hospital claim denial rate. Every 1% reduction is $1M+ per 100-bed facility per year in recovered revenue
                </div>
              </div>
              <div className="flex items-start gap-[14px]">
                <div className="min-w-20 shrink-0 font-heading text-[1.6rem] font-extrabold leading-none tracking-[-0.04em] text-hospital-2">79%</div>
                <div className="pt-0.5 text-[0.82rem] leading-[1.65] text-white/52">
                  NexusHealth appeal win rate vs 37% industry average - driven by complete cross-system patient documentation
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14">
          <div className="lbl rv">Why Now</div>
          <h2 className="rv mb-2">
            Regulatory mandate created
            <br />
            <span className="teal-t">our infrastructure, free.</span>
          </h2>
          <p className="sub rv mb-0">
            We did not need to negotiate data access. Federal law required EHRs to open FHIR R4 APIs.
            We built on top of that mandate.
          </p>
        </div>
        <div className="relative mt-12">
          <div className="absolute top-0 bottom-0 left-5 w-px bg-[linear-gradient(180deg,var(--teal),rgba(10,185,147,.08))]" />
          {REG_EVENTS.map((event) => (
            <div key={event.yr} className="mb-8 grid grid-cols-[42px_1fr] items-start gap-5">
              <div className={`relative z-[1] flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full font-mono-ui text-[0.7rem] font-bold ${timelineDotClass(event.kind)}`}>
                {event.icon}
              </div>
              <div>
                <div className="mb-1 font-mono-ui text-[0.65rem] uppercase tracking-[0.1em] text-teal-2">{event.yr}</div>
                <div className="mb-1.5 font-heading text-base font-bold">{event.title}</div>
                <div className="text-[0.82rem] leading-[1.7] text-text-2">{event.body}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <div className="lbl rv">Our Values</div>
          <h2 className="rv mb-10">
            What we believe about
            <br />
            <span className="teal-t">how this gets built right</span>
          </h2>
        </div>
        <div className="rv mt-10 grid grid-cols-3 gap-4 max-[768px]:grid-cols-1">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-card border border-border bg-bg-2 p-7 transition hover:-translate-y-[3px] hover:border-teal/25">
              <span className="mb-[14px] block text-[1.8rem]">{value.icon}</span>
              <div className="mb-2 font-heading text-base font-bold">{value.title}</div>
              <div className="text-[0.82rem] leading-[1.75] text-text-2">{value.body}</div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <div className="lbl rv">The Team</div>
          <h2 className="rv mb-10">
            People who have lived
            <br />
            <span className="teal-t">inside the problem.</span>
          </h2>
        </div>
        <div className="rv mt-10 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {TEAM.map((member) => (
            <div key={member.name} className="rounded-card border border-border bg-bg-2 p-6 text-center transition hover:-translate-y-[3px] hover:border-teal/20">
              <div className="mx-auto mb-[14px] flex h-16 w-16 items-center justify-center rounded-full border-2 border-border-2 bg-teal-dim font-heading text-[1.3rem] font-extrabold text-teal-3">
                {member.initials}
              </div>
              <div className="mb-[3px] font-heading text-[0.95rem] font-bold">{member.name}</div>
              <div className="mb-2 font-mono-ui text-[0.72rem] tracking-[0.04em] text-teal-2">{member.role}</div>
              <div className="text-[0.76rem] leading-[1.65] text-text-2">{member.bio}</div>
            </div>
          ))}
        </div>

        <div className="rv mt-16 rounded-card border border-border bg-bg-2 p-12 text-center">
          <div className="lbl mb-4 justify-center">Join the Mission</div>
          <h2 className="mb-3 text-[1.8rem]">
            We are building the infrastructure
            <br />
            healthcare was promised.
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-[14px]">
            <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>
              Work With Us
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => openModal('investor-nda')}>
              Investor Inquiries
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
