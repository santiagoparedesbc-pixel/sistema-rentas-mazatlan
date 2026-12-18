import Link from "next/link";
import { ArrowRight, Building2, Globe, Smartphone, UserRound } from "lucide-react";
import { Sello } from "@/components/ui";

const entradas = [
  { href: "/panel", titulo: "Oficina", quien: "Socios y gestión", detalle: "El día de hoy, departamentos, inspecciones, tareas, calendario y mensajes.", icono: Building2 },
  { href: "/m", titulo: "Limpieza y mantenimiento", quien: "Desde el celular", detalle: "Salidas del día y revisión de la hoja de inventario de cada depa.", icono: Smartphone },
  { href: "/propietario", titulo: "Propietarios", quien: "Dueños de los depas", detalle: "Estado de cuenta del mes y cómo va cada departamento.", icono: UserRound },
  { href: "/web", titulo: "Web pública", quien: "Huéspedes", detalle: "Catálogo por zona con disponibilidad real y reservas.", icono: Globe },
];

const zonas = [
  ["Marina", "#2A6F97"],
  ["Cerritos", "#B7791F"],
  ["Malecón", "#D1493F"],
  ["Zona Dorada", "#2F855A"],
  ["Centro Histórico", "#B83280"],
];

export default function Inicio() {
  return (
    <main className="min-h-dvh bg-ground">
      <div className="mx-auto grid min-h-dvh max-w-6xl content-center gap-12 px-4 py-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:px-8">
        <div>
          <Sello className="size-12" />
          <h1 className="mt-8 text-[40px] leading-[48px] font-semibold tracking-[-0.03em] text-balance lg:text-[56px] lg:leading-[64px]">
            Cada depa, cada salida, cada peso.
          </h1>
          <p className="mt-4 max-w-md text-lg leading-8 text-ink-2">
            El sistema de Rentas Mazatlán reúne departamentos, huéspedes, limpieza, inspecciones y propietarios en un solo lugar.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-2" aria-label="Zonas">
            {zonas.map(([z, c]) => (
              <li key={z} className="inline-flex items-center gap-2 text-sm text-ink-2">
                <span className="size-2 rounded-full" style={{ background: c }} />
                {z}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-ink-3">Demo con datos de ejemplo. Ningún nombre, depa ni monto es real.</p>
        </div>

        <nav aria-label="Entrar a la demo">
          <p className="pb-4 text-sm font-medium text-ink-2">Entra como</p>
          <ul className="escalon overflow-hidden rounded-xl border border-line bg-surface">
            {entradas.map(({ href, titulo, quien, detalle, icono: Icono }) => (
              <li key={href} className="border-b border-line last:border-0">
                <Link href={href} className="group flex items-start gap-4 p-6 transition-colors duration-150 hover:bg-ground">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sunken text-ink-2 transition-colors duration-200 group-hover:bg-ink group-hover:text-white">
                    <Icono className="size-5" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-semibold">{titulo}</span>
                      <span className="text-sm text-ink-3">{quien}</span>
                    </span>
                    <span className="mt-1 block text-sm text-ink-2">{detalle}</span>
                  </span>
                  <ArrowRight className="mt-2 size-4 shrink-0 text-ink-3 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
