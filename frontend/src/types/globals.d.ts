/**
 * NexusHealth global window functions.
 *
 * Defined in LandingPage.tsx's useEffect. Standalone page components
 * (Patients, Hospitals, etc.) can safely call these at runtime because
 * LandingPage is always mounted as the app shell on the "/" route, and
 * the modal/toast infrastructure is shared across the whole SPA.
 *
 * If a standalone page is visited directly (no LandingPage in the tree),
 * the calls are no-ops guarded by the optional-chaining pattern:
 *   onClick={() => window._openModal?.('demo-request')}
 */
declare global {
  interface Window {
    _show:             (section: string, btn?: Element | null) => void;
    _toast:            (type: string, title: string, msg: string) => void;
    _openModal:        (id: string) => void;
    _closeModal:       () => void;
    _toggleTheme:      () => void;
    _toggleMobileMenu: () => void;
    _closeMobileMenu:  () => void;
    _switchPortalTab:  (tab: string, el: Element) => void;
    _submitContact:    (data: Record<string, string>, btn?: HTMLElement | null) => void;
    _roiCalc:          () => void;
    _runSearch:        (q?: string) => void;
    _loadFhirData:     (resource: string, patientId: string) => void;
    _sortDTable:       (col: number) => void;
    _replayDenialFlow: () => void;
    _switchMktTab:     (id: string, el: Element) => void;
    _switchInvTab:     (id: string, el: Element) => void;
    _switchResTab:     (id: string, el: Element) => void;
    _switchHospitalPanel: (id: string, el: Element) => void;
  }
}

export {};
