/**
 * Providers — root layout wrapper.
 *
 * Wraps every route with <AppShell> so the navbar, mobile nav, modal,
 * toasts, and floating CTA are present on every page.
 *
 * Used in app.tsx:
 *   <BrowserRouter>
 *     <Providers>
 *       <Routes>...</Routes>
 *     </Providers>
 *   </BrowserRouter>
 */

import React from 'react';
import { AppShell, type AppShellProps } from '../../components/AppShell/AppShell';

interface ProvidersProps {
  children?: React.ReactNode;
  modals?: AppShellProps['modals'];
}

export function Providers({ children, modals }: ProvidersProps): React.ReactElement {
  return (
    <AppShell modals={modals}>
      {children}
    </AppShell>
  );
}