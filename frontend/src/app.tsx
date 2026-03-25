import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Providers } from './layout/providers';

// Lazy-loaded pages for code splitting
const Home             = lazy(() => import('./pages/Home/Home'));
const V2               = lazy(() => import('./pages/V2/V2'));
const Demo             = lazy(() => import('./pages/Demo/Demo'));
const ClaimsHubPage    = lazy(() => import('./pages/ClaimsHubPage/ClaimsHubPage'));

// Migrated landing-page sections as standalone routes
const Patients         = lazy(() => import('./pages/Patients/Patients'));
const Hospitals        = lazy(() => import('./pages/Hospitals/Hospitals'));
const PilotProgram     = lazy(() => import('./pages/PilotProgram/PilotProgram'));
const GrowthAndRevenue = lazy(() => import('./pages/GrowthAndRevenue/GrowthAndRevenue'));
const Marketing        = lazy(() => import('./pages/Marketing/Marketing'));
const About            = lazy(() => import('./pages/About/About'));
const Security         = lazy(() => import('./pages/Security/Security'));
const Pricing          = lazy(() => import('./pages/Pricing/Pricing'));
const Resources        = lazy(() => import('./pages/Resources/Resources'));
const ROICalculator    = lazy(() => import('./pages/ROICalculator/ROICalculator'));
const Contact          = lazy(() => import('./pages/Contact/Contact'));
const Investor         = lazy(() => import('./pages/Investor/Investor'));
const Integration      = lazy(() => import('./pages/Integration/Integration'));
const EHRhub           = lazy(() => import('./pages/EHRhub/EHRhub'));

/** Full-page loading fallback shown while a lazy chunk is loading. */
function PageLoader(): React.ReactElement {
  return <div className="loading" aria-label="Loading…" />;
}

/**
 * Root application component.
 *
 * Architecture:
 *   BrowserRouter
 *   └── Providers (AppShell — navbar, modal, cursor, toasts, floating CTA)
 *       └── Suspense
 *           └── Routes
 *               ├── /                    → Home (hero, ROI calc, outreach, FHIR demo, search, investors)
 *               ├── /patients            → Patient portal
 *               ├── /hospitals           → Hospital command center
 *               ├── /pilot-program       → 2026 pilot cohort
 *               ├── /growth-and-revenue  → Financial model & roadmap
 *               ├── /marketing           → Brand guidelines & messaging
 *               ├── /about               → Company & mission
 *               ├── /security            → Security & compliance
 *               ├── /pricing             → Pricing tiers
 *               ├── /resources           → Blog, docs, clinical evidence, investor materials
 *               ├── /roi-calculator      → ROI calculator
 *               ├── /contact             → Contact / outreach
 *               ├── /investor            → Investor materials
 *               ├── /integration         → FHIR integration demo
 *               ├── /ehr-hub             → EHR hospital & physician search
 *               ├── /v2                  → V2 integration demo
 *               ├── /v2/demo             → Pipeline demo
 *               └── /v2/claims-hub       → Claims management hub
 */
export default function App(): React.ReactElement {
  return (
    <BrowserRouter>
      <Providers>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Main landing */}
            <Route path="/"                   element={<Home />} />

            {/* Standalone section pages */}
            <Route path="/patients"           element={<Patients />} />
            <Route path="/hospitals"          element={<Hospitals />} />
            <Route path="/pilot-program"      element={<PilotProgram />} />
            <Route path="/growth-and-revenue" element={<GrowthAndRevenue />} />
            <Route path="/marketing"          element={<Marketing />} />
            <Route path="/about"              element={<About />} />
            <Route path="/security"           element={<Security />} />
            <Route path="/pricing"            element={<Pricing />} />
            <Route path="/resources"          element={<Resources />} />
            <Route path="/roi-calculator"      element={<ROICalculator />} />
            <Route path="/contact"             element={<Contact />} />
            <Route path="/investor"            element={<Investor />} />
            <Route path="/integration"         element={<Integration />} />
            <Route path="/ehr-hub"             element={<EHRhub />} />

            {/* V2 product suite */}
            <Route path="/v2"                 element={<V2 />} />
            <Route path="/v2/demo"            element={<Demo />} />
            <Route path="/v2/claims-hub"      element={<ClaimsHubPage />} />
          </Routes>
        </Suspense>
      </Providers>
    </BrowserRouter>
  );
}
