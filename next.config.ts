import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    'run-agent-6a3e9a7f320e22819e21c658-mqv354bm.remote-agent.svc.cluster.local',
  ],
};

export default nextConfig;
