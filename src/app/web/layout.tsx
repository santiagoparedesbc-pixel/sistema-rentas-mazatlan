import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });

export const metadata: Metadata = {
  title: "Rentas Mazatlán · Departamentos de playa por zona",
  description: "Departamentos en Marina, Cerritos, Malecón, Zona Dorada y Centro Histórico con disponibilidad real.",
};

export default function LayoutWeb({ children }: LayoutProps<"/web">) {
  return (
    <div className={`${display.variable} min-h-dvh bg-[#fffaf3] text-ink`}>
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/web" className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-[-0.02em] text-white">
            Rentas Mazatlán
          </Link>
          <nav className="flex items-center gap-5 text-sm text-white/90">
            <Link href="/web#departamentos" className="hover:text-white">Departamentos</Link>
            <a href="https://wa.me/" className="rounded-full bg-white px-4 py-2 font-medium text-rail hover:bg-white/90">WhatsApp</a>
          </nav>
        </div>
      </header>
      {children}
      <footer className="bg-rail text-rail-ink">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-10 text-sm">
          <p className="font-[family-name:var(--font-display)] text-base font-bold text-white">Rentas Mazatlán</p>
          <p className="text-rail-ink/70">Demo con datos e ilustraciones de ejemplo. Las fotos reales de cada depa irán aquí.</p>
        </div>
      </footer>
    </div>
  );
}
