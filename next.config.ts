import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } } },
  serverExternalPackages: ["pdf-parse"],
};

export default config;
