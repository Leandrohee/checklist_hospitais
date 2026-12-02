/**
 * @file src/app/layout.tsx
 * @description Layout raiz do App Router em Next.js com idioma pt-BR e metadados da aplicação.
 */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Controle de Materiais Hospitalares",
  description:
    "SPA para controle local de macas, pranchas, outros materiais e materiais contaminados por estágio de retenção, liberação e entrega.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
