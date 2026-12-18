"use client";

import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { indices, salidasConDiferencias } from "@/lib/consultas";
import { canalNombre, fechaLarga, hoyISO, noches, iniciales } from "@/lib/formato";
import { CargandoPagina, Cifra, Encabezado, Etiqueta, Panel, Vacio, ZonaChip } from "@/components/ui";
import { Marea } from "@/components/marea";

export default function PanelHoy() {
  const listo = useListo();
  const datos = useDatos();
  if (!listo) return <CargandoPagina />;

  const hoy = hoyISO();
  const ix = indices(datos);
  const salidas = datos.reservas.filter((r) => r.salida === hoy && r.estado !== "cancelada");
  const llegadas = datos.reservas.filter((r) => r.entrada === hoy && r.estado !== "cancelada");
  const ocupados = new Set(datos.reservas.filter((r) => r.estado !== "cancelada" && r.entrada <= hoy && r.salida > hoy).map((r) => r.departamentoId)).size;
  const pendientes = salidasConDiferencias(datos).filter((x) => !x.atendida);

  const salidaInspeccionada = (reservaId: string) => datos.inspecciones.find((i) => i.reservaId === reservaId && i.tipo === "salida" && i.cerradaEn);
  const porRevisar = salidas.filter((r) => !salidaInspeccionada(r.id)).length;

  const cifras = [
    { valor: Math.round((ocupados / datos.departamentos.length) * 100), fmt: (n: number) => `${n}%`, texto: "Ocupación esta noche", detalle: `${ocupados} de ${datos.departamentos.length} depas` },
    { valor: salidas.length, texto: "Salidas hoy", detalle: porRevisar ? `${porRevisar} por revisar` : "Todas revisadas" },
    { valor: llegadas.length, texto: "Llegadas hoy", detalle: `${llegadas.reduce((n, r) => n + r.huespedes, 0)} huéspedes` },
    { valor: pendientes.length, texto: "Diferencias por atender", detalle: pendientes.length ? "Faltantes o daños" : "Todo en orden" },
  ];

  return (
    <div className="aparecer">
      <Encabezado titulo={`Hoy, ${fechaLarga(hoy)}`} detalle="Lo que sale, lo que llega y lo que hay que atender en Mazatlán." />

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-line gap-px lg:grid-cols-4">
        {cifras.map((c) => (
          <div key={c.texto} className="bg-surface p-4">
            <dt className="text-sm text-ink-2">{c.texto}</dt>
            <dd className="mt-2 text-[32px] leading-8 font-semibold tracking-[-0.02em]">
              <Cifra valor={c.valor} formato={c.fmt} />
            </dd>
            <dd className="mt-2 text-xs text-ink-3">{c.detalle}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <Panel titulo={`Salidas de hoy · ${salidas.length}`} acciones={<Link href="/m" className="text-xs font-medium text-ink-2 hover:text-ink hover:underline">App de limpieza</Link>}>
          {salidas.length === 0 ? (
            <Vacio titulo="Hoy no sale nadie" detalle="Cuando una reserva termine hoy, aparecerá aquí con su revisión de salida." />
          ) : (
            <ul className="escalon divide-y divide-line">
              {salidas.map((r) => {
                const depa = ix.depa.get(r.departamentoId)!;
                const insp = salidaInspeccionada(r.id);
                const limpia = datos.tareas.find((t) => t.tipo === "limpieza" && t.departamentoId === depa.id && t.fecha === hoy);
                const persona = limpia?.asignadoA ? ix.persona.get(limpia.asignadoA) : undefined;
                return (
                  <li key={r.id}>
                    <Link href={insp ? `/inspecciones/${insp.id}` : `/departamentos/${depa.id}`} className="flex items-center gap-4 px-4 py-2 hover:bg-ground">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{depa.nombre}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <ZonaChip zona={ix.zona.get(depa.zonaId)} />
                          {persona && <span className="truncate text-xs text-ink-3">· {persona.nombre}</span>}
                        </div>
                      </div>
                      {insp ? (
                        <Etiqueta tono="ok"><Check className="size-3" />Revisado</Etiqueta>
                      ) : (
                        <Etiqueta tono="aviso"><Clock className="size-3" />Por revisar</Etiqueta>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel titulo={`Llegadas de hoy · ${llegadas.length}`}>
          {llegadas.length === 0 ? (
            <Vacio titulo="Hoy no llega nadie" detalle="Las reservas que empiezan hoy aparecen aquí con el canal y los huéspedes." />
          ) : (
            <ul className="escalon divide-y divide-line">
              {llegadas.map((r) => {
                const depa = ix.depa.get(r.departamentoId)!;
                const h = ix.huesped.get(r.huespedId)!;
                return (
                  <li key={r.id} className="flex items-center gap-4 px-4 py-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-ink-2">{iniciales(h.nombre)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{h.nombre}</p>
                      <p className="truncate text-xs text-ink-3">
                        {depa.nombre} · {noches(r.entrada, r.salida)} noches · {r.huespedes} pers.
                      </p>
                    </div>
                    <Etiqueta>{canalNombre[r.canal]}</Etiqueta>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel titulo={`Diferencias por atender · ${pendientes.length}`} acciones={<Link href="/inspecciones" className="text-xs font-medium text-ink-2 hover:text-ink hover:underline">Ver todas</Link>}>
          {pendientes.length === 0 ? (
            <Vacio titulo="Todo en orden" detalle="Ninguna salida reciente dejó faltantes o daños sin atender." />
          ) : (
            <ul className="escalon divide-y divide-line">
              {pendientes.slice(0, 6).map(({ inspeccion, depa, difs }) => (
                <li key={inspeccion.id}>
                  <Link href={`/inspecciones/${inspeccion.id}`} className="group flex items-start gap-4 px-4 py-2 hover:bg-ground">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{depa.nombre}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-2">
                        {difs.map((d) => (d.estado === "falta" ? `Falta ${d.esperados - d.encontrados} ${d.articulo.toLowerCase()}` : `${d.articulo} ${d.estado === "danado" ? "dañado" : "sucio"}`)).join(" · ")}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 size-4 shrink-0 text-ink-3 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel titulo="Marea de ocupación" className="mt-8" acciones={<span className="text-xs text-ink-3">Cada cuadro es una noche</span>}>
        <div className="p-4">
          <Marea departamentos={datos.departamentos} reservas={datos.reservas} zonas={datos.zonas} />
        </div>
      </Panel>
    </div>
  );
}
