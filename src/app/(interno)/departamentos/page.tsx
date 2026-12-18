"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { addDays } from "date-fns";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { totalArticulos } from "@/lib/calculos";
import { dinero, hoyISO, isoDia } from "@/lib/formato";
import type { Departamento } from "@/lib/tipos";
import { CargandoPagina, Encabezado, FiltroZonas, Panel, Vacio, ZonaChip, useFlip } from "@/components/ui";

type Orden = "nombre" | "tarifa" | "ocupacion" | "articulos";

export default function Departamentos() {
  const listo = useListo();
  const datos = useDatos();
  const [zona, setZona] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [orden, setOrden] = useState<{ por: Orden; desc: boolean }>({ por: "nombre", desc: false });
  const tabla = useFlip<HTMLTableSectionElement>(`${orden.por}${orden.desc}${zona}${texto}`);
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

  const clave: Record<Orden, (d: Departamento) => number | string> = {
    nombre: (d) => d.nombre,
    tarifa: (d) => d.tarifas.baja,
    ocupacion: (d) => ocupacion(d.id),
    articulos: (d) => totalArticulos(d),
  };

  const q = texto.trim().toLowerCase();
  const lista = datos.departamentos
    .filter((d) => (!zona || d.zonaId === zona) && (!q || d.nombre.toLowerCase().includes(q) || ix.propietario.get(d.propietarioId)?.nombre.toLowerCase().includes(q)))
    .sort((a, b) => {
      const x = clave[orden.por](a);
      const y = clave[orden.por](b);
      const r = typeof x === "string" ? x.localeCompare(y as string, "es") : x - (y as number);
      return orden.desc ? -r : r;
    });

  const columna = (por: Orden, children: string, derecha = false) => {
    const activa = orden.por === por;
    const Flecha = orden.desc ? ArrowDown : ArrowUp;
    return (
      <th key={por} className={`px-4 py-2 font-medium ${derecha ? "text-right" : ""}`} aria-sort={activa ? (orden.desc ? "descending" : "ascending") : "none"}>
        <button
          onClick={() => setOrden({ por, desc: activa ? !orden.desc : por !== "nombre" })}
          className={`inline-flex items-center gap-1 rounded hover:text-ink ${activa ? "text-ink" : ""}`}
        >
          {children}
          <Flecha className={`size-3 transition-opacity duration-200 ${activa ? "opacity-100" : "opacity-0"}`} />
        </button>
      </th>
    );
  };

  return (
    <div className="aparecer">
      <Encabezado titulo="Departamentos" detalle={`${datos.departamentos.length} departamentos administrados en Mazatlán. Toca un encabezado para ordenar.`} />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-3" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar depa o propietario"
            aria-label="Buscar depa o propietario"
            className="h-10 w-72 max-w-full rounded-lg border border-line-strong bg-surface pr-4 pl-10 text-sm placeholder:text-ink-3 focus:border-marca focus:outline-none"
          />
        </div>
        <FiltroZonas zonas={datos.zonas} valor={zona} onCambiar={setZona} cuenta={(z) => datos.departamentos.filter((d) => d.zonaId === z).length} />
      </div>

      <Panel>
        {lista.length === 0 ? (
          <Vacio titulo="Sin resultados" detalle="Ningún departamento coincide con la búsqueda. Prueba con otro nombre o quita el filtro de zona." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-sm whitespace-nowrap">
              <thead>
                <tr className="h-10 border-b border-line text-left text-xs text-ink-3">
                  {columna("nombre", "Departamento")}
                  <th className="px-4 py-2 font-medium">Zona</th>
                  <th className="px-4 py-2 font-medium">Rec. · baños · cap.</th>
                  <th className="px-4 py-2 font-medium">Propietario</th>
                  {columna("tarifa", "Tarifa baja", true)}
                  {columna("ocupacion", "Ocupación 30 días", true)}
                  {columna("articulos", "Artículos en hoja", true)}
                </tr>
              </thead>
              <tbody ref={tabla} className="divide-y divide-line">
                {lista.map((d) => {
                  const oc = ocupacion(d.id);
                  const z = ix.zona.get(d.zonaId);
                  return (
                    <tr key={d.id} data-flip={d.id} className="group relative h-12 bg-surface hover:bg-ground">
                      <td className="px-4">
                        <Link href={`/departamentos/${d.id}`} className="font-medium after:absolute after:inset-0 group-hover:underline">
                          {d.nombre}
                        </Link>
                      </td>
                      <td className="px-4"><ZonaChip zona={z} /></td>
                      <td className="px-4 cifras text-ink-2">{d.recamaras} · {d.banos} · {d.capacidad}</td>
                      <td className="px-4 text-ink-2">{ix.propietario.get(d.propietarioId)?.nombre}</td>
                      <td className="px-4 text-right cifras">{dinero(d.tarifas.baja)}</td>
                      <td className="px-4">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-sunken">
                            <div className="h-full rounded-full" style={{ width: `${oc}%`, background: z?.color }} />
                          </div>
                          <span className="w-10 text-right cifras text-ink-2">{oc}%</span>
                        </div>
                      </td>
                      <td className="px-4 text-right cifras text-ink-2">{totalArticulos(d)}</td>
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
