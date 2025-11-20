/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    optimizePackageImports: ['framer-motion'],
  },
  env: {
    NEXT_PUBLIC_APP_NAME: 'Voice Shopping List',
  },
}

module.exports = nextConfig
