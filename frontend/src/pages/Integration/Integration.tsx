/**
 * Integration — NexusHealth FHIR R4 live demo page.
 *
 * Route: /integration
 *
 * Also embedded as the sec-integration section on the Home page.
 */

import React, { useState } from 'react';

const API_BASE = 'http://localhost:3001';

const FHIR_RESOURCES = [
  { label: 'Patient',      resource: 'Patient',              patientId: 'P-001-DEMO' },
  { label: 'Conditions',   resource: 'Condition',            patientId: 'P-001-DEMO' },
  { label: 'Observations', resource: 'Observation',          patientId: 'P-001-DEMO' },
  { label: 'Medications',  resource: 'MedicationRequest',    patientId: 'P-001-DEMO' },
  { label: 'Claims',       resource: 'ExplanationOfBenefit', patientId: 'FISHER-TITUS' },
  { label: 'EHR Status',   resource: 'EHRIntegrations',      patientId: '' },
];

export default function Integration(): React.ReactElement {
  const [fhirOutput, setFhirOutput] = useState('Click a resource type above to load live FHIR R4 data →');
  const [fhirLoading, setFhirLoading] = useState(false);

  const loadFhir = async (resource: string, patientId: string) => {
    setFhirLoading(true);
    setFhirOutput('Loading…');
    try {
      const res  = await fetch(`${API_BASE}/api/fhir?resource=${resource}&patientId=${patientId}`);
      const data = await res.json() as unknown;
      setFhirOutput(JSON.stringify(data, null, 2));
    } catch {
      setFhirOutput('FHIR gateway unavailable.');
    } finally {
      setFhirLoading(false);
    }
  };

  return (
    <div className="ctr">
      <div className="lbl">EHR Integration</div>
      <h2>FHIR R4 Live Demo</h2>
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {FHIR_RESOURCES.map((r) => (
            <button
              key={r.resource}
              className="btn btn-ghost btn-sm"
              disabled={fhirLoading}
              onClick={() => loadFhir(r.resource, r.patientId)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <pre
          style={{
            background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '8px',
            padding: '16px', fontSize: '.72rem', overflow: 'auto', maxHeight: '400px',
            color: 'var(--teal2)', whiteSpace: 'pre-wrap',
          }}
        >
          {fhirOutput}
        </pre>
      </div>
    </div>
  );
}
