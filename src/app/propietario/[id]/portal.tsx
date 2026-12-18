"use client";

import Link from "next/link";
import { useState } from "react";
import { addMonths, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Download, Wrench, CheckCheck, AlertTriangle } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { describirModelo, diferencias, inspeccionEntrada, liquidacion } from "@/lib/calculos";
import { canalNombre, dinero, fechaCorta, hoyISO } from "@/lib/formato";
import { Cifra, Esqueleto, Etiqueta, Pestanas, Sello, ZonaChip } from "@/components/ui";
import { SelectorVista } from "@/components/selector-vista";
import { Marea } from "@/components/marea";

const categoriaNombre: Record<string, string> = {
  renta: "Renta",
  cargo_huesped: "Cargo a huésped",
  limpieza: "Limpieza",
  mantenimiento: "Mantenimiento",
  reposicion: "Reposición",
  servicios: "Servicios",
  otro: "Otro",
};

export function Portal({ id }: { id: string }) {
  const listo = useListo();
  const datos = useDatos();
  const hoy = new Date();
  const meses = [0, -1, -2].map((n) => format(addMonths(hoy, n), "yyyy-MM"));
  const [mes, setMes] = useState(meses[0]);

  if (!listo)
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
        <Esqueleto className="h-32" />
        <Esqueleto className="h-64" />
      </div>
    );

  const prop = datos.propietarios.find((p) => p.id === id);
  if (!prop)
    return (
      <div className="p-12 text-center">
        <p className="font-medium">No encontramos a este propietario</p>
        <Link href="/propietario" className="mt-2 inline-block text-sm font-medium underline">Elegir otro</Link>
      </div>
    );

  const ix = indices(datos);
  const liq = liquidacion(datos, prop.id, mes);
  const nombreMes = format(parseISO(`${mes}-01`), "MMMM yyyy", { locale: es });
  const esMesActual = mes === meses[0];
  const hoyIso = hoyISO();
  const garantizada = prop.modelo.tipo === "renta_garantizada" ? prop.modelo : null;

  return (
    <div className="pb-16">
      <header className="border-b border-line bg-surface print:border-0">
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-8">
          <div className="flex h-12 items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 font-semibold"><Sello />Rentas Mazatlán</span>
            <span className="flex items-center gap-2 print:hidden">
              <Link href="/propietario" className="hidden h-10 items-center px-2 text-ink-2 hover:text-ink sm:inline-flex">Cambiar propietario</Link>
              <SelectorVista actual="propietario" />
            </span>
          </div>
          <h1 className="mt-8 text-[32px] leading-10 font-semibold tracking-[-0.03em] text-balance">Hola, {prop.nombre}</h1>
          <p className="mt-2 text-ink-2">
            {liq.lineas.length} departamento{liq.lineas.length > 1 ? "s" : ""} administrado{liq.lineas.length > 1 ? "s" : ""} · {describirModelo(prop)}
          </p>
          <div className="mt-8 print:hidden">
            <Pestanas etiqueta="Mes del estado de cuenta" valor={mes} onCambiar={setMes} opciones={meses.map((m) => [m, <span key={m} className="capitalize">{format(parseISO(`${m}-01`), "MMMM", { locale: es })}</span>] as const)} />
          </div>
        </div>
      </header>

      <main key={mes} className="aparecer mx-auto max-w-3xl space-y-8 px-4 pt-8">
        <section className="rounded-xl border border-line bg-surface">
          <div className="flex flex-wrap items-end justify-between gap-4 px-4 pt-4 pb-4">
            <div>
              <p className="text-sm text-ink-2 first-letter:uppercase">
                {esMesActual ? `Lo que llevas de ${nombreMes}` : `Tu estado de cuenta de ${nombreMes}`}
              </p>
              <p className="mt-2 text-[40px] leading-[48px] font-semibold tracking-[-0.03em]"><Cifra valor={liq.propietario} formato={dinero} /></p>
            </div>
            <button onClick={() => window.print()} className="presionable inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium text-ink-2 hover:border-ink-3 print:hidden">
              <Download className="size-4" /> Descargar PDF
            </button>
          </div>
          <dl className="divide-y divide-line border-t border-line text-sm">
            {garantizada ? (
              <>
                <div className="flex justify-between px-4 py-4">
                  <dt className="text-ink-2">Noches ocupadas</dt>
                  <dd className="cifras">{liq.lineas.reduce((n, l) => n + l.noches, 0)}</dd>
                </div>
                <div className="flex justify-between px-4 py-4">
                  <dt className="text-ink-2">Renta garantizada por noche</dt>
                  <dd className="cifras">{dinero(garantizada.montoNoche)}</dd>
                </div>
                <div className="flex justify-between px-4 py-4 font-medium">
                  <dt>Te corresponde</dt>
                  <dd className="cifras">{dinero(liq.propietario)}</dd>
                </div>
                <p className="px-4 py-4 text-xs text-ink-3">Con renta garantizada, la limpieza, el mantenimiento y los servicios corren por cuenta de la administradora.</p>
              </>
            ) : (
              <>
                <div className="flex justify-between px-4 py-4">
                  <dt className="text-ink-2">Rentas cobradas</dt>
                  <dd className="cifras">{dinero(liq.ingresosRenta)}</dd>
                </div>
                {liq.cargos > 0 && (
                  <div className="flex justify-between px-4 py-4">
                    <dt className="text-ink-2">Cargos a huéspedes por daños</dt>
                    <dd className="cifras">{dinero(liq.cargos)}</dd>
                  </div>
                )}
                <div className="flex justify-between px-4 py-4">
                  <dt className="text-ink-2">Gastos (limpieza, mantenimiento, servicios)</dt>
                  <dd className="cifras">−{dinero(liq.gastos)}</dd>
                </div>
                <div className="flex justify-between px-4 py-4">
                  <dt className="text-ink-2">Comisión de administración ({prop.modelo.tipo === "porcentaje" ? `${prop.modelo.porcentaje}%` : "cuota fija"})</dt>
                  <dd className="cifras">−{dinero(liq.comision)}</dd>
                </div>
                <div className="flex justify-between px-4 py-4 font-medium">
                  <dt>Te corresponde</dt>
                  <dd className="cifras">{dinero(liq.propietario)}</dd>
                </div>
              </>
            )}
          </dl>
        </section>

        {liq.lineas.map((l) => {
          const zona = ix.zona.get(l.depa.zonaId);
          const proxima = datos.reservas
            .filter((r) => r.departamentoId === l.depa.id && r.entrada > hoyIso && r.estado !== "cancelada")
            .sort((a, b) => (a.entrada < b.entrada ? -1 : 1))[0];
          const ultima = datos.inspecciones
            .filter((i) => i.departamentoId === l.depa.id && i.tipo === "salida" && i.cerradaEn)
            .sort((a, b) => (a.cerradaEn! < b.cerradaEn! ? 1 : -1))[0];
          const difs = ultima ? diferencias(l.depa, ultima, inspeccionEntrada(datos, ultima.reservaId)) : [];
          const mantenimientos = datos.tareas
            .filter((t) => t.departamentoId === l.depa.id && t.tipo !== "limpieza")
            .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
            .slice(0, 3);
          return (
            <section key={l.depa.id} className="rounded-xl border border-line bg-surface">
              <div className="flex items-start justify-between gap-4 px-4 pt-4">
                <div>
                  <ZonaChip zona={zona} />
                  <h2 className="mt-2 text-lg font-semibold tracking-[-0.01em]">{l.depa.nombre}</h2>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold cifras">{Math.round((l.noches / l.nochesDisponibles) * 100)}%</p>
                  <p className="text-xs text-ink-3 cifras">{l.noches} de {l.nochesDisponibles} noches</p>
                </div>
              </div>
              <div className="px-4 pt-4 pb-2">
                <Marea departamentos={[l.depa]} reservas={datos.reservas.filter((r) => r.departamentoId === l.depa.id)} zonas={datos.zonas} desde={-14} dias={42} compacta />
              </div>
              <dl className="grid gap-px border-t border-line bg-line text-sm sm:grid-cols-2">
                <div className="bg-surface px-4 py-4">
                  <dt className="text-xs text-ink-3">Próxima reserva</dt>
                  <dd className="mt-1">{proxima ? <>{fechaCorta(proxima.entrada)} – {fechaCorta(proxima.salida)} · {canalNombre[proxima.canal]}</> : "Sin reservas próximas"}</dd>
                </div>
                <div className="bg-surface px-4 py-4">
                  <dt className="text-xs text-ink-3">Última revisión de salida</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    {!ultima ? (
                      "Aún no hay"
                    ) : difs.length === 0 ? (
                      <><CheckCheck className="size-4 text-ok" /> {fechaCorta(ultima.cerradaEn!.slice(0, 10))}, todo en orden</>
                    ) : (
                      <><AlertTriangle className="size-4 text-falta" /> {fechaCorta(ultima.cerradaEn!.slice(0, 10))}, {difs.length} detalle{difs.length > 1 ? "s" : ""}: {difs.map((d) => d.articulo.toLowerCase()).join(", ")}</>
                    )}
                  </dd>
                </div>
              </dl>
              {mantenimientos.length > 0 && (
                <ul className="divide-y divide-line border-t border-line text-sm">
                  {mantenimientos.map((t) => (
                    <li key={t.id} className="flex items-center gap-4 px-4 py-2">
                      <Wrench className="size-4 shrink-0 text-ink-3" />
                      <span className="min-w-0 flex-1 truncate">{t.titulo}</span>
                      <span className="text-xs text-ink-3 cifras">{fechaCorta(t.fecha)}</span>
                      <Etiqueta tono={t.estado === "hecha" ? "ok" : "aviso"}>{t.estado === "hecha" ? "Hecho" : "En curso"}</Etiqueta>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        <section className="rounded-xl border border-line bg-surface">
          <h2 className="border-b border-line px-4 py-4 text-sm font-semibold first-letter:uppercase">Movimientos de {nombreMes}</h2>
          {liq.movimientos.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-2">Sin movimientos este mes.</p>
          ) : (
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {liq.movimientos.map((m) => (
                  <tr key={m.id}>
                    <td className="w-20 whitespace-nowrap px-4 py-2 align-top text-ink-3 cifras">{fechaCorta(m.fecha)}</td>
                    <td className="py-2 pr-4">
                      <span className="block">{categoriaNombre[m.categoria]}</span>
                      <span className="block text-xs text-ink-3">{ix.depa.get(m.departamentoId)?.nombre}</span>
                    </td>
                    <td className={`px-4 py-2 text-right align-top cifras ${m.tipo === "ingreso" ? "text-ok" : "text-ink"}`}>
                      {m.tipo === "ingreso" ? "+" : "−"}
                      {dinero(m.monto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <p className="text-center text-xs text-ink-3">Demo con datos de ejemplo.</p>
      </main>
    </div>
  );
}
