import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Painel | Anato Jogos",
  robots: { index: false, follow: false },
};

// Toda página dentro de /admin passa por aqui: sem admin no BANCO, 404.
// (Route Handlers e Server Actions não passam pelo layout; ver lib/admin.ts.)
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return children;
}
