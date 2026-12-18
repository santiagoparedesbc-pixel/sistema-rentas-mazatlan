"use client";

import Link from "next/link";
import { useState } from "react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { dinero, fechaCorta } from "@/lib/formato";
import type { Tarea, TipoTarea } from "@/lib/tipos";
import { Aviso, CargandoPagina, Encabezado, Etiqueta, Panel, Pestanas, Vacio, ZonaChip, useFlip } from "@/components/ui";

const tipoNombre: Record<TipoTarea, string> = { limpieza: "Limpieza", mantenimiento: "Mantenimiento", reposicion: "Reposición" };
const siguiente: Record<Tarea["estado"], Tarea["estado"]> = { pendiente: "en_proceso", en_proceso: "hecha", hecha: "pendiente" };
const estadoNombre: Record<Tarea["estado"], string> = { pendiente: "Pendiente", en_proceso: "En proceso", hecha: "Hecha" };

export default function Tareas() {
  const listo = useListo();
  const datos = useDatos();
  const [tipo, setTipo] = useState<TipoTarea | "todas">("todas");
  const [aviso, setAviso] = useState<{ texto: string; deshacer: () => void } | null>(null);
  const firma = datos.tareas.map((t) => t.id + t.estado).join() + tipo;
  const abiertasRef = useFlip<HTMLUListElement>(firma);
  const hechasRef = useFlip<HTMLUListElement>(firma);
  if (!listo) return <CargandoPagina />;
  const ix = indices(datos);

  const abiertas = datos.tareas.filter((t) => t.estado !== "hecha" && (tipo === "todas" || t.tipo === tipo)).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  const hechas = datos.tareas
    .filter((t) => t.estado === "hecha" && (tipo === "todas" || t.tipo === tipo))
    .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
    .slice(0, 15);

  const avanzar = (t: Tarea) => {
    const antes = t.estado;
    const despues = siguiente[antes];
    datos.actualizarTarea(t.id, { estado: despues });
    if (despues === "hecha") setAviso({ texto: `“${t.titulo}” quedó hecha`, deshacer: () => datos.actualizarTarea(t.id, { estado: antes }) });
  };

  const lista = (tareas: Tarea[], ref: React.Ref<HTMLUListElement>) => (
    <ul ref={ref} className="divide-y divide-line">
      {tareas.map((t) => {
        const depa = ix.depa.get(t.departamentoId)!;
        return (
          <li key={t.id} data-flip={t.id} className="aparecer flex flex-wrap items-center gap-x-4 gap-y-1 bg-surface px-4 py-2 text-sm">
            <span className="w-16 shrink-0 cifras text-ink-3">{fechaCorta(t.fecha)}</span>
            <span className="w-28 shrink-0"><Etiqueta>{tipoNombre[t.tipo]}</Etiqueta></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{t.titulo}</span>
              <span className="flex items-center gap-2 text-xs text-ink-3">
                <Link href={`/departamentos/${depa.id}`} className="hover:underline">{depa.nombre}</Link>
                <ZonaChip zona={ix.zona.get(depa.zonaId)} />
              </span>
            </span>
            <span className="w-36 truncate text-ink-2">{ix.persona.get(t.asignadoA ?? "")?.nombre ?? "Sin asignar"}</span>
            <span className="w-16 text-right cifras text-ink-2">{t.costo ? dinero(t.costo) : ""}</span>
            <button
              onClick={() => avanzar(t)}
              className={`presionable h-8 w-28 rounded-full text-xs font-medium ${t.estado === "hecha" ? "bg-ok-soft text-ok" : t.estado === "en_proceso" ? "bg-marca-soft text-marca" : "bg-falta-soft text-falta"}`}
              title="Cambiar estado"
            >
              {estadoNombre[t.estado]}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="aparecer">
      <Encabezado titulo="Tareas" detalle="Limpiezas, mantenimientos y reposiciones. Toca el estado para avanzarlo." />
      <div className="mb-4">
        <Pestanas
          etiqueta="Tipo de tarea"
          valor={tipo}
          onCambiar={setTipo}
          opciones={(["todas", "limpieza", "mantenimiento", "reposicion"] as const).map((k) => [k, k === "todas" ? "Todas" : tipoNombre[k]] as const)}
        />
      </div>
      <div className="space-y-8">
        <Panel titulo={`Abiertas · ${abiertas.length}`}>
          {abiertas.length ? lista(abiertas, abiertasRef) : <Vacio titulo="Sin tareas abiertas" detalle="Las tareas nuevas salen de las inspecciones o se crean desde cada departamento." />}
        </Panel>
        <Panel titulo="Hechas recientemente">
          {hechas.length ? lista(hechas, hechasRef) : <Vacio titulo="Aún no hay tareas hechas" detalle="Cuando se completen, quedan aquí como historial." />}
        </Panel>
      </div>
      {aviso && <Aviso texto={aviso.texto} onDeshacer={aviso.deshacer} onCerrar={() => setAviso(null)} />}
    </div>
  );
}
