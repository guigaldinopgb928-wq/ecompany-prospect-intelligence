import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "eCompany Prospect Intelligence",
  description: "Pesquisa, enriquecimento e qualificacao comercial de empresas brasileiras."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
