import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { Sello } from "@/components/ui";
import { SelectorVista } from "@/components/selector-vista";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "Departamentos de playa en Mazatlán por zona", template: "%s · Rentas Mazatlán" },
  description: "Renta departamentos en Marina, Cerritos, Malecón, Zona Dorada y Centro Histórico. Disponibilidad real, precio por temporada y reserva directa por WhatsApp.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/web" },
};

export default function LayoutWeb({ children }: LayoutProps<"/web">) {
  return (
    <div className={`${display.variable} min-h-dvh bg-ground text-ink`}>
      <header className="sticky top-0 z-30 border-b border-line bg-ground/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/web" className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em]">
            <Sello />
            Rentas Mazatlán
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/web#departamentos" className="hidden h-10 items-center rounded-lg px-4 text-ink-2 hover:text-ink sm:inline-flex">Departamentos</Link>
            <a href="https://wa.me/" className="presionable hidden h-10 items-center rounded-lg border border-line-strong bg-surface px-4 font-medium hover:border-ink-3 sm:inline-flex">WhatsApp</a>
            <SelectorVista actual="web" />
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm lg:px-8">
          <p className="flex items-center gap-2 font-[family-name:var(--font-display)] font-bold"><Sello className="size-6" /> Rentas Mazatlán</p>
          <p className="text-ink-3">Demo con datos e ilustraciones de ejemplo. Las fotos reales de cada depa irán aquí.</p>
        </div>
      </footer>
    </div>
  );
}
