import React, { useRef, useState } from 'react';
import { LandingFooter } from '../LandingFooter/LandingFooter';
import { Navbar } from '../Navbar/Navbar';
import { Modal } from '../../ui/Modal/Modal';

const SIGNUP_HOSPITAL_OPTIONS = [
  'Fisher-Titus Medical Center',
  'Luminis Health DCCMC',
  'Pioneers Memorial Healthcare',
  'OSS Health',
  'Uintah Basin Healthcare',
  'Other',
] as const;

const HOS_OPTIONS = [
  'Fisher-Titus Medical Center',
  'Luminis Health DCCMC',
  'Pioneers Memorial Healthcare',
  'OSS Health',
  'Uintah Basin Healthcare',
] as const;

const DEMO_ROLES = ['CFO', 'CIO / CDIO', 'CMO', 'Revenue Cycle Director', 'IT Director', 'CEO'] as const;
const DEMO_EHRS = [
  'Oracle Cerner Millennium',
  'Oracle Cerner CommunityWorks',
  'Epic',
  'athenahealth',
  'MEDITECH Expanse',
  'Other',
] as const;

const formGroupClass = 'mb-4';
const formLabelClass =
  'mb-[7px] block font-mono-ui text-[0.75rem] font-medium tracking-[0.04em] text-text-2';
const inputClass =
  'w-full rounded-soft border border-border-2 bg-bg-3 px-[15px] py-[11px] text-[0.88rem] text-text outline-none transition placeholder:text-text-3 focus:border-teal focus:ring-4 focus:ring-teal/10';
const submitBaseClass =
  'w-full rounded-soft px-[13px] py-[13px] font-heading text-[0.95rem] font-bold text-white transition';

function SignupModalBody(): React.ReactElement {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [hospital, setHospital] = useState('');
  const submitRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <h2 className="mb-2">Get Your Health Records</h2>
      <p className="mb-6 text-sm text-text-2">
        Free forever via hospital referral. Connect all your providers in minutes.
      </p>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Full Name</label>
        <input className={inputClass} placeholder="Sarah Chen" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Email Address</label>
        <input
          className={inputClass}
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Date of Birth</label>
        <input className={inputClass} type="date" />
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Primary Hospital</label>
        <select className={inputClass} value={hospital} onChange={(e) => setHospital(e.target.value)}>
          <option value="">Select your hospital...</option>
          {SIGNUP_HOSPITAL_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <button
        ref={submitRef}
        type="button"
        className={`${submitBaseClass} bg-teal hover:bg-teal-2`}
        onClick={() =>
          window._submitContact?.(
            {
              name,
              email,
              hospital,
              source: 'signup',
              message: 'Patient signup request',
            },
            submitRef.current
          )
        }
      >
        Create Free Account →
      </button>
      <p className="mt-2.5 text-center text-[0.68rem] text-text-3">
        HIPAA-compliant · Your data is never sold · Cancel anytime
      </p>
    </>
  );
}

function DemoRequestModalBody(): React.ReactElement {
  const [hospitalName, setHospitalName] = useState('');
  const [role, setRole] = useState<(typeof DEMO_ROLES)[number]>(DEMO_ROLES[0]);
  const [ehr, setEhr] = useState<(typeof DEMO_EHRS)[number]>(DEMO_EHRS[0]);
  const [email, setEmail] = useState('');
  const submitRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <h2 className="mb-2">Request Pilot / Demo</h2>
      <p className="mb-4 text-sm text-text-2">
        We&apos;ll build a custom denial recovery ROI model for your hospital before you sign anything.
      </p>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Hospital Name</label>
        <input
          className={inputClass}
          placeholder="Your Hospital / Health System"
          value={hospitalName}
          onChange={(e) => setHospitalName(e.target.value)}
        />
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Your Role</label>
        <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value as (typeof DEMO_ROLES)[number])}>
          {DEMO_ROLES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>EHR System</label>
        <select className={inputClass} value={ehr} onChange={(e) => setEhr(e.target.value as (typeof DEMO_EHRS)[number])}>
          {DEMO_EHRS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className={formGroupClass}>
        <label className={formLabelClass}>Work Email</label>
        <input
          className={inputClass}
          type="email"
          placeholder="you@hospital.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button
        ref={submitRef}
        type="button"
        className={`${submitBaseClass} bg-teal hover:bg-teal-2`}
        onClick={() =>
          window._submitContact?.(
            {
              hospital: hospitalName,
              role,
              email,
              message: `EHR: ${ehr}`,
              source: 'demo-request',
            },
            submitRef.current
          )
        }
      >
        Get My Custom ROI Model →
      </button>
    </>
  );
}

