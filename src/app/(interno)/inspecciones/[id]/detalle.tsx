"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImageOff, Package, Receipt, Wrench } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { diferencias, inspeccionEntrada, type Diferencia } from "@/lib/calculos";
import { canalNombre, dinero, fechaCorta, fechaLarga, horaCorta, hoyISO } from "@/lib/formato";
import { Boton, CargandoPagina, EstadoChip, Etiqueta, Panel, Vacio, ZonaChip } from "@/components/ui";

function Foto({ src, alt }: { src?: string; alt: string }) {
  if (!src)
    return (
      <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-sunken text-ink-3" title="Sin foto">
        <ImageOff className="size-4" />
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="size-14 shrink-0 rounded-lg object-cover" />;
}

const describir = (d: Diferencia) =>
  d.estado === "falta" ? `Faltan ${d.esperados - d.encontrados} de ${d.esperados}` : d.estado === "danado" ? d.nota || "Dañado" : d.nota || "Requiere limpieza profunda";

export function DetalleInspeccion({ id }: { id: string }) {
  const listo = useListo();
  const datos = useDatos();
  const [montoCargo, setMontoCargo] = useState<string>("");
  const [costo, setCosto] = useState<string>("");
  const [asignado, setAsignado] = useState<string>("");
  const [aviso, setAviso] = useState<string | null>(null);
  if (!listo) return <CargandoPagina />;

  const insp = datos.inspecciones.find((i) => i.id === id);
  if (!insp) return <Vacio titulo="No encontramos esta inspección" detalle="Puede que se haya reiniciado la demo." accion={<Link href="/inspecciones" className="text-sm font-medium underline">Volver</Link>} />;

  const ix = indices(datos);
  const depa = ix.depa.get(insp.departamentoId)!;
  const reserva = ix.reserva.get(insp.reservaId)!;
  const huesped = ix.huesped.get(reserva.huespedId)!;
  const entrada = inspeccionEntrada(datos, insp.reservaId);
  const difs = diferencias(depa, insp, entrada);
  const tareas = datos.tareas.filter((t) => t.inspeccionId === insp.id && t.tipo !== "limpieza");
  const cargos = datos.movimientos.filter((m) => m.categoria === "cargo_huesped" && m.reservaId === insp.reservaId);
  const totalArt = depa.hoja.reduce((n, a) => n + a.articulos.length, 0);
  const mantenimiento = datos.personal.filter((p) => p.rol === "mantenimiento");
  const resumen = difs.map((d) => `${d.articulo}: ${describir(d).toLowerCase()}`).join("; ");

  const avisar = (t: string) => {
    setAviso(t);
    setTimeout(() => setAviso(null), 3200);
  };

  const crear = (tipo: "mantenimiento" | "reposicion") => {
    datos.crearTarea({
      tipo,
      departamentoId: depa.id,
      titulo: tipo === "reposicion" ? `Reponer: ${difs.filter((d) => d.estado === "falta").map((d) => d.articulo.toLowerCase()).join(", ") || resumen}` : `Revisar daños: ${difs.filter((d) => d.estado !== "falta").map((d) => d.articulo.toLowerCase()).join(", ") || resumen}`,
      asignadoA: asignado || mantenimiento[0]?.id,
      estado: "pendiente",
      fecha: hoyISO(),
      costo: Number(costo) || undefined,
      inspeccionId: insp.id,
    });
    avisar(tipo === "reposicion" ? "Reposición creada y asignada." : "Orden de mantenimiento creada y asignada.");
  };

  const cargar = () => {
    const monto = Number(montoCargo);
    if (!monto) return;
    datos.agregarMovimiento({
      departamentoId: depa.id,
      tipo: "ingreso",
      categoria: "cargo_huesped",
      concepto: `Cargo al depósito de ${huesped.nombre}: ${resumen}`,
      monto,
      fecha: hoyISO(),
      reservaId: reserva.id,
    });
    setMontoCargo("");
    avisar(`Cargo de ${dinero(monto)} registrado al depósito.`);
  };

  return (
    <div className="adelante">
      <Link href="/inspecciones" className="mb-4 inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" />
        Inspecciones
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ZonaChip zona={ix.zona.get(depa.zonaId)} />
            {difs.length === 0 ? <Etiqueta tono="ok">Sin diferencias</Etiqueta> : <Etiqueta tono="aviso">{difs.length} diferencia{difs.length > 1 ? "s" : ""}</Etiqueta>}
          </div>
          <h1 className="text-[28px] leading-8 font-semibold tracking-[-0.02em]">
            Salida de <Link href={`/departamentos/${depa.id}`} className="hover:underline underline-offset-4">{depa.nombre}</Link>
          </h1>
          <p className="mt-1 text-sm text-ink-2 first-letter:uppercase">
            {fechaLarga(insp.cerradaEn!.slice(0, 10))}, {horaCorta(insp.cerradaEn!)} · revisó {ix.persona.get(insp.personalId)?.nombre} · {totalArt} artículos revisados
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="font-medium">{huesped.nombre}</p>
          <p className="text-ink-2 cifras">
            {fechaCorta(reserva.entrada)} – {fechaCorta(reserva.salida)} · {canalNombre[reserva.canal]} · depósito {dinero(reserva.deposito)}
          </p>
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
        <Panel titulo="Entrada contra salida">
          {difs.length === 0 ? (
            <Vacio titulo="Todo coincide con la entrada" detalle="Cada artículo de la hoja estaba completo y en buen estado al salir el huésped." />
          ) : (
            <ul className="divide-y divide-line">
              {difs.map((d) => (
                <li key={d.articuloId} className="grid gap-4 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <div className="flex items-center gap-4">
                    {(d.foto || d.fotoEntrada) && <Foto src={d.fotoEntrada} alt={`${d.articulo} en la entrada`} />}
                    <div className="min-w-0">
                      <p className="text-xs text-ink-3">{d.area} · entrada</p>
                      <p className="truncate text-sm font-medium">{d.articulo}</p>
                      <p className="text-sm text-ink-2 cifras">{d.esperados} en buen estado</p>
                    </div>
                  </div>
                  <ArrowRight className="hidden size-4 text-ink-3 sm:block" />
                  <div className="flex items-center gap-4">
                    {(d.foto || d.fotoEntrada) && <Foto src={d.foto} alt={`${d.articulo} en la salida`} />}
                    <div className="min-w-0">
                      <p className="text-xs text-ink-3">Salida</p>
                      <div className="flex items-center gap-2">
                        <EstadoChip estado={d.estado} />
                        <span className="text-sm cifras">{d.encontrados} de {d.esperados}</span>
                      </div>
                      <p className="mt-1 truncate text-sm text-ink-2">{describir(d)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-4">
          {difs.length > 0 && (
            <Panel titulo="Qué hacer">
              <div className="space-y-4 px-4 py-4">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-ink-2">
                    Asignar a
                    <select value={asignado} onChange={(e) => setAsignado(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-surface px-2 text-sm text-ink focus:border-marca focus:outline-none">
                      {mantenimiento.map((p) => (
                        <option key={p.id} value={p.id}>{p.nombre}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-ink-2">
                    Costo estimado
                    <input inputMode="numeric" value={costo} onChange={(e) => setCosto(e.target.value.replace(/\D/g, ""))} placeholder="$0" className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-surface px-2 text-sm cifras text-ink focus:border-marca focus:outline-none" />
                  </label>
                </div>
                <div className="grid gap-2">
                  {difs.some((d) => d.estado === "falta") && (
                    <Boton variante="secundario" className="justify-start" onClick={() => crear("reposicion")}>
                      <Package className="size-4" /> Pedir reposición
                    </Boton>
                  )}
                  {difs.some((d) => d.estado !== "falta") && (
                    <Boton variante="secundario" className="justify-start" onClick={() => crear("mantenimiento")}>
                      <Wrench className="size-4" /> Crear orden de mantenimiento
                    </Boton>
                  )}
                </div>
                <div className="border-t border-line pt-4">
                  <label className="text-xs text-ink-2" htmlFor="cargo">Cargo al depósito del huésped</label>
                  <div className="mt-1 flex gap-2">
                    <input id="cargo" inputMode="numeric" value={montoCargo} onChange={(e) => setMontoCargo(e.target.value.replace(/\D/g, ""))} placeholder={`Hasta ${dinero(reserva.deposito)}`} className="h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-2 text-sm cifras focus:border-marca focus:outline-none" />
                    <Boton onClick={cargar} disabled={!Number(montoCargo) || Number(montoCargo) > reserva.deposito}>
                      <Receipt className="size-4" /> Cargar
                    </Boton>
                  </div>
                </div>
                {aviso && (
                  <p className="aparecer flex items-center gap-2 rounded-lg bg-ok-soft px-4 py-2 text-sm text-ok" role="status">
                    <Check className="size-4" /> {aviso}
                  </p>
                )}
              </div>
            </Panel>
          )}

          <Panel titulo="Seguimiento">
            {tareas.length === 0 && cargos.length === 0 ? (
              <p className="px-4 py-4 text-sm text-ink-2">{difs.length ? "Todavía nadie atiende estas diferencias." : "No hace falta seguimiento."}</p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {tareas.map((t) => (
                  <li key={t.id} className="px-4 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{t.tipo === "reposicion" ? "Reposición" : "Mantenimiento"}</span>
                      <Etiqueta tono={t.estado === "hecha" ? "ok" : "aviso"}>{t.estado === "hecha" ? "Hecha" : t.estado === "en_proceso" ? "En proceso" : "Pendiente"}</Etiqueta>
                    </div>
                    <p className="mt-1 text-ink-2">{ix.persona.get(t.asignadoA ?? "")?.nombre}{t.costo ? ` · ${dinero(t.costo)}` : ""}</p>
                  </li>
                ))}
                {cargos.map((c) => (
                  <li key={c.id} className="flex items-center justify-between px-4 py-4">
                    <span className="font-medium">Cargo al depósito</span>
                    <span className="cifras">{dinero(c.monto)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
