const basePath = process.env.BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(basePath ? { basePath } : {}),
  ...(process.env.STANDALONE ? { output: "standalone" } : {}),
};

export default nextConfig;
