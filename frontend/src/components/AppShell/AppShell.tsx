/**
 * AppShell — NexusHealth persistent UI chrome.
 *
 * Contains everything that wraps every page:
 *  - Custom cursor (#cur / #curR)
 *  - Canvas hero background (#hero-cv)
 *  - Toast notification container (#toast-ct)
 *  - Modal overlay + box (#modal-ov / #modal-box)
 *  - Floating "Book a Demo" CTA (#float-cta)
 *  - Desktop nav (#nav) with logo, section pills, auth buttons, theme toggle
 *  - Mobile nav backdrop + slide-in drawer (#mobile-nav)
 *
 * All window._* globals that drive the shell (toast, modal, theme toggle,
 * mobile menu, section switcher, cursor) are registered in a single useEffect
 * so they are available to every child component and every standalone route.
 *
 * Usage:
 *   <AppShell>
 *     <PageContent />
 *   </AppShell>
 *
 * Or — when wrapping the full landing page:
 *   <AppShell>
 *     <LandingPage />
 *   </AppShell>
 */

import React, { useState } from 'react';
import { LandingFooter } from '../LandingFooter/LandingFooter';
import { Navbar } from '../Navbar/Navbar';
import { Modal } from '../../ui/modal';

// ── Modal HTML content ───────────────────────────────────────────────────────
// Kept as HTML strings because they are injected into the modal box via
// innerHTML — which is intentional and safe (no user-supplied content).
const MODALS: Record<string, string> = {
  signup: `
    <h2 style="margin-bottom:8px">Get Your Health Records</h2>
    <p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Free forever via hospital referral. Connect all your providers in minutes.</p>
    <div class="form-grp"><label class="form-lbl">Full Name</label><input id="su-name" class="inp" placeholder="Sarah Chen"></div>
    <div class="form-grp"><label class="form-lbl">Email Address</label><input id="su-email" class="inp" type="email" placeholder="you@email.com"></div>
    <div class="form-grp"><label class="form-lbl">Date of Birth</label><input class="inp" type="date"></div>
    <div class="form-grp"><label class="form-lbl">Primary Hospital</label>
      <select id="su-hospital" class="inp">
        <option>Select your hospital...</option>
        <option>Fisher-Titus Medical Center</option>
        <option>Luminis Health DCCMC</option>
        <option>Pioneers Memorial Healthcare</option>
        <option>OSS Health</option>
        <option>Uintah Basin Healthcare</option>
        <option>Other</option>
      </select>
    </div>
    <button id="su-btn" class="form-sub-btn btn-teal"
      onclick="window._submitContact({name:document.getElementById('su-name').value,email:document.getElementById('su-email').value,hospital:document.getElementById('su-hospital').value,source:'signup',message:'Patient signup request'},document.getElementById('su-btn'))">
      Create Free Account →
    </button>
    <p style="font-size:.68rem;color:var(--text3);text-align:center;margin-top:10px">HIPAA-compliant · Your data is never sold · Cancel anytime</p>`,

  'demo-request': `
    <h2 style="margin-bottom:8px">Request Pilot / Demo</h2>
    <p style="color:var(--text2);font-size:.875rem;margin-bottom:16px">We'll build a custom denial recovery ROI model for your hospital before you sign anything.</p>
    <div class="form-grp"><label class="form-lbl">Hospital Name</label><input id="dr-hospital" class="inp" placeholder="Your Hospital / Health System"></div>
    <div class="form-grp"><label class="form-lbl">Your Role</label>
      <select id="dr-role" class="inp">
        <option>CFO</option><option>CIO / CDIO</option><option>CMO</option>
        <option>Revenue Cycle Director</option><option>IT Director</option><option>CEO</option>
      </select>
    </div>
    <div class="form-grp"><label class="form-lbl">EHR System</label>
      <select id="dr-ehr" class="inp">
        <option>Oracle Cerner Millennium</option><option>Oracle Cerner CommunityWorks</option>
        <option>Epic</option><option>athenahealth</option><option>MEDITECH Expanse</option><option>Other</option>
      </select>
    </div>
    <div class="form-grp"><label class="form-lbl">Work Email</label><input id="dr-email" class="inp" type="email" placeholder="you@hospital.org"></div>
    <button id="dr-btn" class="form-sub-btn btn-teal"
      onclick="window._submitContact({hospital:document.getElementById('dr-hospital').value,role:document.getElementById('dr-role').value,email:document.getElementById('dr-email').value,message:'EHR: '+document.getElementById('dr-ehr').value,source:'demo-request'},document.getElementById('dr-btn'))">
      Get My Custom ROI Model →
    </button>`,

  'patient-login': `
    <h2 style="margin-bottom:8px;color:var(--patient2)">Patient Portal</h2>
    <p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Access your unified health records.</p>
    <div class="form-grp"><label class="form-lbl">Email</label><input class="inp" type="email" placeholder="you@email.com"></div>
    <div class="form-grp"><label class="form-lbl">Password</label><input class="inp" type="password" placeholder="••••••••••"></div>
    <button class="form-sub-btn" style="background:var(--patient);color:#fff"
      onclick="window._closeModal();window._toast('success','Welcome back!','Loading your health records...')">
      Sign In →
    </button>`,

  'hospital-login': `
    <h2 style="margin-bottom:8px;color:var(--hospital2)">Hospital Portal</h2>
    <p style="color:var(--text2);font-size:.875rem;margin-bottom:24px">Access your denial management dashboard.</p>
    <div class="form-grp"><label class="form-lbl">Hospital</label>
      <select class="inp">
        <option>Fisher-Titus Medical Center</option><option>Luminis Health DCCMC</option>
        <option>Pioneers Memorial Healthcare</option><option>OSS Health</option><option>Uintah Basin Healthcare</option>
      </select>
    </div>
    <div class="form-grp"><label class="form-lbl">Work Email</label><input class="inp" type="email" placeholder="you@hospital.org"></div>
    <div class="form-grp"><label class="form-lbl">Password</label><input class="inp" type="password" placeholder="••••••••••"></div>
    <button class="form-sub-btn" style="background:var(--hospital);color:#fff" onclick="window._closeModal()">Access Dashboard →</button>`,

  demo: `
    <div style="position:relative;padding-bottom:56.25%;height:0">
      <iframe style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;border-radius:8px"
        src="about:blank" title="NexusHealth Demo Video"></iframe>
    </div>`,
};

