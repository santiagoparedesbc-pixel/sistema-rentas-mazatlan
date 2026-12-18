"use client";

import Link from "next/link";
import { useState } from "react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { diferencias, inspeccionEntrada } from "@/lib/calculos";
import { fechaCorta, horaCorta } from "@/lib/formato";
import { CargandoPagina, Encabezado, Etiqueta, Panel, Vacio, ZonaChip } from "@/components/ui";

export default function Inspecciones() {
  const listo = useListo();
  const datos = useDatos();
  const [filtro, setFiltro] = useState<"diferencias" | "pendientes" | "todas">("pendientes");
  if (!listo) return <CargandoPagina />;

  const ix = indices(datos);
  const filas = datos.inspecciones
    .filter((i) => i.tipo === "salida" && i.cerradaEn)
    .map((i) => {
      const depa = ix.depa.get(i.departamentoId)!;
      const difs = diferencias(depa, i, inspeccionEntrada(datos, i.reservaId));
      const atendida =
        datos.tareas.some((t) => t.inspeccionId === i.id && t.tipo !== "limpieza") ||
        datos.movimientos.some((m) => m.categoria === "cargo_huesped" && m.reservaId === i.reservaId);
      return { i, depa, difs, atendida };
    })
    .sort((a, b) => (a.i.cerradaEn! < b.i.cerradaEn! ? 1 : -1));

  const visibles = filas.filter((f) =>
    filtro === "todas" ? true : filtro === "diferencias" ? f.difs.length > 0 : f.difs.length > 0 && !f.atendida,
  );
  const cuenta = {
    pendientes: filas.filter((f) => f.difs.length && !f.atendida).length,
    diferencias: filas.filter((f) => f.difs.length).length,
    todas: filas.length,
  };

  return (
    <div className="aparecer">
      <Encabezado
        titulo="Inspecciones de salida"
        detalle="Cada salida se compara automáticamente contra la revisión de entrada de la misma reserva."
      />
      <div className="mb-4 inline-flex rounded-[10px] border border-line-strong bg-surface p-0.5" role="tablist">
        {([
          ["pendientes", "Por atender"],
          ["diferencias", "Con diferencias"],
          ["todas", "Todas"],
        ] as const).map(([k, t]) => (
          <button
            key={k}
            role="tab"
            aria-selected={filtro === k}
            onClick={() => setFiltro(k)}
            className={`presionable h-8 rounded-[8px] px-3 text-sm ${filtro === k ? "bg-ink font-medium text-white" : "text-ink-2 hover:text-ink"}`}
          >
            {t} <span className="cifras opacity-70">{cuenta[k]}</span>
          </button>
        ))}
      </div>

      <Panel>
        {visibles.length === 0 ? (
          <Vacio titulo="Nada por atender" detalle="Todas las diferencias de las últimas salidas ya tienen una tarea o un cargo." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-3">
                  <th className="px-4 py-2.5 font-medium">Fecha</th>
                  <th className="px-4 py-2.5 font-medium">Departamento</th>
                  <th className="px-4 py-2.5 font-medium">Zona</th>
                  <th className="px-4 py-2.5 font-medium">Revisó</th>
                  <th className="px-4 py-2.5 font-medium">Resultado</th>
                  <th className="px-4 py-2.5 font-medium">Seguimiento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibles.map(({ i, depa, difs, atendida }) => (
                  <tr key={i.id} className="group relative hover:bg-ground">
                    <td className="px-4 py-3 cifras text-ink-2">
                      {fechaCorta(i.cerradaEn!.slice(0, 10))} <span className="text-ink-3">{horaCorta(i.cerradaEn!)}</span>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/inspecciones/${i.id}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-2">
                        {depa.nombre}
                      </Link>
                    </td>
                    <td className="px-4 py-3"><ZonaChip zona={ix.zona.get(depa.zonaId)} /></td>
                    <td className="px-4 py-3 text-ink-2">{ix.persona.get(i.personalId)?.nombre}</td>
                    <td className="px-4 py-3">
                      {difs.length === 0 ? (
                        <Etiqueta tono="ok">Completo</Etiqueta>
                      ) : (
                        <span className="flex flex-wrap gap-1">
                          {difs.filter((d) => d.estado === "falta").length > 0 && <Etiqueta tono="aviso">{difs.filter((d) => d.estado === "falta").length} faltante(s)</Etiqueta>}
                          {difs.filter((d) => d.estado === "danado").length > 0 && <Etiqueta tono="alerta">{difs.filter((d) => d.estado === "danado").length} dañado(s)</Etiqueta>}
                          {difs.filter((d) => d.estado === "sucio").length > 0 && <Etiqueta>{difs.filter((d) => d.estado === "sucio").length} sucio(s)</Etiqueta>}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-2">{difs.length === 0 ? "—" : atendida ? "Atendida" : <span className="font-medium text-falta">Por atender</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
