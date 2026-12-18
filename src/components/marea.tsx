"use client";

import Link from "next/link";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { useMemo } from "react";
import { isoDia } from "@/lib/formato";
import type { Departamento, Reserva, Zona } from "@/lib/tipos";

/**
 * La "marea de ocupación": una tira de noches por departamento, teñida con el color de su zona.
 * Cada celda es una noche; el día de hoy queda marcado.
 */
export function Marea({
  departamentos,
  reservas,
  zonas,
  desde = -10,
  dias = 35,
  compacta = false,
}: {
  departamentos: Departamento[];
  reservas: Reserva[];
  zonas: Zona[];
  desde?: number;
  dias?: number;
  /** Sin nombres ni zona: para un solo depa en espacios angostos. */
  compacta?: boolean;
}) {
  const hoy = new Date();
  const fechas = useMemo(() => Array.from({ length: dias }, (_, i) => isoDia(addDays(hoy, desde + i))), [dias, desde]); // eslint-disable-line react-hooks/exhaustive-deps
  const hoyIso = isoDia(hoy);

  const ocupadas = useMemo(() => {
    const mapa = new Map<string, Set<string>>();
    for (const r of reservas) {
      if (r.estado === "cancelada") continue;
      let s = mapa.get(r.departamentoId);
      if (!s) mapa.set(r.departamentoId, (s = new Set()));
      for (const f of fechas) if (f >= r.entrada && f < r.salida) s.add(f);
    }
    return mapa;
  }, [reservas, fechas]);

  const columnas = compacta ? "1fr" : "180px 1fr 44px";
  const porZona = zonas
    .map((z) => ({ zona: z, depas: departamentos.filter((d) => d.zonaId === z.id) }))
    .filter((g) => g.depas.length);

  return (
    <div className={compacta ? "" : "overflow-x-auto"}>
      <div className={compacta ? "" : "min-w-[760px]"}>
        <div className="grid items-end gap-x-3 pb-2" style={{ gridTemplateColumns: columnas }}>
          {!compacta && <span />}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${dias}, minmax(0, 1fr))` }}>
            {fechas.map((f, i) => {
              const d = addDays(hoy, desde + i);
              const esLunes = compacta ? i === dias - 1 : d.getDay() === 1;
              return (
                <span key={f} className={`overflow-visible whitespace-nowrap text-center text-[10px] cifras ${f === hoyIso ? "font-semibold text-ink" : "text-ink-3"}`}>
                  {f === hoyIso ? "Hoy" : esLunes || i === 0 ? format(d, "d MMM", { locale: es }) : ""}
                </span>
              );
            })}
          </div>
          {!compacta && <span className="text-right text-[10px] text-ink-3">Ocup.</span>}
        </div>

        {porZona.map(({ zona, depas }) => (
          <div key={zona.id} className="py-2">
            <p className={`pb-1.5 text-xs font-semibold ${compacta ? "hidden" : ""}`} style={{ color: zona.color }}>
              {zona.nombre}
            </p>
            <div className="space-y-[3px]">
              {depas.map((d) => {
                const set = ocupadas.get(d.id) ?? new Set();
                const futuras = fechas.filter((f) => f >= hoyIso);
                const pct = Math.round((futuras.filter((f) => set.has(f)).length / futuras.length) * 100);
                return (
                  <div key={d.id} className="grid items-center gap-x-3" style={{ gridTemplateColumns: columnas }}>
                    {!compacta && <Link href={`/departamentos/${d.id}`} className="truncate text-xs text-ink-2 hover:text-ink hover:underline underline-offset-2">
                      {d.nombre}
                    </Link>}
                    <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${dias}, minmax(0, 1fr))` }}>
                      {fechas.map((f) => {
                        const lleno = set.has(f);
                        const pasado = f < hoyIso;
                        return (
                          <span
                            key={f}
                            title={`${d.nombre} · ${f}${lleno ? " · ocupado" : " · libre"}`}
                            className={`h-3.5 rounded-[3px] ${f === hoyIso ? "ring-1 ring-ink ring-offset-1 ring-offset-surface" : ""}`}
                            style={{
                              background: lleno ? zona.color : "var(--sunken)",
                              opacity: lleno && pasado ? 0.45 : 1,
                            }}
                          />
                        );
                      })}
                    </div>
                    {!compacta && <span className="text-right text-xs cifras text-ink-2">{pct}%</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
