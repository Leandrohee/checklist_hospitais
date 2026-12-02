/**
 * @file next.config.ts
 * @description Configuração do Next.js para operar como SPA puramente frontend (exportação estática),
 * sem dependência de servidor Node/backend em produção.
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gera saída estática em `out/` durante `next build`, mantendo SPA client-side no navegador
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
