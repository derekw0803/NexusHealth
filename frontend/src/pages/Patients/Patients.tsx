/**
 * Patients page — NexusHealth patient portal demo
 * Route: /patients
 */
import React, { useState } from 'react';

type PortalTab = 'overview' | 'records' | 'labs' | 'medications' | 'priorauth' | 'share';

const TABS: { id: PortalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'records', label: 'Records' },
  { id: 'labs', label: 'Labs & Imaging' },
  { id: 'medications', label: 'Medications' },
  { id: 'priorauth', label: 'Prior Auth' },
  { id: 'share', label: 'Share Access' },
];

const HEALTH_KPIS = [
  { cls: 'ok', lbl: 'LAST VISIT', val: 'Mar 12', sub: 'Dr. Chen · Providence' },
  { cls: 'warn', lbl: 'OPEN ALERTS', val: '2', sub: '1 urgent · 1 informational' },
  { cls: 'ok', lbl: 'ACTIVE RX', val: '4', sub: 'All current · verified' },
  { cls: '', lbl: 'PRIOR AUTHS', val: '3', sub: '2 approved · 1 in review' },
];

const TIMELINE = [
  { dot: '#10B981', title: 'Cardiology visit — Dr. Reynolds, UCSF', meta: 'Mar 8, 2026 · UCSF Medical Center' },
  { dot: '#F59E0B', title: 'Lab results: CBC, CMP, Lipid Panel', meta: 'Mar 6, 2026 · Quest Diagnostics' },
  { dot: '#EF4444', title: 'Prior auth DENIED — Humana', meta: 'Feb 28, 2026 · metoprolol succinate · AI appeal in progress' },
  { dot: '#0EA5E9', title: 'Chest X-Ray · DICOM available', meta: 'Feb 20, 2026 · Stanford Health Imaging' },
  { dot: '#10B981', title: 'Prescription filled — Lisinopril 10mg', meta: 'Feb 18, 2026 · CVS Pharmacy · 90-day supply' },
];

const LABS = [
  { name: 'HbA1c', val: '5.7%', ref: '<5.7', status: 'ok', lbl: 'BORDERLINE', date: 'Mar 6, 2026' },
  { name: 'LDL Cholesterol', val: '142 mg/dL', ref: '<100', status: 'warn', lbl: 'HIGH', date: 'Mar 6, 2026' },
  { name: 'HDL Cholesterol', val: '58 mg/dL', ref: '>40', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'eGFR', val: '82 mL/min', ref: '>60', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'TSH', val: '2.3 mIU/L', ref: '0.4–4.0', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'Troponin I', val: '<0.01 ng/mL', ref: '<0.04', status: 'ok', lbl: 'NORMAL', date: 'Feb 20, 2026' },
];

const MEDS = [
  { name: 'Lisinopril 10mg', schedule: 'Once daily', filled: 'CVS Pharmacy · 90-day', status: 'ACTIVE', dot: '#10B981' },
  { name: 'Metoprolol succinate 25mg', schedule: 'Once daily', filled: 'Pending prior auth', status: 'AUTH REQUIRED', dot: '#F59E0B' },
  { name: 'Atorvastatin 40mg', schedule: 'Once daily at bedtime', filled: 'Walgreens · 30-day', status: 'ACTIVE', dot: '#10B981' },
  { name: 'Aspirin 81mg', schedule: 'Once daily', filled: 'OTC — any pharmacy', status: 'ACTIVE', dot: '#10B981' },
];

const PA_ITEMS = [
  {
    drug: 'Metoprolol succinate 25mg',
    payer: 'Humana',
    status: 'DENIED',
    dot: '#EF4444',
    sub: 'CO-50 · AI appeal assembled · 79% win probability',
    ai: true,
  },
  {
    drug: 'Cardiac MRI w/ contrast',
    payer: 'BlueCross BlueShield',
    status: 'APPROVED',
    dot: '#10B981',
    sub: 'PA-24819274 · Valid 90 days · UCSF Medical Center',
    ai: false,
  },
  {
    drug: 'Home blood pressure monitoring kit',
    payer: 'Medicare Part B',
    status: 'IN REVIEW',
    dot: '#F59E0B',
    sub: 'Submitted Feb 22 · Expected decision Mar 24',
    ai: false,
  },
];

const timelineCardClass =
  'flex cursor-pointer items-center gap-3.5 rounded-soft border border-border bg-bg-3 px-4 py-[13px] transition hover:bg-bg-4';
