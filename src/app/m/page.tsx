"use client";

import Link from "next/link";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useDatos, useListo, useSesion } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { fechaLarga, hoyISO, iniciales } from "@/lib/formato";
import { Esqueleto, Sello, ZonaChip } from "@/components/ui";
import { SelectorVista } from "@/components/selector-vista";

export default function InicioMovil() {
  const listo = useListo();
  const datos = useDatos();
  const { personaId, elegir } = useSesion();

  if (!listo)
    return (
      <div className="p-4">
        <Esqueleto className="h-32" />
        <Esqueleto className="mt-8 h-20" />
        <Esqueleto className="mt-2 h-20" />
        <Esqueleto className="mt-2 h-20" />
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
    const contenido = (
      <>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold">{depa.nombre}</p>
          <div className="mt-1 flex items-center gap-2">
            <ZonaChip zona={ix.zona.get(depa.zonaId)} />
            <span className="text-xs text-ink-3 cifras">· {depa.hoja.reduce((n, a) => n + a.articulos.length, 0)} artículos</span>
          </div>
        </div>
        {ok ? (
          <span className="inline-flex h-8 items-center gap-1 rounded-full bg-ok-soft px-2 text-xs font-medium text-ok"><Check className="size-4" />Lista</span>
        ) : (
          <span className="inline-flex h-10 items-center gap-1 rounded-lg bg-ink pr-2 pl-4 text-sm font-medium text-white">Revisar<ChevronRight className="size-4" /></span>
        )}
      </>
    );
    return (
      <li key={reservaId}>
        {ok ? (
          <div className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4 opacity-70">{contenido}</div>
        ) : (
          <Link href={`/m/inspeccion/${r.id}`} className="presionable flex items-center gap-4 rounded-xl border border-line bg-surface p-4 active:bg-ground">
            {contenido}
          </Link>
        )}
      </li>
    );
  };

  return (
    <div className="pb-12">
      <header className="border-b border-line bg-surface px-4 pt-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <Sello />
          <SelectorVista actual="limpieza" />
        </div>
        <p className="mt-6 text-sm text-ink-2 first-letter:uppercase">{fechaLarga(hoy)}</p>
        <div className="mt-2 flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sunken text-sm font-semibold">{yo ? iniciales(yo.nombre) : "?"}</span>
          <div className="relative min-w-0 flex-1">
            <label className="text-xs text-ink-3" htmlFor="persona">Hola,</label>
            <select id="persona" value={personaId} onChange={(e) => elegir(e.target.value)} className="block w-full appearance-none bg-transparent pr-8 text-2xl leading-8 font-semibold tracking-[-0.02em] focus:outline-none">
              {equipo.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 bottom-2 size-4 text-ink-3" />
          </div>
        </div>
        <p className="mt-6 text-sm cifras">{mias.length === 0 ? "Hoy no tienes salidas asignadas." : `${hechas} de ${mias.length} salidas revisadas`}</p>
        {mias.length > 0 && (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-marca transition-[width] duration-500" style={{ width: `${(hechas / mias.length) * 100}%`, transitionTimingFunction: "var(--ease-out)" }} />
          </div>
        )}
      </header>

      <div className="px-4 pt-8">
        <section>
          <h2 className="pb-2 text-sm font-semibold">Mis salidas de hoy</h2>
          {mias.length ? (
            <ul className="escalon space-y-2">{mias.map((r) => fila(r.id))}</ul>
          ) : (
            <p className="rounded-xl border border-dashed border-line-strong p-6 text-center text-sm text-ink-2">Elige tu nombre arriba o toma una salida del resto del equipo.</p>
          )}
        </section>
        {otras.length > 0 && (
          <section className="mt-8">
            <h2 className="pb-2 text-sm font-semibold text-ink-2">Resto del equipo</h2>
            <ul className="space-y-2">{otras.map((r) => fila(r.id))}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
