import type { NextConfig } from 'next';

// STATIC_EXPORT=1 -> plain HTML in out/ (used for CLI deploys from Windows without a build step).
const isExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = isExport
  ? { output: 'export', trailingSlash: true, images: { unoptimized: true } }
  : { images: { formats: ['image/avif', 'image/webp'] } };

export default nextConfig;