const timelineTitleClass = 'text-[0.85rem] font-medium';
const timelineMetaClass = 'mt-0.5 font-mono-ui text-[0.72rem] text-text-3';
const tabClass =
  'rounded-soft px-[18px] py-[7px] text-[0.82rem] font-medium text-text-2 transition hover:bg-bg-4 hover:text-text max-[480px]:min-h-10 max-[480px]:px-[11px] max-[480px]:py-1.5 max-[480px]:text-[0.75rem]';

export default function Patients(): React.ReactElement {
  const [tab, setTab] = useState<PortalTab>('overview');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-patient" className="sec active">
      <div className="ctr">
        <div className="lbl rv">For Patients</div>
        <h2 className="rv">
          Your health, complete.
          <br />
          <span className="teal-t">Every record. Every result. Yours.</span>
        </h2>
        <p className="sub rv mt-3">
          See everything your doctors see. Get real-time lab results. Track prior authorizations.
          Share records with one tap. Free, through your hospital.
        </p>

        <div className="rv mt-10 overflow-hidden rounded-card border border-border bg-bg-2">
          <div className="flex items-start justify-between gap-2 border-b border-border bg-bg-3 px-7 py-[18px] max-md:flex-col max-md:gap-2.5 max-md:px-4 max-md:py-[14px]">
            <div className="flex gap-[3px] overflow-x-auto whitespace-nowrap pb-0.5 [scrollbar-width:none] max-md:w-full [&::-webkit-scrollbar]:hidden">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  className={`${tabClass} ${tab === item.id ? 'bg-bg-4 text-text' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono-ui text-[0.72rem] text-text-3">Sarah M. · MRN 449-2819</span>
              <span className="badge b-teal">● Live</span>
            </div>
          </div>

          <div className="p-7 max-[640px]:p-4">
            {tab === 'overview' && (
              <>
                <div className="mb-6 grid grid-cols-4 gap-3 max-md:grid-cols-2 max-[480px]:grid-cols-1">
                  {HEALTH_KPIS.map((item) => (
                    <div
                      key={item.lbl}
                      className={`rounded-soft border bg-bg-3 p-4 ${
                        item.cls === 'warn'
                          ? 'border-red/30'
                          : item.cls === 'ok'
                            ? 'border-teal/30'
                            : 'border-border'
                      }`}
                    >
                      <div className="mb-[7px] font-mono-ui text-[0.67rem] uppercase tracking-[0.09em] text-text-3">
                        {item.lbl}
                      </div>
                      <div
                        className={`font-heading text-2xl font-extrabold ${
                          item.cls === 'warn' ? 'text-[#FCA5A5]' : item.cls === 'ok' ? 'text-teal-3' : ''
                        }`}
                      >
                        {item.val}
                      </div>
                      <div className="mt-0.5 text-[0.7rem] text-text-3">{item.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="mb-3 font-mono-ui text-[0.68rem] uppercase tracking-[0.08em] text-text-3">
                  Recent Timeline
                </div>
                <div className="flex flex-col gap-[9px]">
                  {TIMELINE.map((item) => (
                    <div key={item.title} className={timelineCardClass} onClick={() => toast('info', item.title, item.meta)}>
                      <div className="h-[9px] w-[9px] shrink-0 rounded-full" style={{ background: item.dot }} />
                      <div className="flex-1">
                        <div className={timelineTitleClass}>{item.title}</div>
                        <div className={timelineMetaClass}>{item.meta}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'records' && (
              <div>
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div className="font-mono-ui text-[0.68rem] uppercase tracking-[0.08em] text-text-3">
                    Connected Sources (4)
                  </div>
                  <button className="btn btn-teal btn-sm" onClick={() => openModal('connect-ehr')}>
                    + Connect EHR
                  </button>
                </div>
                <div className="flex flex-col gap-2.5">
                  {[
                    { sys: 'UCSF Medical Center', ehr: 'Epic MyChart', records: '847 records', last: 'Synced 2 min ago', dot: '#10B981' },
                    { sys: 'Stanford Health Care', ehr: 'Epic MyChart', records: '312 records', last: 'Synced 8 min ago', dot: '#10B981' },
                    { sys: 'Quest Diagnostics', ehr: 'Quest Patient Portal', records: '42 lab reports', last: 'Synced 4 hr ago', dot: '#10B981' },
                    { sys: 'CVS Pharmacy', ehr: 'CVS Caremark', records: '18 Rx fills', last: 'Synced 1 hr ago', dot: '#F59E0B' },
                  ].map((item) => (
                    <div
                      key={item.sys}
                      className={timelineCardClass}
                      onClick={() => toast('info', item.sys, item.records + ' · ' + item.last)}
                    >
                      <div className="h-[9px] w-[9px] shrink-0 rounded-full" style={{ background: item.dot }} />
                      <div className="flex-1">
                        <div className={timelineTitleClass}>
                          {item.sys} <span className="text-[0.75rem] font-normal text-text-3">via {item.ehr}</span>
                        </div>
                        <div className={timelineMetaClass}>
                          {item.records} · {item.last}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'labs' && (
              <div>
                <div className="mb-4 font-mono-ui text-[0.68rem] uppercase tracking-[0.08em] text-text-3">
                  Latest Results
                </div>
                <div className="flex flex-col gap-2">
                  {LABS.map((item) => (
                    <div
                      key={item.name}
                      className={timelineCardClass}
                      onClick={() => toast('info', item.name, `${item.val} · Ref: ${item.ref} · ${item.date}`)}
                    >
                      <div className="h-[9px] w-[9px] shrink-0 rounded-full" style={{ background: item.status === 'ok' ? '#10B981' : '#EF4444' }} />
                      <div className="flex flex-1 items-center justify-between gap-4">
                        <div>
                          <div className={timelineTitleClass}>{item.name}</div>
                          <div className={timelineMetaClass}>Ref: {item.ref} · {item.date}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-heading text-base font-bold">{item.val}</div>
                          <span className={`badge ${item.status === 'ok' ? 'b-green' : 'b-red'}`}>{item.lbl}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'medications' && (
              <div className="flex flex-col gap-2.5">
                {MEDS.map((item) => (
                  <div
                    key={item.name}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-soft border border-border bg-bg-3 px-4 py-[13px] transition hover:bg-bg-4"
                    onClick={() => (item.status === 'AUTH REQUIRED' ? setTab('priorauth') : toast('info', item.name, item.filled))}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="h-[9px] w-[9px] shrink-0 rounded-full" style={{ background: item.dot }} />
                      <div>
                        <div className={timelineTitleClass}>{item.name}</div>
                        <div className={timelineMetaClass}>
                          {item.schedule} · {item.filled}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${item.status === 'ACTIVE' ? 'b-green' : item.status === 'AUTH REQUIRED' ? 'b-amber' : 'b-teal'}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {tab === 'priorauth' && (
              <div className="flex flex-col gap-3">
                {PA_ITEMS.map((item) => (
                  <div
                    key={item.drug}
                    className="rounded-soft border bg-bg-3 p-4"
                    style={{ borderColor: `${item.dot}33` }}
                  >
                    <div className="mb-2 flex items-start justify-between gap-4">
                      <div>
                        <div className="mb-0.5 text-[0.88rem] font-semibold">{item.drug}</div>
                        <div className="font-mono-ui text-[0.72rem] text-text-3">{item.payer}</div>
                      </div>
                      <span
                        className="badge"
                        style={{ background: `${item.dot}22`, color: item.dot, border: `1px solid ${item.dot}44` }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-[0.78rem] text-text-2">{item.sub}</div>
                    {item.ai && (
                      <button
                        className="btn btn-teal btn-sm mt-3"
                        onClick={() =>
                          toast(
                            'success',
                            'AI Appeal Ready',
                            'NexusHealth has assembled a complete cross-system appeal package. 79% predicted win rate.'
                          )
                        }
                      >
                        View AI Appeal →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === 'share' && (
              <div>
                <div className="mb-4 font-mono-ui text-[0.68rem] uppercase tracking-[0.08em] text-text-3">
                  Authorized Access
                </div>
                <div className="mb-6 flex flex-col gap-2.5">
                  {[
                    { name: 'Dr. Michael Reynolds', role: 'Cardiologist · UCSF', access: 'Full records', revokable: true },
                    { name: 'Dr. Sarah Chen', role: 'Primary Care · Stanford', access: 'Full records', revokable: true },
                    { name: 'Humana Insurance', role: 'Payer · appeal review', access: 'Claims only', revokable: true },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-4 rounded-soft border border-border bg-bg-3 px-4 py-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--teal-dim)] text-[0.85rem] font-bold text-teal-3">
                          {item.name[0]}
                        </div>
                        <div>
                          <div className={timelineTitleClass}>{item.name}</div>
                          <div className={timelineMetaClass}>
                            {item.role} · {item.access}
                          </div>
                        </div>
                      </div>
                      {item.revokable && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => toast('info', 'Access Revoked', `${item.name} can no longer access your records.`)}
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button className="btn btn-teal" onClick={() => openModal('share-records')}>
                  + Share with New Provider
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 text-center">
          <button className="btn btn-patient btn-lg" onClick={() => openModal('signup')}>
            Get Your Records Free →
          </button>
          <p className="mt-3 text-[0.75rem] text-text-3">
            Free via your hospital · No credit card · Available on iOS and Android
          </p>
        </div>
      </div>
    </div>
  );
}
