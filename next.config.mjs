/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination:
          "https://rendezvous.jamiamadeenathunnoor.org/api/backend/:path*",
      },
    ];
  },
};

export default nextConfig;
