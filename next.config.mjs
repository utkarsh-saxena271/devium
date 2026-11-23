import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
};

function hasQueryCondition(value) {
  if (!value || typeof value !== "object") return false;
  if ("query" in value) return true;
  return Object.values(value).some((item) =>
    Array.isArray(item)
      ? item.some(hasQueryCondition)
      : hasQueryCondition(item)
  );
}

const config = await withMDX(nextConfig);

if (config.turbopack?.rules) {
  config.turbopack.rules = Object.fromEntries(
    Object.entries(config.turbopack.rules).filter(
      ([, rule]) => !hasQueryCondition(rule?.condition)
    )
  );
}

export default config;
