import type { Datos, Departamento, EstadoArticulo, Inspeccion, Propietario } from "./tipos";

export interface Diferencia {
  articuloId: string;
  area: string;
  articulo: string;
  esperados: number;
  encontrados: number;
  estado: EstadoArticulo;
  nota?: string;
  foto?: string;
  fotoEntrada?: string;
}

/** Compara la inspección de salida contra la de entrada (o contra la hoja si no hubo entrada). */
export function diferencias(depa: Departamento, salida: Inspeccion, entrada?: Inspeccion): Diferencia[] {
  const out: Diferencia[] = [];
  for (const area of depa.hoja) {
    for (const art of area.articulos) {
      const s = salida.resultados.find((r) => r.articuloId === art.id);
      if (!s) continue;
      const e = entrada?.resultados.find((r) => r.articuloId === art.id);
      const esperados = e ? e.encontrados : art.cantidad;
      const estadoPrevio = e?.estado ?? "ok";
      const faltan = s.encontrados < esperados;
      const nuevoDano = s.estado === "danado" && estadoPrevio !== "danado";
      const sucio = s.estado === "sucio";
      if (faltan || nuevoDano || sucio) {
        out.push({
          articuloId: art.id,
          area: area.nombre,
          articulo: art.nombre,
          esperados,
          encontrados: s.encontrados,
          estado: faltan ? "falta" : nuevoDano ? "danado" : "sucio",
          nota: s.nota,
          foto: s.foto,
          fotoEntrada: e?.foto,
        });
      }
    }
  }
  return out;
}

export function inspeccionEntrada(datos: Pick<Datos, "inspecciones">, reservaId: string) {
  return datos.inspecciones.find((i) => i.reservaId === reservaId && i.tipo === "entrada");
}

export function totalArticulos(depa: Departamento) {
  return depa.hoja.reduce((n, a) => n + a.articulos.length, 0);
}

export function describirModelo(p: Propietario) {
  const m = p.modelo;
  if (m.tipo === "porcentaje") return `${m.porcentaje}% de comisión`;
  if (m.tipo === "cuota_fija") return `Cuota fija de $${m.montoMensual.toLocaleString("es-MX")} al mes`;
  return `Renta garantizada de $${m.montoNoche.toLocaleString("es-MX")} por noche`;
}
