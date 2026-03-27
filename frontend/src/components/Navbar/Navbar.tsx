import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';

const DESKTOP_PILLS = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'patient', label: 'Patients', href: '/patients' },
  { id: 'hospital', label: 'Hospitals', href: '/hospitals' },
  { id: 'pilots', label: 'Pilot Program', href: '/pilot-program' },
  { id: 'roi', label: 'ROI Calculator', href: '/roi-calculator' },
  { id: 'growth', label: 'Growth & Revenue', href: '/growth-and-revenue' },
  { id: 'investor', label: 'Investors', href: '/investor' },
  { id: 'outreach', label: 'Outreach', href: '/contact' },
  { id: 'marketing', label: 'Marketing', href: '/marketing' },
  { id: 'integration', label: 'Integration', href: '/integration' },
  { id: 'about', label: 'About', href: '/about' },
  { id: 'security', label: 'Security', href: '/security' },
  { id: 'pricing', label: 'Pricing', href: '/pricing' },
  { id: 'ehr', label: 'EHR Hub', href: '/ehr-hub' },
  { id: 'resources', label: 'Resources', href: '/resources' },
] as const;

const mobilePills = DESKTOP_PILLS;

const navButtonClass =
  'rounded-soft border border-border-2 bg-transparent px-5 py-2 text-[0.82rem] font-semibold text-text-2 transition hover:bg-bg-3 hover:text-text';

const pillClass =
  'rounded-full px-4 py-1.5 text-[0.8rem] font-medium whitespace-nowrap text-text-2 transition hover:bg-[var(--teal-dim)] hover:text-teal-2';

export function Navbar(): React.ReactElement {
  const navigate = useNavigate();
  const [isLightTheme, setIsLightTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'light'
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLightTheme(document.documentElement.getAttribute('data-theme') === 'light');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  const closeMenu = () => window._closeMobileMenu?.();

  const navigateAndClose = (href: string) => {
    navigate(href);
    window._closeMobileMenu?.();
  };

  const handleThemeToggle = () => {
    window._toggleTheme?.();
    setIsLightTheme(document.documentElement.getAttribute('data-theme') === 'light');
  };

  return (
    <>
      <nav
        id="nav"
        className="sticky top-0 z-[1030] flex h-20 items-center justify-between gap-4 border-b border-border/80 bg-[rgba(7,11,16,0.82)] px-4 backdrop-blur-xl sm:px-5 xl:px-8"
      >
        <Button
          variant="link"
          className="flex items-center gap-[9px] p-0 font-heading text-[1.15rem] font-extrabold tracking-[-0.03em] text-text no-underline hover:no-underline"
          onClick={() => navigate('/')}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-linear-to-br from-teal to-teal-2 text-base text-white shadow-[0_0_16px_rgba(10,185,147,0.5)]">
            ⬡
          </div>
          NexusHealth
        </Button>

        <div className="hidden flex-1 justify-center overflow-x-auto [scrollbar-width:none] lg:flex">
          <div className="flex gap-0.5 whitespace-nowrap [&::-webkit-scrollbar]:hidden">
            {DESKTOP_PILLS.map((pill, index) => (
              <button
                key={pill.id}
                data-nav-pill
                className={`${pillClass} ${index === 0 ? 'bg-[var(--teal-dim)] text-teal-2' : ''}`}
                onClick={() => navigate(pill.href)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <button className={navButtonClass} onClick={() => window._openModal?.('patient-login')}>
            Patient Login
          </button>
          <button className={navButtonClass} onClick={() => window._openModal?.('hospital-login')}>
            Hospital Login
          </button>
          <button
            className="rounded-soft border border-teal bg-teal px-5 py-2 text-[0.82rem] font-semibold text-white shadow-[0_4px_16px_rgba(10,185,147,0.35)] transition hover:-translate-y-px hover:bg-teal-2 hover:shadow-[0_6px_24px_rgba(10,185,147,0.5)]"
            onClick={() => window._openModal?.('signup')}
          >
            Get Started Free
          </button>
          <button
            id="thm"
            type="button"
            aria-label="Toggle theme"
            className="relative h-[22px] w-[42px] rounded-full border border-border-2 bg-bg-3 transition"
            onClick={handleThemeToggle}
          >
            <span
              className={`absolute top-[2px] block h-4 w-4 rounded-full bg-teal transition ${
                isLightTheme ? 'left-[22px]' : 'left-[2px]'
              }`}
            />
          </button>
        </div>

        <button
          id="ham-btn"
          type="button"
          aria-label="Menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-soft border border-border-2 bg-bg-2 text-text lg:hidden"
          onClick={() => window._toggleMobileMenu?.()}
        >
          <span className="flex flex-col gap-1.5">
            <span className="block h-0.5 w-5 rounded bg-current" />
            <span className="block h-0.5 w-5 rounded bg-current" />
            <span className="block h-0.5 w-5 rounded bg-current" />
          </span>
        </button>
      </nav>

      <div
        id="mnav-backdrop"
        className="pointer-events-none fixed inset-0 z-[1040] bg-black/55 opacity-0 backdrop-blur-[2px] transition duration-300"
        onClick={closeMenu}
      />

      <div
        id="mobile-nav"
        className="fixed inset-0 z-[1050] flex translate-x-full flex-col overflow-y-auto bg-bg px-6 pb-8 pt-20 transition duration-300 lg:hidden"
      >
        <button
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-border-2 bg-bg-3 text-lg text-text transition hover:border-red hover:bg-red hover:text-white"
          aria-label="Close menu"
          onClick={closeMenu}
        >
          ✕
        </button>

        {mobilePills.map((pill) => (
          <button
            key={pill.id}
            className="w-full border-b border-border px-5 py-4 text-left text-[0.95rem] font-medium text-text-2 transition hover:bg-[var(--teal-dim)] hover:pl-7 hover:text-teal-2"
            onClick={() => navigateAndClose(pill.href)}
          >
            {pill.label}
          </button>
        ))}

        <div className="mt-6 flex flex-col gap-2">
          <button className={navButtonClass} onClick={() => navigateAndClose('/contact')}>
            Contact Sales
          </button>
          <button
            className="rounded-soft border border-teal bg-teal px-5 py-2 text-[0.82rem] font-semibold text-white shadow-[0_4px_16px_rgba(10,185,147,0.35)] transition hover:bg-teal-2"
            onClick={() => {
              closeMenu();
              window._openModal?.('signup');
            }}
          >
            Get Started Free
          </button>
        </div>
      </div>
    </>
  );
}