// ── Component ────────────────────────────────────────────────────────────────

interface AppShellProps {
  /** Page content rendered inside the shell. */
  children?: React.ReactNode;
}

export function AppShell({ children }: AppShellProps): React.ReactElement {
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const closeModal = () => setActiveModalId(null);

  const renderModalContent = (): React.ReactNode => {
    if (!activeModalId) return null;

    if (activeModalId === 'patient-login') {
      return (
        <>
          <h2 style={{ marginBottom: '8px', color: 'var(--patient2)' }}>Patient Portal</h2>
          <p style={{ color: 'var(--text2)', fontSize: '.875rem', marginBottom: '24px' }}>
            Access your unified health records.
          </p>
          <div className="form-grp">
            <label className="form-lbl">Email</label>
            <input className="inp" type="email" placeholder="you@email.com" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Password</label>
            <input className="inp" type="password" placeholder="••••••••••" />
          </div>
          <button
            className="form-sub-btn"
            style={{ background: 'var(--patient)', color: '#fff' }}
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
          <h2 style={{ marginBottom: '8px', color: 'var(--hospital2)' }}>Hospital Portal</h2>
          <p style={{ color: 'var(--text2)', fontSize: '.875rem', marginBottom: '24px' }}>
            Access your denial management dashboard.
          </p>
          <div className="form-grp">
            <label className="form-lbl">Hospital</label>
            <select className="inp">
              <option>Fisher-Titus Medical Center</option>
              <option>Luminis Health DCCMC</option>
              <option>Pioneers Memorial Healthcare</option>
              <option>OSS Health</option>
              <option>Uintah Basin Healthcare</option>
            </select>
          </div>
          <div className="form-grp">
            <label className="form-lbl">Work Email</label>
            <input className="inp" type="email" placeholder="you@hospital.org" />
          </div>
          <div className="form-grp">
            <label className="form-lbl">Password</label>
            <input className="inp" type="password" placeholder="••••••••••" />
          </div>
          <button
            className="form-sub-btn"
            style={{ background: 'var(--hospital)', color: '#fff' }}
            onClick={closeModal}
          >
            Access Dashboard →
          </button>
        </>
      );
    }

    return <div dangerouslySetInnerHTML={{ __html: MODALS[activeModalId] ?? `<p>Content for ${activeModalId}</p>` }} />;
  };

    // ── Theme ──
    window._toggleTheme = () => {
      const h = document.documentElement;
      h.setAttribute('data-theme', h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    };

    // ── Toast ──
    window._toast = (type: string, title: string, msg: string) => {
      const icons: Record<string, string> = { success: '✅', error: '❌', warn: '⚠️', info: 'ℹ️' };
      const tc = document.getElementById('toast-ct');
      if (!tc) return;
      const t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = `<div class="toast-i">${icons[type] || '📢'}</div><div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
      t.addEventListener('click', () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); });
      tc.appendChild(t);
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3800);
    };

    // ── Section switcher ──
    window._show = (sec: string, btn?: Element | null) => {
      document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
      const target = document.getElementById('sec-' + sec);
      if (target) target.classList.add('active');
      document.querySelectorAll('.npill').forEach(p => p.classList.remove('active'));
      if (btn) btn.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.querySelectorAll('.mnav-pill').forEach(p => p.classList.remove('mnav-active'));
    };

    // ── Modal ──
    window._openModal = (id: string) => {
      setActiveModalId(id);
      document.body.style.overflow = 'hidden';
    };

    window._closeModal = () => {
      setActiveModalId(null);
      document.body.style.overflow = '';
    };

    // ── Mobile nav ──
    window._toggleMobileMenu = () => {
      const mnav = document.getElementById('mobile-nav');
      const bd   = document.getElementById('mnav-backdrop');
      if (!mnav || !bd) return;
      const isOpen = mnav.classList.contains('open');
      mnav.classList.toggle('open', !isOpen);
      bd.classList.toggle('open', !isOpen);
      document.body.style.overflow = isOpen ? '' : 'hidden';
    };

    window._closeMobileMenu = () => {
      const mnav = document.getElementById('mobile-nav');
      const bd   = document.getElementById('mnav-backdrop');
      if (!mnav || !bd) return;
      mnav.classList.remove('open');
      bd.classList.remove('open');
      document.body.style.overflow = '';
    };

  return (
    <>

      {/* ── Toast container ───────────────────────────────── */}
      <div id="toast-ct" />

      {/* ── Floating "Book a Demo" CTA ────────────────────── */}
      <div id="float-cta" className="float-cta">
        <button
          className="float-cta-btn"
          onClick={() => window._openModal?.('demo-request')}
        >
          <span className="float-cta-pulse" />
          📅 Book a Demo
        </button>
      </div>

      {/* ── Modal overlay ─────────────────────────────────── */}
      <Modal open={Boolean(activeModalId)} onClose={() => window._closeModal?.()}>
        {renderModalContent()}
      </Modal>

      <Navbar />

      {/* ── Page content ──────────────────────────────────── */}
      {children}

      {/* ── Footer (migrated from legacy landing page) ────── */}
      <LandingFooter />
    </>
  );
}
