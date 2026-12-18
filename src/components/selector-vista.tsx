"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Building2, ChevronDown, Globe, Smartphone, UserRound } from "lucide-react";

export const vistas = [
  { id: "oficina", href: "/panel", texto: "Oficina", detalle: "Socios y gestión", icono: Building2 },
  { id: "limpieza", href: "/m", texto: "Limpieza", detalle: "App del celular", icono: Smartphone },
  { id: "propietario", href: "/propietario", texto: "Propietario", detalle: "Portal del dueño", icono: UserRound },
  { id: "web", href: "/web", texto: "Web pública", detalle: "Catálogo y reservas", icono: Globe },
] as const;

/** Cambia entre las cuatro caras de la demo desde cualquier pantalla. */
export function SelectorVista({ actual, oscuro = false }: { actual: (typeof vistas)[number]["id"]; oscuro?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const ruta = usePathname();
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [ruta]);
  useEffect(() => {
    const fuera = (e: MouseEvent) => {
      if (menu.current?.open && !menu.current.contains(e.target as Node)) menu.current.open = false;
    };
    document.addEventListener("click", fuera);
    return () => document.removeEventListener("click", fuera);
  }, []);
  const v = vistas.find((x) => x.id === actual)!;
  return (
    <details ref={menu} className="group relative">
      <summary
        className={`presionable flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border px-4 text-sm font-medium [&::-webkit-details-marker]:hidden ${
          oscuro ? "border-white/25 text-white hover:bg-white/10" : "border-line-strong bg-surface text-ink hover:border-ink-3"
        }`}
      >
        <span className={oscuro ? "text-white/70" : "text-ink-3"}>Vista:</span> {v.texto}
        <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="aparecer absolute right-0 z-40 mt-2 w-64 rounded-xl border border-line bg-surface p-2 text-ink shadow-[0_16px_32px_-12px_rgb(21_24_26/0.3)]">
        {vistas.map(({ id, href, texto, detalle, icono: Icono }) => (
          <Link key={id} href={href} aria-current={id === actual ? "page" : undefined} className={`flex items-center gap-4 rounded-lg px-2 py-2 ${id === actual ? "bg-sunken" : "hover:bg-sunken/60"}`}>
            <Icono className={`size-4 ${id === actual ? "text-marca" : "text-ink-3"}`} strokeWidth={1.75} />
            <span>
              <span className="block text-sm font-medium">{texto}</span>
              <span className="block text-xs text-ink-3">{detalle}</span>
            </span>
          </Link>
        ))}
      </div>
    </details>
  );
}
