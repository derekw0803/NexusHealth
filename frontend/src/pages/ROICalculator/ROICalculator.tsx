/**
 * ROICalculator — NexusHealth denial recovery ROI calculator.
 *
 * Route: /roi-calculator
 *
 * Also embedded as a section on the Home page (sec-roi).
 * Inputs are controlled React state — no dangerouslySetInnerHTML.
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

  return (
    <div className="ctr">
      <div className="lbl">ROI Calculator</div>
      <h2>Calculate your denial recovery ROI</h2>
      <div className="roi-calc">
        <div className="form-grp">
          <label className="form-lbl">Hospital beds</label>
          <input
            className="inp"
            type="number"
            min="1"
            value={roiBeds}
            onChange={e => setRoiBeds(e.target.value)}
          />
        </div>
        <div className="form-grp">
          <label className="form-lbl">Current denial rate (%)</label>
          <input
            className="inp"
            type="number"
            min="1"
            max="100"
            value={roiClaims}
            onChange={e => setRoiClaims(e.target.value)}
          />
        </div>
        <div className="form-grp">
          <label className="form-lbl">Average claim value ($)</label>
          <input
            className="inp"
            type="number"
            min="1"
            value={roiAvg}
            onChange={e => setRoiAvg(e.target.value)}
          />
        </div>

        <button className="btn btn-teal" onClick={calcRoi}>
          Calculate ROI →
        </button>

        {roiResult && (
          <div style={{ marginTop: '20px' }}>
            {roiResult.map((r) => (
              <div
                key={r.label}
                className="roi-row"
                style={r.last
                  ? { fontWeight: 700, borderTop: '1px solid var(--border2)', paddingTop: '8px', marginTop: '4px' }
                  : undefined}
              >
                <span>{r.label}</span>
                <span
                  className={r.highlight ? 'teal-t' : undefined}
                  style={r.last ? { fontSize: '1.1em' } : undefined}
                >
                  {r.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
