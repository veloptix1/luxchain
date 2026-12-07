/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: false, // Désactive SWC minify pour éviter les bugs
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
