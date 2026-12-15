/** @type {import('next').NextConfig} */
// Static export: deploy the `out/` folder to Vercel, Netlify, S3 + CloudFront or any static host.
const nextConfig = {
  output: "export",
  // /work/<slug>/ → work/<slug>/index.html, which every static host serves without rewrites.
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // PREVIEW_RELATIVE=1 emits relative asset paths (used only for the hosted preview build).
  ...(process.env.PREVIEW_RELATIVE ? { assetPrefix: "." } : {}),
};

export default nextConfig;