function DemoVideoModalBody(): React.ReactElement {
  return (
    <div className="relative h-0 pb-[56.25%]">
      <iframe
        className="absolute inset-0 h-full w-full rounded-lg border-0"
        src="about:blank"
        title="NexusHealth Demo Video"
      />
    </div>
  );
}

export type AppShellModalId =
  | 'signup'
  | 'demo-request'
  | 'demo'
  | 'patient-login'
  | 'hospital-login';

export interface AppShellProps {
  children?: React.ReactNode;
  modals?: Partial<Record<AppShellModalId, React.ReactNode>>;
}

export function AppShell({ children, modals }: AppShellProps): React.ReactElement {
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const closeModal = () => setActiveModalId(null);

  const renderModalContent = (): React.ReactNode => {
    if (!activeModalId) return null;

    const id = activeModalId as AppShellModalId;
    const custom = modals?.[id];
    if (custom !== undefined) return custom;

    if (activeModalId === 'patient-login') {
      return (
        <>
          <h2 className="mb-2 text-patient-2">Patient Portal</h2>
          <p className="mb-6 text-sm text-text-2">Access your unified health records.</p>
          <div className={formGroupClass}>
            <label className={formLabelClass}>Email</label>
            <input className={inputClass} type="email" placeholder="you@email.com" />
          </div>
          <div className={formGroupClass}>
            <label className={formLabelClass}>Password</label>
            <input className={inputClass} type="password" placeholder="••••••••••" />
          </div>
          <button
            className={`${submitBaseClass} bg-patient hover:bg-patient-2`}
            onClick={() => {
              closeModal();
              window._toast?.('success', 'Welcome back!', 'Loading your health records...');
            }}
          >
            Sign In →
          </button>
        </>
      );
    }

    if (activeModalId === 'hospital-login') {
      return (
        <>
          <h2 className="mb-2 text-hospital-2">Hospital Portal</h2>
          <p className="mb-6 text-sm text-text-2">Access your denial management dashboard.</p>
          <div className={formGroupClass}>
            <label className={formLabelClass}>Hospital</label>
            <select className={inputClass} defaultValue={HOS_OPTIONS[0]}>
              {HOS_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className={formGroupClass}>
            <label className={formLabelClass}>Work Email</label>
            <input className={inputClass} type="email" placeholder="you@hospital.org" />
          </div>
          <div className={formGroupClass}>
            <label className={formLabelClass}>Password</label>
            <input className={inputClass} type="password" placeholder="••••••••••" />
          </div>
          <button className={`${submitBaseClass} bg-hospital hover:bg-hospital-2`} onClick={closeModal}>
            Access Dashboard →
          </button>
        </>
      );
    }

    switch (activeModalId) {
      case 'signup':
        return <SignupModalBody />;
      case 'demo-request':
        return <DemoRequestModalBody />;
      case 'demo':
        return <DemoVideoModalBody />;
      default:
        return <p>Content for {activeModalId}</p>;
    }
  };

  window._toggleTheme = () => {
    const root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };

  window._toast = (type: string, title: string, message: string) => {
    const icons: Record<string, string> = { success: '✓', error: '✕', warn: '!', info: 'i' };
    const container = document.getElementById('toast-ct');
    if (!container) return;

    const toast = document.createElement('button');
    toast.type = 'button';
    toast.className =
      'pointer-events-auto flex min-w-[270px] translate-x-0 items-start gap-3 rounded-soft border border-border-2 bg-bg-2 px-4 py-3 text-left text-[0.85rem] shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition duration-300 max-md:min-w-0';
    toast.innerHTML = `
      <span class="mt-0.5 shrink-0 text-[1.1rem]">${icons[type] || '+'}</span>
      <span class="flex-1">
        <span class="block text-[0.85rem] font-semibold text-text">${title}</span>
        <span class="mt-0.5 block text-[0.72rem] text-text-2">${message}</span>
      </span>
    `;

    const dismiss = () => {
      toast.classList.add('translate-x-9', 'opacity-0');
      window.setTimeout(() => toast.remove(), 300);
    };

    toast.addEventListener('click', dismiss);
    container.appendChild(toast);
    window.setTimeout(dismiss, 3800);
  };

  window._show = (section: string, button?: Element | null) => {
    document.querySelectorAll('.sec').forEach((node) => node.classList.remove('active'));
    const target = document.getElementById('sec-' + section);
    if (target) target.classList.add('active');

    document.querySelectorAll('[data-nav-pill]').forEach((node) => {
      node.classList.remove('bg-[var(--teal-dim)]', 'text-teal-2');
    });

    if (button instanceof HTMLElement && button.dataset.navPill !== undefined) {
      button.classList.add('bg-[var(--teal-dim)]', 'text-teal-2');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window._openModal = (id: string) => {
    setActiveModalId(id);
    document.body.style.overflow = 'hidden';
  };

  window._closeModal = () => {
    setActiveModalId(null);
    document.body.style.overflow = '';
  };

  window._toggleMobileMenu = () => {
    const menu = document.getElementById('mobile-nav');
    const backdrop = document.getElementById('mnav-backdrop');
    if (!menu || !backdrop) return;

    const isOpen = menu.classList.contains('translate-x-0');
    menu.classList.toggle('translate-x-full', isOpen);
    menu.classList.toggle('translate-x-0', !isOpen);
    backdrop.classList.toggle('pointer-events-none', isOpen);
    backdrop.classList.toggle('opacity-0', isOpen);
    backdrop.classList.toggle('pointer-events-auto', !isOpen);
    backdrop.classList.toggle('opacity-100', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
  };

  window._closeMobileMenu = () => {
    const menu = document.getElementById('mobile-nav');
    const backdrop = document.getElementById('mnav-backdrop');
    if (!menu || !backdrop) return;

    menu.classList.remove('translate-x-0');
    menu.classList.add('translate-x-full');
    backdrop.classList.remove('pointer-events-auto', 'opacity-100');
    backdrop.classList.add('pointer-events-none', 'opacity-0');
    document.body.style.overflow = '';
  };

  return (
    <>
      <div
        id="toast-ct"
        className="pointer-events-none fixed bottom-[88px] left-7 z-[9000] flex flex-col gap-[9px] max-md:left-3 max-md:right-3 max-md:bottom-20"
      />

      <div id="float-cta" className="fixed bottom-7 left-7 z-[500] max-[480px]:bottom-3.5 max-[480px]:left-3">
        <button
          className="relative flex h-12 items-center gap-2 rounded-full bg-teal pl-[18px] pr-[22px] font-heading text-[15px] font-bold text-white shadow-[0_4px_24px_rgba(10,185,147,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(10,185,147,0.55)]"
          onClick={() => window._openModal?.('demo-request')}
        >
          <span className="absolute -right-[3px] -top-[3px] h-3 w-3 rounded-full bg-green">
            <span className="absolute inset-[-4px] animate-ping rounded-full border-2 border-green" />
          </span>
          Book a Demo
        </button>
      </div>

      <Modal open={Boolean(activeModalId)} onClose={() => window._closeModal?.()}>
        {renderModalContent()}
      </Modal>

      <Navbar />
      {children}
      <LandingFooter />
    </>
  );
}
