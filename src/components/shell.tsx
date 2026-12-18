"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardCheck, Building2, Home, Smartphone, UserRound, Wallet, Wrench, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { useDatos } from "@/lib/store";

const navegacion = [
  { href: "/panel", texto: "Hoy", icono: Home },
  { href: "/departamentos", texto: "Departamentos", icono: Building2 },
  { href: "/inspecciones", texto: "Inspecciones", icono: ClipboardCheck },
  { href: "/tareas", texto: "Tareas", icono: Wrench },
  { href: "/calendario", texto: "Calendario", icono: CalendarDays, pronto: true },
  { href: "/propietarios", texto: "Propietarios", icono: UserRound, pronto: true },
  { href: "/finanzas", texto: "Finanzas", icono: Wallet, pronto: true },
];

export function Shell({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const reiniciar = useDatos((s) => s.reiniciar);

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-rail text-rail-ink md:flex">
        <div className="px-5 pt-6 pb-8">
          <p className="text-[15px] font-semibold tracking-[-0.01em] text-white">Rentas Mazatlán</p>
          <p className="mt-0.5 text-xs text-rail-ink/70">Administración de departamentos</p>
        </div>
        <nav className="flex-1 space-y-0.5 px-3" aria-label="Principal">
          {navegacion.map(({ href, texto, icono: Icono, pronto }) => {
            const activo = ruta === href || ruta.startsWith(`${href}/`);
            if (pronto)
              return (
                <span key={href} className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-rail-ink/45" aria-disabled="true">
                  <Icono className="size-4" strokeWidth={1.75} />
                  {texto}
                  <span className="ml-auto text-[11px]">Pronto</span>
                </span>
              );
            return (
              <Link
                key={href}
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150 ${
                  activo ? "bg-white/12 font-medium text-white" : "hover:bg-white/6 hover:text-white"
                }`}
              >
                <Icono className="size-4" strokeWidth={1.75} />
                {texto}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 px-3 py-4">
          <Link href="/m" className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm hover:bg-white/6 hover:text-white">
            <Smartphone className="size-4" strokeWidth={1.75} />
            App de limpieza
          </Link>
          <button
            onClick={() => {
              if (window.confirm("¿Reiniciar la demo? Se pierden los cambios hechos.")) reiniciar();
            }}
            className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-sm hover:bg-white/6 hover:text-white"
          >
            <RotateCcw className="size-4" strokeWidth={1.75} />
            Reiniciar datos de ejemplo
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior en celular */}
        <div className="flex items-center gap-1 overflow-x-auto bg-rail px-3 py-2 md:hidden">
          {navegacion
            .filter((n) => !n.pronto)
            .map(({ href, texto }) => (
              <Link
                key={href}
                href={href}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-sm ${ruta.startsWith(href) ? "bg-white/15 text-white" : "text-rail-ink"}`}
              >
                {texto}
              </Link>
            ))}
        </div>
        <div className="border-b border-line bg-surface/60 px-6 py-2 text-xs text-ink-3 lg:px-10">
          Demo con datos de ejemplo. Ningún nombre, depa ni monto es real.
        </div>
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
