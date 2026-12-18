"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ExternalLink } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { describirModelo, liquidacion } from "@/lib/calculos";
import { dinero, hoyISO } from "@/lib/formato";
import { CargandoPagina, Encabezado, Panel } from "@/components/ui";

export default function Propietarios() {
  const listo = useListo();
  const datos = useDatos();
  if (!listo) return <CargandoPagina />;
  const mes = hoyISO().slice(0, 7);
  const filas = datos.propietarios.map((p) => ({ p, liq: liquidacion(datos, p.id, mes) }));
  const total = (k: "ingresosRenta" | "comision" | "propietario") => filas.reduce((n, f) => n + f.liq[k], 0);

  return (
    <div className="aparecer">
      <Encabezado
        titulo="Propietarios"
        detalle={<span className="first-letter:uppercase">Estado de cuenta de {format(parseISO(`${mes}-01`), "MMMM yyyy", { locale: es })} en curso, calculado con el modelo de comisión de cada propietario.</span>}
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-3">
                <th className="px-4 py-2.5 font-medium">Propietario</th>
                <th className="px-4 py-2.5 font-medium">Modelo</th>
                <th className="px-4 py-2.5 text-right font-medium">Depas</th>
                <th className="px-4 py-2.5 text-right font-medium">Rentas del mes</th>
                <th className="px-4 py-2.5 text-right font-medium">Para la administradora</th>
                <th className="px-4 py-2.5 text-right font-medium">Para el propietario</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filas.map(({ p, liq }) => (
                <tr key={p.id} className="hover:bg-ground">
                  <td className="px-4 py-3 font-medium">{p.nombre}</td>
                  <td className="px-4 py-3 text-ink-2">{describirModelo(p)}</td>
                  <td className="px-4 py-3 text-right cifras">{liq.lineas.length}</td>
                  <td className="px-4 py-3 text-right cifras">{dinero(liq.ingresosRenta)}</td>
                  <td className={`px-4 py-3 text-right cifras ${liq.comision < 0 ? "text-danado" : ""}`}>{dinero(liq.comision)}</td>
                  <td className="px-4 py-3 text-right font-medium cifras">{dinero(liq.propietario)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/propietario/${p.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                      Ver su portal <ExternalLink className="size-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line-strong font-medium">
                <td className="px-4 py-3" colSpan={3}>Total del mes</td>
                <td className="px-4 py-3 text-right cifras">{dinero(total("ingresosRenta"))}</td>
                <td className="px-4 py-3 text-right cifras">{dinero(total("comision"))}</td>
                <td className="px-4 py-3 text-right cifras">{dinero(total("propietario"))}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  );
}
