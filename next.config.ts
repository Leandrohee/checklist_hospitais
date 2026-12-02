/**
 * @file next.config.ts
 * @description Configuração do Next.js para operar como SPA puramente frontend (exportação estática),
 * sem dependência de servidor Node/backend em produção. Suporta `BASE_PATH` opcional para
 * publicação em subdiretório no GitHub Pages (ex.: `/checklist_hospitais`).
 */
import type { NextConfig } from "next";

const rawBasePath = process.env.BASE_PATH?.trim() || "";
const basePath =
  rawBasePath && rawBasePath !== "/"
    ? rawBasePath.startsWith("/")
      ? rawBasePath
      : `/${rawBasePath}`
    : undefined;

const nextConfig: NextConfig = {
  // Gera saída estática em `out/` durante `next build`, mantendo SPA client-side no navegador
  output: "export",
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
