import Link from "next/link";
import { ArrowRight, Building2, Globe, Smartphone, UserRound } from "lucide-react";

const entradas = [
  {
    href: "/panel",
    titulo: "Oficina",
    detalle: "Socios y gestión: departamentos, inspecciones, tareas y el día de hoy.",
    icono: Building2,
  },
  {
    href: "/m",
    titulo: "Limpieza y mantenimiento",
    detalle: "La app del celular: salidas del día y revisión de la hoja de cada depa.",
    icono: Smartphone,
  },
  { href: "/propietario", titulo: "Propietarios", detalle: "Estado de cuenta y cómo van sus departamentos.", icono: UserRound },
  { href: "/web", titulo: "Web pública", detalle: "Catálogo por zona y reservas para huéspedes.", icono: Globe },
];

export default function Inicio() {
  return (
    <main className="min-h-dvh bg-rail text-rail-ink">
      <div className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-12 px-6 py-16 lg:flex-row lg:items-center lg:gap-20">
        <div className="max-w-md">
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-white text-balance lg:text-5xl">Rentas Mazatlán</h1>
          <p className="mt-4 text-lg leading-relaxed text-rail-ink/85">
            Departamentos, huéspedes, limpieza, inspecciones y finanzas en un solo lugar, de Marina a Centro Histórico.
          </p>
          <div className="mt-8 flex flex-wrap gap-2" aria-hidden="true">
            {[
              ["Marina", "#5aa5cf"],
              ["Cerritos", "#e0a64a"],
              ["Malecón", "#f07a6f"],
              ["Zona Dorada", "#5fbf8a"],
              ["Centro Histórico", "#e46aac"],
            ].map(([z, c]) => (
              <span key={z} className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-2.5 py-1 text-xs text-white/90">
                <span className="size-1.5 rounded-full" style={{ background: c }} />
                {z}
              </span>
            ))}
          </div>
          <p className="mt-10 text-xs text-rail-ink/60">Demo con datos de ejemplo.</p>
        </div>

        <nav className="w-full max-w-md divide-y divide-white/10 overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10" aria-label="Entrar a la demo">
          {entradas.map(({ href, titulo, detalle, icono: Icono }) => {
            const contenido = (
              <>
                <Icono className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} />
                <span className="flex-1">
                  <span className="flex items-center gap-2 font-medium text-white">
                    {titulo}
                    {!href && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-normal text-rail-ink">Pronto</span>}
                  </span>
                  <span className="mt-0.5 block text-sm text-rail-ink/75">{detalle}</span>
                </span>
                {href && <ArrowRight className="mt-0.5 size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />}
              </>
            );
            return href ? (
              <Link key={titulo} href={href} className="group flex gap-4 px-5 py-5 transition-colors duration-150 hover:bg-white/[0.06]">
                {contenido}
              </Link>
            ) : (
              <div key={titulo} className="flex gap-4 px-5 py-5 opacity-60">
                {contenido}
              </div>
            );
          })}
        </nav>
      </div>
    </main>
  );
}
