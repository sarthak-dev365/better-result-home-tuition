/** @type {import('next').NextConfig} */

const backendUrl = (
  process.env.BACKEND_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const nextConfig = {
  // Existing image configuration
  images: {
    qualities: [75, 90],
  },

  // Frontend to Backend API integration
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;