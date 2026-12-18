"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { addDays } from "date-fns";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { totalArticulos } from "@/lib/calculos";
import { dinero, hoyISO, isoDia } from "@/lib/formato";
import { CargandoPagina, Encabezado, Panel, Vacio, ZonaChip } from "@/components/ui";

export default function Departamentos() {
  const listo = useListo();
  const datos = useDatos();
  const [zona, setZona] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  if (!listo) return <CargandoPagina />;

  const ix = indices(datos);
  const hoy = hoyISO();
  const fin = isoDia(addDays(new Date(), 30));
  const ocupacion = (depaId: string) => {
    let n = 0;
    for (const r of datos.reservas) {
      if (r.departamentoId !== depaId || r.estado === "cancelada") continue;
      const a = r.entrada > hoy ? r.entrada : hoy;
      const b = r.salida < fin ? r.salida : fin;
      if (b > a) n += (new Date(b).getTime() - new Date(a).getTime()) / 864e5;
    }
    return Math.round((n / 30) * 100);
  };

  const q = texto.trim().toLowerCase();
  const lista = datos.departamentos.filter(
    (d) =>
      (!zona || d.zonaId === zona) &&
      (!q || d.nombre.toLowerCase().includes(q) || ix.propietario.get(d.propietarioId)?.nombre.toLowerCase().includes(q)),
  );

  return (
    <div className="aparecer">
      <Encabezado titulo="Departamentos" detalle={`${datos.departamentos.length} departamentos administrados en Mazatlán`} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative mr-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar depa o propietario"
            className="h-9 w-64 rounded-[10px] border border-line-strong bg-surface pr-3 pl-9 text-sm placeholder:text-ink-3 focus:border-accent focus:outline-none"
          />
        </div>
        <button
          onClick={() => setZona(null)}
          className={`presionable h-8 rounded-full border px-3 text-xs font-medium ${!zona ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2 hover:border-ink-3"}`}
        >
          Todas las zonas
        </button>
        {datos.zonas.map((z) => {
          const activa = zona === z.id;
          return (
            <button
              key={z.id}
              onClick={() => setZona(activa ? null : z.id)}
              className="presionable inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium"
              style={activa ? { background: z.color, borderColor: z.color, color: "white" } : { borderColor: "var(--line-strong)", background: "var(--surface)", color: "var(--ink-2)" }}
              aria-pressed={activa}
            >
              <span className="size-1.5 rounded-full" style={{ background: activa ? "white" : z.color }} />
              {z.nombre}
              <span className="cifras opacity-70">{datos.departamentos.filter((d) => d.zonaId === z.id).length}</span>
            </button>
          );
        })}
      </div>

      <Panel>
        {lista.length === 0 ? (
          <Vacio titulo="Sin resultados" detalle="Ningún departamento coincide con la búsqueda. Prueba con otro nombre o quita el filtro de zona." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-3">
                  <th className="px-4 py-2.5 font-medium">Departamento</th>
                  <th className="px-4 py-2.5 font-medium">Zona</th>
                  <th className="px-4 py-2.5 font-medium">Recámaras · baños · cap.</th>
                  <th className="px-4 py-2.5 font-medium">Propietario</th>
                  <th className="px-4 py-2.5 text-right font-medium">Tarifa baja</th>
                  <th className="px-4 py-2.5 text-right font-medium">Ocupación 30 días</th>
                  <th className="px-4 py-2.5 text-right font-medium">Artículos en hoja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lista.map((d) => {
                  const oc = ocupacion(d.id);
                  const z = ix.zona.get(d.zonaId);
                  return (
                    <tr key={d.id} className="group hover:bg-ground">
                      <td className="px-4 py-3">
                        <Link href={`/departamentos/${d.id}`} className="font-medium group-hover:underline underline-offset-2">
                          {d.nombre}
                        </Link>
                      </td>
                      <td className="px-4 py-3"><ZonaChip zona={z} /></td>
                      <td className="px-4 py-3 cifras text-ink-2">{d.recamaras} · {d.banos} · {d.capacidad}</td>
                      <td className="px-4 py-3 text-ink-2">{ix.propietario.get(d.propietarioId)?.nombre}</td>
                      <td className="px-4 py-3 text-right cifras">{dinero(d.tarifas.baja)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-sunken">
                            <div className="h-full rounded-full" style={{ width: `${oc}%`, background: z?.color }} />
                          </div>
                          <span className="w-9 text-right cifras text-ink-2">{oc}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right cifras text-ink-2">{totalArticulos(d)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
