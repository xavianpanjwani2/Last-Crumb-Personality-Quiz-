/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  async redirects() {
    return [{ source: '/', destination: '/quiz', permanent: false }];
  },
};
export default nextConfig;
