/**
 * Providers — root layout wrapper.
 *
 * Wraps every route with <AppShell> so the navbar, mobile nav, modal,
 * cursor, toasts, and floating CTA are present on every page.
 *
 * Used in app.tsx:
 *   <BrowserRouter>
 *     <Providers>
 *       <Routes>...</Routes>
 *     </Providers>
 *   </BrowserRouter>
 */

import React from 'react';
import { AppShell } from '../../components/AppShell/AppShell';

interface ProvidersProps {
  children?: React.ReactNode;
}

export function Providers({ children }: ProvidersProps): React.ReactElement {
  return (
    <AppShell>
      {children}
    </AppShell>
  );
}