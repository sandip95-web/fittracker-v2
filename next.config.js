/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { typedRoutes: true },
  headers: async () => [
    { source: '/(.*)', headers: [ { key: 'Service-Worker-Allowed', value: '/' } ] },
  ]
};
module.exports = nextConfig;
