import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Event photo uploads go through a server action; photos are resized in the
  // browser first, but allow some headroom for large originals.
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  // PGlite (local development database) ships WebAssembly files; load it from node_modules.
  serverExternalPackages: ["@electric-sql/pglite"],
  // The one-time setup page reads the SQL files in db/migrations at runtime.
  outputFileTracingIncludes: {
    "/admin/setup": ["./db/migrations/**/*"],
    "/admin/*": ["./db/migrations/**/*"],
  },
  // Pin the project root. Without this, a package-lock.json in your home folder makes
  // Turbopack treat the whole home folder as the project (slow, and confusing errors).
  turbopack: {
    root: path.join(__dirname),
  },
  // Basic security headers (clickjacking, MIME sniffing, referrer leaks).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
