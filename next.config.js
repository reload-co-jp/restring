/** @type {import('next').NextConfig} */

const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      // textlintの依存（prh）がfsを読み込むが、ブラウザで使う処理からは呼ばれない
      fs: { browser: "./components/empty-module.ts" },
    },
  },
}

export default nextConfig
