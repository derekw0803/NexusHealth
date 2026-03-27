/**
 * Pricing page - NexusHealth pricing tiers
 * Route: /pricing
 */
import React from 'react';

const FREE_FEATURES = [
  ['check', 'Full health record aggregation'],
  ['check', 'Real-time lab & imaging results'],
  ['check', 'Medication history (all pharmacies)'],
  ['check', 'Access audit trail'],
  ['dash', 'Prior auth status tracking'],
  ['dash', 'Secure provider sharing'],
  ['dash', 'Family accounts'],
] as const;

const PREMIUM_FEATURES = [
  'Everything in Free',
  'Prior auth status tracking',
  'Secure one-tap provider sharing',
  'Smart health alerts & reminders',
  'Export complete medical history',
  'Family accounts (up to 5)',
  'DICOM imaging viewer',
] as const;

const HOSPITAL_FEATURES = [
  'Denial AI (22% -> 9% reduction)',
  'EHR FHIR integration (6-12 wks)',
  'CFO revenue cycle dashboard',
  'Automated appeal generation',
  'Patient app activation (zero CAC)',
  'Dedicated customer success mgr',
  'SLA + HIPAA BAA included',
] as const;

function FeatureListItem({
  kind,
  children,
}: {
  kind: 'check' | 'dash';
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <li className="mb-2.5 flex items-center gap-[9px] text-[0.85rem] text-text-2">
      <span className={kind === 'check' ? 'text-[0.75rem] text-green' : 'text-[0.75rem] text-text-3'}>
        {kind === 'check' ? '✓' : '-'}
      </span>
      {children}
    </li>
  );
}

export default function Pricing(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-pricing" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Pricing</div>
        <h2 className="rv">
          Simple. Scalable.
          <br />
          <span className="teal-t">ROI-positive from month one.</span>
        </h2>
        <p className="sub rv mt-3">
          Patients get free access through their hospital. Hospitals recover multiples of their
          investment within the first 90 days.
        </p>

        <div className="rv mt-12 grid grid-cols-3 gap-[18px] max-md:grid-cols-1">
          <div className="relative overflow-hidden rounded-card border border-border bg-bg-2 p-8 transition hover:-translate-y-[5px] hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
            <div className="mb-3.5 font-mono-ui text-[0.75rem] uppercase tracking-[0.1em] text-text-3">Patient Free</div>
            <div className="mb-[5px] font-heading text-[3rem] font-extrabold leading-none tracking-[-0.04em]">$0</div>
            <div className="mb-6 text-[0.8rem] text-text-3">forever, via hospital referral</div>
            <button className="btn btn-ghost mb-1 flex w-full justify-center" onClick={() => openModal('signup')}>
              Get Free Access
            </button>
            <div className="my-5 h-px bg-border" />
            <ul className="mb-7 list-none">
              {FREE_FEATURES.map(([kind, label]) => (
                <FeatureListItem key={label} kind={kind}>
                  {label}
                </FeatureListItem>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-card border border-teal/40 bg-[linear-gradient(160deg,rgba(10,185,147,.07),var(--bg2))] p-8 transition hover:-translate-y-[5px] hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
            <div className="absolute top-[-1px] left-1/2 -translate-x-1/2 rounded-b-[8px] bg-teal px-[14px] py-1 font-mono-ui text-[0.62rem] tracking-[0.06em] text-white">
              MOST POPULAR
            </div>
            <div className="mt-[14px] mb-3.5 font-mono-ui text-[0.75rem] uppercase tracking-[0.1em] text-text-3">Patient Premium</div>
            <div className="mb-[5px] font-heading text-[3rem] font-extrabold leading-none tracking-[-0.04em] text-teal-3">
              $9<span className="text-[1.5rem]">.99</span>
            </div>
            <div className="mb-6 text-[0.8rem] text-text-3">per month · cancel anytime</div>
            <button className="btn btn-teal mb-1 flex w-full justify-center" onClick={() => openModal('signup')}>
              Start Free 30-Day Trial
            </button>
            <div className="my-5 h-px bg-border" />
            <ul className="mb-7 list-none">
              {PREMIUM_FEATURES.map((label) => (
                <FeatureListItem key={label} kind="check">
                  {label}
                </FeatureListItem>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-card border border-border bg-bg-2 p-8 transition hover:-translate-y-[5px] hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
            <div className="mb-3.5 font-mono-ui text-[0.75rem] uppercase tracking-[0.1em] text-text-3">Hospital Enterprise</div>
            <div className="mb-[5px] font-heading text-[3rem] font-extrabold leading-none tracking-[-0.04em]">
              $120<span className="text-[1.4rem]">K</span>
            </div>
            <div className="mb-6 text-[0.8rem] text-text-3">per year · starting ACV · scales with beds</div>
            <button className="btn btn-hospital mb-1 flex w-full justify-center" onClick={() => openModal('demo-request')}>
              Request Pilot Demo
            </button>
            <div className="my-5 h-px bg-border" />
            <ul className="mb-7 list-none">
              {HOSPITAL_FEATURES.map((label) => (
                <FeatureListItem key={label} kind="check">
                  {label}
                </FeatureListItem>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="rv mt-16 rounded-card border border-teal/20 bg-[linear-gradient(135deg,rgba(10,185,147,.08),var(--bg2))] px-10 py-[60px] text-center"
        >
          <div className="lbl mb-4 justify-center">Get Started Today</div>
          <h2 className="mb-3">
            Your records. Your health.
            <br />
            <span className="teal-t">Yours.</span>
          </h2>
          <p className="sub mx-auto mb-8 text-center">
            Join thousands of patients getting full visibility into their health data - and the hospitals recovering millions in denied claims.
          </p>
          <div className="flex flex-wrap justify-center gap-[14px]">
            <button className="btn btn-teal btn-lg" onClick={() => openModal('signup')}>
              Get Your Records Free {'->'}
            </button>
            <button className="btn btn-hospital btn-lg" onClick={() => openModal('demo-request')}>
              Book Hospital Demo
            </button>
            <a href="mailto:investors@nexushealth.io" className="btn btn-ghost btn-lg no-underline">
              Investor Inquiries {'->'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
