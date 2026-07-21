import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/uploads/images/**", // optional: can allow all paths
      },
      {
        protocol: "http",
        hostname: "10.0.30.243",
        port: "8000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "groundorg-backend.smtsigma.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "ahmuddy-backend.smtsigma.com",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
