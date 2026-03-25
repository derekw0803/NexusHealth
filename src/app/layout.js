import './globals.css';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata = {
  metadataBase: new URL('https://nexushealth.io'),
  title: {
    default: 'NexusHealth — AI-Powered Denial Recovery & Patient Health Records',
    template: '%s | NexusHealth',
  },
  description: 'NexusHealth uses AI to recover denied insurance claims for hospitals and give patients unified access to their health records. FHIR R4, HIPAA-compliant, Oracle Cerner integrated.',
  keywords: [
    'claims denial recovery',
    'AI revenue cycle management',
    'FHIR R4 integration',
    'Oracle Cerner integration',
    'prior authorization AI',
    'hospital denial management',
    'patient health records',
    'health record interoperability',
    'HIPAA compliant healthcare AI',
    'insurance denial appeal software',
  ],
  authors: [{ name: 'NexusHealth Inc.' }],
  creator: 'NexusHealth Inc.',
  publisher: 'NexusHealth Inc.',
  category: 'Healthcare Technology',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://nexushealth.io',
    siteName: 'NexusHealth',
    title: 'NexusHealth — AI-Powered Denial Recovery & Patient Health Records',
    description: 'Hospitals recover denied insurance claims with 73% overturn rate. Patients get unified, secure access to their health records. FHIR R4 · HIPAA · Oracle Cerner.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'NexusHealth — AI-Powered Healthcare Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@nexushealthio',
    creator: '@nexushealthio',
    title: 'NexusHealth — AI Denial Recovery & Patient Health Records',
    description: 'Hospitals recover denied claims with 73% overturn rate. Patients get unified health record access. FHIR R4 · HIPAA-compliant · Oracle Cerner.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://nexushealth.io',
  },
  verification: {
    // Add Google Search Console verification token here when available
    // google: 'your-verification-token',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': 'https://nexushealth.io/#organization',
                  name: 'NexusHealth Inc.',
                  url: 'https://nexushealth.io',
                  logo: 'https://nexushealth.io/og-image.png',
                  description: 'AI-powered healthcare platform for hospital denial recovery and patient health record interoperability.',
                  foundingDate: '2024',
                  industry: 'Healthcare Technology',
                  areaServed: 'US',
                  contactPoint: [
                    { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@nexushealth.io' },
                    { '@type': 'ContactPoint', contactType: 'sales', email: 'hospitals@nexushealth.io' },
                  ],
                  sameAs: [],
                },
                {
                  '@type': 'WebSite',
                  '@id': 'https://nexushealth.io/#website',
                  url: 'https://nexushealth.io',
                  name: 'NexusHealth',
                  publisher: { '@id': 'https://nexushealth.io/#organization' },
                },
                {
                  '@type': 'SoftwareApplication',
                  name: 'NexusHealth Platform',
                  applicationCategory: 'HealthApplication',
                  operatingSystem: 'Web',
                  description: 'AI-powered insurance claim denial recovery and health record interoperability platform for hospitals and patients.',
                  offers: [
                    { '@type': 'Offer', name: 'Starter', price: '2500', priceCurrency: 'USD', billingIncrement: 'P1M' },
                    { '@type': 'Offer', name: 'Growth', price: '7500', priceCurrency: 'USD', billingIncrement: 'P1M' },
                  ],
                },
              ],
            }),
          }}
        />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
