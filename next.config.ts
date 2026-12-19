import type { NextConfig } from 'next';

// STATIC_EXPORT=1 -> plain HTML in out/ (used for CLI deploys from Windows without a build step).
const isExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = isExport
  ? { output: 'export', trailingSlash: true, images: { unoptimized: true } }
  : {
      // أي دخول من الدومين الفرعي بتاع فيرسل أو من غير www يتحوّل للرابط الرئيسي (عشان جوجل ما يشوفش نسخ مكررة)
      async redirects() {
        return [
          { source: '/:path*', has: [{ type: 'host', value: 'aldar-al-zahabia-website.vercel.app' }], destination: 'https://www.aldaralzahabia.com/:path*', permanent: true },
          { source: '/:path*', has: [{ type: 'host', value: 'aldaralzahabia.com' }], destination: 'https://www.aldaralzahabia.com/:path*', permanent: true },
        ];
      },
      images: {
        formats: ['image/avif', 'image/webp'],
        // أغلفة الكتب الجديدة اللي بتترفع من لوحة التحكم (Supabase Storage)
        remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
      },
    };

export default nextConfig;
