/**
 * Investor — NexusHealth investor materials page.
 *
 * Route: /investor
 *
 * Also embedded as the sec-investor section on the Home page.
 */

import React from 'react';

export default function Investor(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div className="ctr">
      <div className="lbl">Investors</div>
      <h2>Investor Materials</h2>
      <p style={{ color: 'var(--text2)', marginTop: '12px' }}>
        Download available now. Full NDA-protected data room sent within 24 hours.
      </p>
      <div style={{ marginTop: '32px' }}>
        <button className="btn btn-ghost" onClick={() => openModal('investor-nda')}>
          Access Investor Materials →
        </button>
      </div>
    </div>
  );
}
