import React from 'react';
import { useNavigate } from 'react-router-dom';

const DESKTOP_PILLS: { id: string; label: string; href: string }[] = [
  { id: 'home',        label: 'Home', href: '/' },
  { id: 'patient',     label: 'Patients', href: '/patients' },
  { id: 'hospital',    label: 'Hospitals', href: '/hospitals' },
  { id: 'pilots',      label: 'Pilot Program', href: '/pilot-program' },
  { id: 'roi',         label: 'ROI Calculator', href: '/roi-calculator' },
  { id: 'growth',      label: 'Growth & Revenue', href: '/growth-and-revenue' },
  { id: 'investor',    label: 'Investors', href: '/investor' },
  { id: 'outreach',    label: 'Outreach', href: '/contact' },
  { id: 'marketing',   label: 'Marketing', href: '/marketing' },
  { id: 'integration', label: 'Integration', href: '/integration' },
  { id: 'about',       label: 'About', href: '/about' },
  { id: 'security',    label: 'Security', href: '/security' },
  { id: 'pricing',     label: 'Pricing', href: '/pricing' },
  { id: 'ehr',         label: 'EHR Hub', href: '/ehr-hub' },
  { id: 'resources',   label: 'Resources', href: '/resources' },
];

const MOBILE_PILLS: { id: string; label: string }[] = [
  { id: 'home',        label: '🏠 Home' },
  { id: 'patient',     label: '🧑‍⚕️ Patients' },
  { id: 'hospital',    label: '🏥 Hospitals' },
  { id: 'pilots',      label: '🚀 Pilot Program' },
  { id: 'roi',         label: '📊 ROI Calculator' },
  { id: 'growth',      label: '📈 Growth & Revenue' },
  { id: 'investor',    label: '💼 Investors' },
  { id: 'outreach',    label: '✉️ Outreach' },
  { id: 'marketing',   label: '📱 Marketing' },
  { id: 'integration', label: '⚙️ Integration' },
  { id: 'about',       label: '💡 About Us' },
  { id: 'security',    label: '🔐 Security' },
  { id: 'pricing',     label: '💰 Pricing' },
  { id: 'ehr',         label: '🔬 EHR Hub' },
  { id: 'resources',   label: '📚 Resources' },
];

export function Navbar(): React.ReactElement {
  const navigate = useNavigate();

  const closeMenu = () => window._closeMobileMenu?.();

  const showAndClose = (id: string, e: React.MouseEvent) => {
    window._show?.(id, e.currentTarget);
    window._closeMobileMenu?.();
  };

  return (
    <>
      {/* ── Desktop navbar ────────────────────────────────── */}
      <nav id="nav">
        <a
          href="#"
          className="nav-logo"
          onClick={(e) => { e.preventDefault(); window._show?.('home'); }}
        >
          <div className="logo-hex">⬡</div>
          NexusHealth
        </a>

        <div className="nav-pills">
          {DESKTOP_PILLS.map((p, i) => (
            <button
              key={p.id}
              className={`npill${i === 0 ? ' active' : ''}`}
              onClick={() => navigate(p.href)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="nav-right">
          <button className="nbtn" onClick={() => window._openModal?.('patient-login')}>
            Patient Login
          </button>
          <button className="nbtn" onClick={() => window._openModal?.('hospital-login')}>
            Hospital Login
          </button>
          <button className="nbtn nbtn-teal" onClick={() => window._openModal?.('signup')}>
            Get Started Free
          </button>
          <div id="thm" onClick={() => window._toggleTheme?.()} />
        </div>

        <button
          id="ham-btn"
          aria-label="Menu"
          onClick={() => window._toggleMobileMenu?.()}
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* ── Mobile nav ────────────────────────────────────── */}
      <div id="mnav-backdrop" onClick={closeMenu} />
      <div id="mobile-nav">
        <button className="mnav-close" aria-label="Close menu" onClick={closeMenu}>✕</button>

        {MOBILE_PILLS.map((p, i) => (
          <button
            key={p.id}
            className={`mnav-pill${i === 0 ? ' mnav-active' : ''}`}
            onClick={(e) => showAndClose(p.id, e)}
          >
            {p.label}
          </button>
        ))}

        <div className="mnav-actions">
          <button
            className="btn btn-patient"
            style={{ justifyContent: 'center' }}
            onClick={() => { window._openModal?.('patient-login'); closeMenu(); }}
          >
            Patient Login
          </button>
          <button
            className="btn btn-hospital"
            style={{ justifyContent: 'center' }}
            onClick={() => { window._openModal?.('hospital-login'); closeMenu(); }}
          >
            Hospital Login
          </button>
          <button
            className="btn btn-teal"
            style={{ justifyContent: 'center' }}
            onClick={() => { window._openModal?.('signup'); closeMenu(); }}
          >
            Get Started Free
          </button>
        </div>
      </div>
    </>
  );
}

