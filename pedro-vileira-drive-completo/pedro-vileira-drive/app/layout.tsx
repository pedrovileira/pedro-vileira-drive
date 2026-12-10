import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PEDRO VILEIRA — DRIVE",
  description: "Gerenciador privado de projetos e mídia."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
