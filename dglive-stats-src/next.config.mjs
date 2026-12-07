import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resolve = (pkg) => path.resolve(__dirname, 'node_modules', pkg);

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/dglive-stats',
  assetPrefix: '/dglive-stats',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  outputFileTracingRoot: __dirname,
  transpilePackages: ['@bluebonnet-tech/core'],
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@mui/icons-material': resolve('@mui/icons-material'),
      '@mui/material': resolve('@mui/material'),
      '@mui/system': resolve('@mui/system'),
      '@mui/styled-engine': resolve('@mui/styled-engine'),
      '@mui/private-theming': resolve('@mui/private-theming'),
      '@mui/utils': resolve('@mui/utils'),
      '@emotion/react': resolve('@emotion/react'),
      '@emotion/styled': resolve('@emotion/styled'),
      '@emotion/cache': resolve('@emotion/cache'),
    };
    return config;
  },
};

export default nextConfig;
