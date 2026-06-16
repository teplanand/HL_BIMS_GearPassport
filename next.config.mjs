/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  distDir: "dist",
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      canvas: "./lib/empty-canvas.js",
    }
    config.resolve.fallback = {
      ...(config.resolve.fallback ?? {}),
      canvas: false,
    }

    return config
  },
  turbopack: {
    resolveAlias: {
      canvas: "./lib/empty-canvas.js",
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
