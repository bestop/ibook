import type { NextConfig } from "next";

// 显式钉住 Turbopack 工作区根 = 本目录：否则当沙箱/部署机上层目录出现
// 其他 lockfile（package.json/package-lock.json/bun.lock）时，根会被错误推断到上层，
// 导致 tailwindcss 等依赖解析失败（Can't resolve 'tailwindcss'）。
const projectRoot = typeof __dirname !== "undefined" ? __dirname : process.cwd();

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {
    root: projectRoot,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
