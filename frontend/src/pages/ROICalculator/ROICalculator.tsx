/**
 * ROICalculator - NexusHealth denial recovery ROI calculator.
 *
 * Route: /roi-calculator
 *
 * Also embedded as a section on the Home page (sec-roi).
 */

import React, { useState } from 'react';

interface RoiRow {
  label: string;
  value: string;
  highlight?: boolean;
  last?: boolean;
}

export default function ROICalculator(): React.ReactElement {
  const [roiBeds, setRoiBeds] = useState('200');
  const [roiClaims, setRoiClaims] = useState('22');
  const [roiAvg, setRoiAvg] = useState('1200');
  const [roiResult, setRoiResult] = useState<RoiRow[] | null>(null);

  const calcRoi = () => {
    const beds = parseFloat(roiBeds) || 200;
    const claims = parseFloat(roiClaims) || 22;
    const avg = parseFloat(roiAvg) || 1200;
    const denied = beds * 12 * (claims / 100);
    const recovered = denied * avg * 0.73;
    const fee = recovered * 0.03;
    const net = recovered - fee;

    setRoiResult([
      { label: 'Estimated denied claims/year', value: Math.round(denied).toLocaleString() },
      { label: 'Projected recovery (73% rate)', value: '$' + Math.round(recovered).toLocaleString(), highlight: true },
      { label: 'NexusHealth fee (3%)', value: '$' + Math.round(fee).toLocaleString() },
      { label: 'Net hospital gain', value: '$' + Math.round(net).toLocaleString(), highlight: true, last: true },
    ]);
  };

  const currentRecovery = roiResult?.find((row) => row.label === 'Projected recovery (73% rate)')?.value ?? '$0';
  const currentTier = roiResult ? 'Pilot ROI modeled' : 'Run your estimate';

  return (
    <div className="ctr">
      <div className="lbl">ROI Calculator</div>
      <h2>Calculate your denial recovery ROI</h2>

      <div className="mt-10 grid grid-cols-2 items-start gap-6 max-[900px]:grid-cols-1">
        <div className="rounded-card border border-border bg-bg-2 p-8 max-[900px]:p-[22px] max-[900px]:px-[18px]">
          <div className="mb-6">
            <div className="mb-2 font-mono-ui text-[0.68rem] uppercase tracking-[0.09em] text-text-3">
              Inputs
            </div>
            <p className="text-[0.82rem] leading-[1.7] text-text-2">
              Model denial recovery potential based on hospital size, current denial rate, and average claim value.
            </p>
          </div>

          <div className="mb-4">
            <label className="mb-[7px] block font-mono-ui text-[0.75rem] font-medium tracking-[0.04em] text-text-2">
              Hospital beds
            </label>
            <input
              className="w-full rounded-[9px] border border-border-2 bg-bg-3 px-[15px] py-[11px] font-body text-[0.88rem] text-text outline-none transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(10,185,147,.12)]"
              type="number"
              min="1"
              value={roiBeds}
              onChange={(e) => setRoiBeds(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className="mb-[7px] block font-mono-ui text-[0.75rem] font-medium tracking-[0.04em] text-text-2">
              Current denial rate (%)
            </label>
            <input
              className="w-full rounded-[9px] border border-border-2 bg-bg-3 px-[15px] py-[11px] font-body text-[0.88rem] text-text outline-none transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(10,185,147,.12)]"
              type="number"
              min="1"
              max="100"
              value={roiClaims}
              onChange={(e) => setRoiClaims(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="mb-[7px] block font-mono-ui text-[0.75rem] font-medium tracking-[0.04em] text-text-2">
              Average claim value ($)
            </label>
            <input
              className="w-full rounded-[9px] border border-border-2 bg-bg-3 px-[15px] py-[11px] font-body text-[0.88rem] text-text outline-none transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(10,185,147,.12)]"
              type="number"
              min="1"
              value={roiAvg}
              onChange={(e) => setRoiAvg(e.target.value)}
            />
          </div>

          <button className="btn btn-teal" onClick={calcRoi}>
            Calculate ROI {'->'}
          </button>
        </div>

        <div className="sticky top-20 rounded-card border border-teal/30 bg-[linear-gradient(160deg,rgba(10,185,147,.08),var(--bg2))] p-8 max-[900px]:static max-[900px]:p-[22px] max-[900px]:px-[18px]">
          <div className="mb-[14px] inline-flex items-center gap-[7px] rounded-full border border-teal/20 bg-teal/10 px-[14px] py-[5px] font-mono-ui text-[0.67rem] text-teal-2">
            {currentTier}
          </div>

          <div className="mb-[18px] border-b border-border pb-[22px] text-center">
            <div className="font-heading text-[2.9rem] font-extrabold leading-none tracking-[-0.04em] text-teal-3">
              {currentRecovery}
            </div>
            <div className="mt-[5px] font-mono-ui text-[0.67rem] uppercase tracking-[0.08em] text-text-3">
              Projected recovery
            </div>
          </div>

          <div>
            {(roiResult ?? [
              { label: 'Estimated denied claims/year', value: '--' },
              { label: 'Projected recovery (73% rate)', value: '--' },
              { label: 'NexusHealth fee (3%)', value: '--' },
              { label: 'Net hospital gain', value: '--', highlight: true, last: true },
            ]).map((row) => (
              <div
                key={row.label}
                className={`flex items-center justify-between border-b border-border py-[13px] ${
                  row.last ? 'border-b-0' : ''
                }`}
              >
                <span className="font-mono-ui text-[0.76rem] text-text-2">{row.label}</span>
                <span
                  className={`font-heading text-[1.15rem] font-extrabold ${
                    row.highlight ? 'text-teal-3' : 'text-text'
                  } ${row.last ? 'text-[1.24rem]' : ''}`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-[9px] bg-bg-3 p-[14px] font-mono-ui text-[0.76rem] leading-[1.6] text-text-3">
            Estimates are directional and depend on payer mix, denial categories, documentation quality, and implementation scope.
          </div>
        </div>
      </div>
    </div>
  );
}
