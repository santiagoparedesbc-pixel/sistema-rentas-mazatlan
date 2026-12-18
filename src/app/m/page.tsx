"use client";

import Link from "next/link";
import { Check, ChevronRight, Clock, LayoutDashboard } from "lucide-react";
import { useDatos, useListo, useSesion } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { fechaLarga, hoyISO, iniciales } from "@/lib/formato";
import { Esqueleto, ZonaChip } from "@/components/ui";

export default function InicioMovil() {
  const listo = useListo();
  const datos = useDatos();
  const { personaId, elegir } = useSesion();

  if (!listo)
    return (
      <div className="space-y-3 p-5">
        <Esqueleto className="h-24" />
        <Esqueleto className="h-20" />
        <Esqueleto className="h-20" />
      </div>
    );

  const ix = indices(datos);
  const hoy = hoyISO();
  const yo = ix.persona.get(personaId);
  const equipo = datos.personal.filter((p) => p.rol === "limpieza");
  const salidas = datos.reservas.filter((r) => r.salida === hoy && r.estado !== "cancelada");
  const tareaDe = (depaId: string) => datos.tareas.find((t) => t.tipo === "limpieza" && t.departamentoId === depaId && t.fecha === hoy);
  const revisada = (reservaId: string) => datos.inspecciones.find((i) => i.reservaId === reservaId && i.tipo === "salida" && i.cerradaEn);

  const mias = salidas.filter((r) => tareaDe(r.departamentoId)?.asignadoA === personaId);
  const otras = salidas.filter((r) => tareaDe(r.departamentoId)?.asignadoA !== personaId);
  const hechas = mias.filter((r) => revisada(r.id)).length;

  const fila = (reservaId: string) => {
    const r = ix.reserva.get(reservaId)!;
    const depa = ix.depa.get(r.departamentoId)!;
    const ok = revisada(r.id);
    return (
      <li key={reservaId}>
        <Link
          href={ok ? "#" : `/m/inspeccion/${r.id}`}
          aria-disabled={!!ok}
          className={`presionable flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-4 ${ok ? "pointer-events-none opacity-70" : "active:bg-ground"}`}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">{depa.nombre}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <ZonaChip zona={ix.zona.get(depa.zonaId)} />
              <span className="text-xs text-ink-3 cifras">{depa.hoja.reduce((n, a) => n + a.articulos.length, 0)} artículos</span>
            </div>
          </div>
          {ok ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-medium text-ok"><Check className="size-3.5" />Lista</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-accent">Revisar<ChevronRight className="size-4" /></span>
          )}
        </Link>
      </li>
    );
  };

  return (
    <div className="pb-10">
      <header className="bg-rail px-5 pt-8 pb-6 text-rail-ink">
        <div className="flex items-center justify-between">
          <p className="text-sm first-letter:uppercase">{fechaLarga(hoy)}</p>
          <Link href="/panel" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white">
            <LayoutDashboard className="size-3.5" /> Oficina
          </Link>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-white/12 text-sm font-semibold text-white">{yo ? iniciales(yo.nombre) : "?"}</span>
          <div className="min-w-0 flex-1">
            <label className="text-xs text-rail-ink/70" htmlFor="persona">Hola,</label>
            <select
              id="persona"
              value={personaId}
              onChange={(e) => elegir(e.target.value)}
              className="block w-full appearance-none bg-transparent text-xl font-semibold text-white focus:outline-none"
            >
              {equipo.map((p) => (
                <option key={p.id} value={p.id} className="text-ink">{p.nombre}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-5 text-sm cifras">
          {mias.length === 0 ? "Hoy no tienes salidas asignadas." : `${hechas} de ${mias.length} salidas revisadas`}
        </p>
        {mias.length > 0 && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${(hechas / mias.length) * 100}%`, transitionTimingFunction: "var(--ease-out)" }} />
          </div>
        )}
      </header>

      <div className="space-y-6 px-4 pt-5">
        <section>
          <h2 className="px-1 pb-2 text-sm font-semibold">Mis salidas de hoy</h2>
          {mias.length ? (
            <ul className="space-y-2">{mias.map((r) => fila(r.id))}</ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-2">
              Elige tu nombre arriba o toma una salida del resto del equipo.
            </p>
          )}
        </section>
        {otras.length > 0 && (
          <section>
            <h2 className="flex items-center gap-1.5 px-1 pb-2 text-sm font-semibold text-ink-2"><Clock className="size-4" /> Resto del equipo</h2>
            <ul className="space-y-2">{otras.map((r) => fila(r.id))}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
