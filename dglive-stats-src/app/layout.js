import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { CoreThemeProvider, TenantProvider } from '@bluebonnet-tech/core/providers';
import tenantConfig from '../src/config/tenant.dglive';
import './globals.css';

export const metadata = {
  title: 'DGLive stats',
  description: 'Aggregate DGLive usage statistics.',
  appleWebApp: {
    capable: true,
    title: 'DGLive',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0B120E',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="referrer" content="no-referrer" />
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content="#0B120E" />
        <link rel="icon" href="/dglive-stats/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/dglive-stats/icon-180.png" />
        <link rel="manifest" href="/dglive-stats/manifest.webmanifest" />
        <script src="/dglive-stats/frame-buster.js"></script>
      </head>
      <body>
        <AppRouterCacheProvider>
          <TenantProvider config={tenantConfig}>
            <CoreThemeProvider>{children}</CoreThemeProvider>
          </TenantProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
