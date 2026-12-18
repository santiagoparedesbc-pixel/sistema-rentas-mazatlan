"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { canalNombre, dinero, fechaCorta, isoDia, noches } from "@/lib/formato";
import type { Reserva } from "@/lib/tipos";
import { Boton, CargandoPagina, Encabezado, Etiqueta, Panel, ZonaChip } from "@/components/ui";

const DIAS = 21;

/** Temporadas de Mazatlán usadas para la tarifa. */
function temporada(iso: string): "festiva" | "alta" | null {
  const md = iso.slice(5);
  if (md >= "12-20" || md <= "01-06") return "festiva";
  if (md >= "07-01" && md <= "08-20") return "alta";
  return null;
}

export default function Calendario() {
  const listo = useListo();
  const datos = useDatos();
  const [zona, setZona] = useState<string | null>(null);
  const [inicio, setInicio] = useState(() => isoDia(addDays(new Date(), -3)));
  const [elegida, setElegida] = useState<Reserva | null>(null);
  if (!listo) return <CargandoPagina />;

  const ix = indices(datos);
  const hoy = isoDia(new Date());
  const fechas = Array.from({ length: DIAS }, (_, i) => isoDia(addDays(parseISO(inicio), i)));
  const fin = fechas[fechas.length - 1];
  const depas = datos.departamentos.filter((d) => !zona || d.zonaId === zona);
  const columnas = `repeat(${DIAS}, minmax(34px, 1fr))`;

  const mover = (n: number) => setInicio(isoDia(addDays(parseISO(inicio), n)));

  return (
    <div className="aparecer">
      <Encabezado
        titulo="Calendario"
        detalle="Reservas de Airbnb, Booking, Vrbo y directas en una sola vista. Toca una reserva para ver el detalle."
        acciones={
          <>
            <Boton variante="secundario" onClick={() => mover(-7)} aria-label="Semana anterior"><ChevronLeft className="size-4" /></Boton>
            <Boton variante="secundario" onClick={() => setInicio(isoDia(addDays(new Date(), -3)))}>Hoy</Boton>
            <Boton variante="secundario" onClick={() => mover(7)} aria-label="Semana siguiente"><ChevronRight className="size-4" /></Boton>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setZona(null)} className={`presionable h-8 rounded-full border px-3 text-xs font-medium ${!zona ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2"}`}>Todas las zonas</button>
        {datos.zonas.map((z) => (
          <button
            key={z.id}
            onClick={() => setZona(zona === z.id ? null : z.id)}
            aria-pressed={zona === z.id}
            className="presionable inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium"
            style={zona === z.id ? { background: z.color, borderColor: z.color, color: "white" } : { borderColor: "var(--line-strong)", background: "var(--surface)", color: "var(--ink-2)" }}
          >
            <span className="size-1.5 rounded-full" style={{ background: zona === z.id ? "white" : z.color }} />
            {z.nombre}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Panel>
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              <div className="sticky top-0 z-10 grid border-b border-line bg-surface" style={{ gridTemplateColumns: `200px ${columnas}` }}>
                <div className="px-4 py-2 text-xs text-ink-3 first-letter:uppercase">{format(parseISO(inicio), "MMMM yyyy", { locale: es })}</div>
                {fechas.map((f) => {
                  const t = temporada(f);
                  return (
                    <div key={f} className={`border-l border-line py-1.5 text-center ${f === hoy ? "bg-accent-soft" : ""}`}>
                      <p className="text-[10px] uppercase text-ink-3">{format(parseISO(f), "EEEEEE", { locale: es })}</p>
                      <p className={`text-sm cifras ${f === hoy ? "font-semibold text-accent" : ""}`}>{format(parseISO(f), "d")}</p>
                      <span className={`mx-auto mt-1 block h-1 w-5 rounded-full ${t === "festiva" ? "bg-falta" : t === "alta" ? "bg-sucio" : "bg-transparent"}`} title={t === "festiva" ? "Temporada festiva" : t === "alta" ? "Temporada alta" : undefined} />
                    </div>
                  );
                })}
              </div>
              {depas.map((d) => {
                const z = ix.zona.get(d.zonaId)!;
                const rs = datos.reservas.filter((r) => r.departamentoId === d.id && r.estado !== "cancelada" && r.salida > inicio && r.entrada <= fin);
                return (
                  <div key={d.id} className="grid border-b border-line last:border-0" style={{ gridTemplateColumns: `200px ${columnas}` }}>
                    <Link href={`/departamentos/${d.id}`} className="flex items-center gap-2 truncate px-4 py-2 text-sm hover:underline underline-offset-2">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: z.color }} />
                      <span className="truncate">{d.nombre}</span>
                    </Link>
                    <div className="relative grid" style={{ gridColumn: `2 / span ${DIAS}`, gridTemplateColumns: columnas }}>
                      {fechas.map((f, i) => (
                        <span key={f} className={`border-l border-line ${f === hoy ? "bg-accent-soft/60" : ""}`} style={{ gridColumn: i + 1, gridRow: 1 }} />
                      ))}
                      {rs.map((r) => {
                        const s = Math.max(0, differenceInCalendarDays(parseISO(r.entrada), parseISO(inicio)));
                        const e = Math.min(DIAS, differenceInCalendarDays(parseISO(r.salida), parseISO(inicio)));
                        const h = ix.huesped.get(r.huespedId)!;
                        const activa = elegida?.id === r.id;
                        return (
                          <button
                            key={r.id}
                            onClick={() => setElegida(r)}
                            className={`presionable z-[1] my-1.5 mx-[2px] truncate rounded-md px-2 text-left text-xs font-medium text-white ${activa ? "ring-2 ring-ink ring-offset-1" : ""}`}
                            style={{ gridColumn: `${s + 1} / ${e + 1}`, gridRow: 1, background: z.color, opacity: r.salida <= hoy ? 0.55 : 1 }}
                            title={`${h.nombre} · ${fechaCorta(r.entrada)} – ${fechaCorta(r.salida)} · ${canalNombre[r.canal]}`}
                          >
                            {h.nombre.split(" ")[0]} · {canalNombre[r.canal]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>

        <Panel titulo="Reserva" className="xl:sticky xl:top-6">
          {!elegida ? (
            <p className="px-4 py-6 text-sm text-ink-2">Toca una barra del calendario para ver la reserva, el huésped y lo que se cobró.</p>
          ) : (
            (() => {
              const d = ix.depa.get(elegida.departamentoId)!;
              const h = ix.huesped.get(elegida.huespedId)!;
              const otras = datos.reservas.filter((r) => r.huespedId === h.id).length;
              return (
                <div className="aparecer">
                  <div className="px-4 pt-4 pb-3">
                    <ZonaChip zona={ix.zona.get(d.zonaId)} />
                    <p className="mt-2 font-semibold">{d.nombre}</p>
                    <p className="text-sm text-ink-2 cifras">{fechaCorta(elegida.entrada)} – {fechaCorta(elegida.salida)} · {noches(elegida.entrada, elegida.salida)} noches</p>
                  </div>
                  <dl className="divide-y divide-line border-t border-line text-sm">
                    <div className="px-4 py-2.5"><dt className="text-xs text-ink-3">Huésped</dt><dd className="font-medium">{h.nombre}</dd><dd className="text-ink-2">{h.ciudadOrigen} · {h.telefono}</dd>{otras > 1 && <dd className="mt-1"><Etiqueta tono="acento">Ha venido {otras} veces</Etiqueta></dd>}</div>
                    <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Canal</dt><dd>{canalNombre[elegida.canal]}</dd></div>
                    <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Personas</dt><dd className="cifras">{elegida.huespedes}</dd></div>
                    <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Total</dt><dd className="cifras">{dinero(elegida.total)}</dd></div>
                    <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Depósito</dt><dd className="cifras">{dinero(elegida.deposito)}</dd></div>
                  </dl>
                </div>
              );
            })()
          )}
        </Panel>
      </div>
      <p className="mt-3 flex items-center gap-4 text-xs text-ink-3">
        <span className="inline-flex items-center gap-1.5"><span className="h-1 w-5 rounded-full bg-falta" /> Temporada festiva (tarifa más alta)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1 w-5 rounded-full bg-sucio" /> Temporada alta</span>
      </p>
    </div>
  );
}
