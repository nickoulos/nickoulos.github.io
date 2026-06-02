import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export for GitHub Pages. Deploying to nickoulos.github.io (user
  // site) serves from the root, so no basePath/assetPrefix is needed.
  output: "export",
  images: { unoptimized: true },
  // Pages serves /foo/ as /foo/index.html — trailing slash keeps routes resolving.
  trailingSlash: true,
};

export default nextConfig;
