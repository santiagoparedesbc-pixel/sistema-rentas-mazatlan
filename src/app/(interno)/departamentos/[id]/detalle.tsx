"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { describirModelo, diferencias, inspeccionEntrada } from "@/lib/calculos";
import { canalNombre, dinero, fechaCorta, hoyISO, noches } from "@/lib/formato";
import { CargandoPagina, Etiqueta, Panel, Vacio, ZonaChip } from "@/components/ui";
import { EditorHoja } from "@/components/editor-hoja";
import { Marea } from "@/components/marea";

export function DetalleDepartamento({ id }: { id: string }) {
  const listo = useListo();
  const datos = useDatos();
  const [pestana, setPestana] = useState<"resumen" | "hoja">("resumen");
  if (!listo) return <CargandoPagina />;

  const depa = datos.departamentos.find((d) => d.id === id);
  if (!depa)
    return <Vacio titulo="No encontramos este departamento" detalle="Puede que se haya reiniciado la demo." accion={<Link href="/departamentos" className="text-sm text-accent">Volver a departamentos</Link>} />;

  const ix = indices(datos);
  const zona = ix.zona.get(depa.zonaId);
  const prop = ix.propietario.get(depa.propietarioId)!;
  const hoy = hoyISO();
  const reservas = datos.reservas.filter((r) => r.departamentoId === depa.id).sort((a, b) => (a.entrada < b.entrada ? 1 : -1));
  const proximas = reservas.filter((r) => r.salida >= hoy).reverse();
  const salidas = datos.inspecciones
    .filter((i) => i.departamentoId === depa.id && i.tipo === "salida" && i.cerradaEn)
    .sort((a, b) => (a.cerradaEn! < b.cerradaEn! ? 1 : -1))
    .slice(0, 6);

  const mesInicio = hoy.slice(0, 7);
  const movsMes = datos.movimientos.filter((m) => m.departamentoId === depa.id && m.fecha.startsWith(mesInicio));
  const ingresos = movsMes.filter((m) => m.tipo === "ingreso").reduce((n, m) => n + m.monto, 0);
  const gastos = movsMes.filter((m) => m.tipo === "gasto").reduce((n, m) => n + m.monto, 0);

  return (
    <div className="aparecer">
      <Link href="/departamentos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" />
        Departamentos
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-4 pb-5">
        <div>
          <div className="mb-2"><ZonaChip zona={zona} /></div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">{depa.nombre}</h1>
          <p className="mt-1 text-sm text-ink-2">{depa.direccion}</p>
        </div>
        <p className="text-sm text-ink-2 cifras">
          {depa.recamaras} rec. · {depa.banos} baños · hasta {depa.capacidad} personas · {depa.metros} m²
        </p>
      </header>

      <div className="mb-6 flex gap-1 border-b border-line" role="tablist">
        {([
          ["resumen", "Resumen"],
          ["hoja", "Hoja de inventario"],
        ] as const).map(([k, t]) => (
          <button
            key={k}
            role="tab"
            aria-selected={pestana === k}
            onClick={() => setPestana(k)}
            className={`-mb-px border-b-2 px-3 pb-2.5 text-sm font-medium transition-colors duration-150 ${pestana === k ? "border-accent text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {pestana === "hoja" ? (
        <EditorHoja
          key={depa.id}
          depa={depa}
          otros={datos.departamentos.filter((d) => d.id !== depa.id)}
          onGuardar={(hoja) => datos.guardarHoja(depa.id, hoja)}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <Panel titulo="Próximas reservas">
              {proximas.length === 0 ? (
                <Vacio titulo="Sin reservas próximas" detalle="Este depa está libre los próximos días." />
              ) : (
                <ul className="divide-y divide-line">
                  {proximas.map((r) => {
                    const h = ix.huesped.get(r.huespedId)!;
                    return (
                      <li key={r.id} className="flex items-center gap-4 px-4 py-3 text-sm">
                        <span className="w-28 shrink-0 cifras text-ink-2">{fechaCorta(r.entrada)} – {fechaCorta(r.salida)}</span>
                        <span className="min-w-0 flex-1 truncate font-medium">{h.nombre}</span>
                        <span className="hidden text-ink-3 sm:inline cifras">{noches(r.entrada, r.salida)} noches</span>
                        <Etiqueta>{canalNombre[r.canal]}</Etiqueta>
                        <span className="w-20 text-right cifras">{dinero(r.total)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            <Panel titulo="Últimas inspecciones de salida">
              {salidas.length === 0 ? (
                <Vacio titulo="Aún no hay inspecciones" detalle="Cuando limpieza cierre la primera revisión de salida, aparecerá aquí." />
              ) : (
                <ul className="divide-y divide-line">
                  {salidas.map((i) => {
                    const difs = diferencias(depa, i, inspeccionEntrada(datos, i.reservaId));
                    return (
                      <li key={i.id}>
                        <Link href={`/inspecciones/${i.id}`} className="flex items-center gap-4 px-4 py-3 text-sm hover:bg-ground">
                          <span className="w-28 shrink-0 cifras text-ink-2">{fechaCorta(i.cerradaEn!.slice(0, 10))}</span>
                          <span className="min-w-0 flex-1 truncate text-ink-2">{ix.persona.get(i.personalId)?.nombre}</span>
                          {difs.length ? <Etiqueta tono="aviso">{difs.length} diferencia{difs.length > 1 ? "s" : ""}</Etiqueta> : <Etiqueta tono="ok">Completo</Etiqueta>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            <Panel titulo="Ocupación">
              <div className="px-4 py-3">
                <Marea departamentos={[depa]} reservas={reservas} zonas={datos.zonas} desde={-20} dias={50} />
              </div>
            </Panel>
          </div>

          <div className="space-y-5">
            <Panel titulo="Propietario">
              <div className="space-y-1 px-4 py-3 text-sm">
                <p className="font-medium">{prop.nombre}</p>
                <p className="text-ink-2">{describirModelo(prop)}</p>
                <p className="text-ink-3 cifras">{prop.telefono} · {prop.correo}</p>
              </div>
            </Panel>
            <Panel titulo="Este mes">
              <dl className="divide-y divide-line text-sm">
                <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Ingresos</dt><dd className="cifras">{dinero(ingresos)}</dd></div>
                <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Gastos</dt><dd className="cifras">−{dinero(gastos)}</dd></div>
                <div className="flex justify-between px-4 py-2.5 font-medium"><dt>Neto</dt><dd className="cifras">{dinero(ingresos - gastos)}</dd></div>
              </dl>
            </Panel>
            <Panel titulo="Tarifas por noche">
              <dl className="divide-y divide-line text-sm">
                <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Temporada baja</dt><dd className="cifras">{dinero(depa.tarifas.baja)}</dd></div>
                <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Temporada alta</dt><dd className="cifras">{dinero(depa.tarifas.alta)}</dd></div>
                <div className="flex justify-between px-4 py-2.5"><dt className="text-ink-2">Semana Santa, Carnaval y fin de año</dt><dd className="cifras">{dinero(depa.tarifas.festiva)}</dd></div>
              </dl>
            </Panel>
            <Panel titulo="Amenidades">
              <div className="flex flex-wrap gap-1.5 px-4 py-3">
                {depa.amenidades.map((a) => (
                  <Etiqueta key={a}>{a}</Etiqueta>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
