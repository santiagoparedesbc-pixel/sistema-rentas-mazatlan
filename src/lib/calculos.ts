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
  if (m.tipo === "cuota_fija") return `Cuota fija de $${m.montoMensual.toLocaleString("es-MX")} por depa al mes`;
  return `Renta garantizada de $${m.montoNoche.toLocaleString("es-MX")} por noche`;
}

export interface LineaDepa {
  depa: Departamento;
  noches: number;
  nochesDisponibles: number;
  ingresosRenta: number;
  cargos: number;
  gastos: number;
  comision: number;
  propietario: number;
}

export interface Liquidacion {
  mes: string;
  lineas: LineaDepa[];
  ingresosRenta: number;
  cargos: number;
  gastos: number;
  comision: number;
  propietario: number;
  movimientos: Datos["movimientos"];
}

const diasDelMes = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  return new Date(a, m, 0).getDate();
};

/** Noches ocupadas de un depa dentro de un mes (yyyy-MM). */
export function nochesEnMes(reservas: Datos["reservas"], depaId: string, mes: string) {
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`);
  const propias = reservas.filter((r) => r.departamentoId === depaId && r.estado !== "cancelada");
  return dias.filter((d) => propias.some((r) => r.entrada <= d && d < r.salida)).length;
}

/**
 * Estado de cuenta del propietario para un mes.
 * - porcentaje: la administradora cobra un % del ingreso por renta; gastos a cargo del propietario.
 * - cuota_fija: la administradora cobra un monto fijo al mes por depa; gastos a cargo del propietario.
 * - renta_garantizada: el propietario recibe un monto fijo por noche ocupada; la administradora absorbe gastos y se queda la diferencia.
 */
export function liquidacion(datos: Datos, propietarioId: string, mes: string): Liquidacion {
  const prop = datos.propietarios.find((p) => p.id === propietarioId)!;
  const depas = datos.departamentos.filter((d) => d.propietarioId === propietarioId);
  const ids = new Set(depas.map((d) => d.id));
  const movimientos = datos.movimientos.filter((m) => ids.has(m.departamentoId) && m.fecha.startsWith(mes)).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  const lineas = depas.map((depa) => {
    const movs = movimientos.filter((m) => m.departamentoId === depa.id);
    const ingresosRenta = movs.filter((m) => m.categoria === "renta").reduce((n, m) => n + m.monto, 0);
    const cargos = movs.filter((m) => m.categoria === "cargo_huesped").reduce((n, m) => n + m.monto, 0);
    const gastos = movs.filter((m) => m.tipo === "gasto").reduce((n, m) => n + m.monto, 0);
    const noches = nochesEnMes(datos.reservas, depa.id, mes);
    const m = prop.modelo;
    let comision: number;
    let propietario: number;
    if (m.tipo === "porcentaje") {
      comision = Math.round((ingresosRenta * m.porcentaje) / 100);
      propietario = ingresosRenta + cargos - comision - gastos;
    } else if (m.tipo === "cuota_fija") {
      comision = m.montoMensual;
      propietario = ingresosRenta + cargos - comision - gastos;
    } else {
      propietario = noches * m.montoNoche;
      comision = ingresosRenta + cargos - gastos - propietario;
    }
    return { depa, noches, nochesDisponibles: diasDelMes(mes), ingresosRenta, cargos, gastos, comision, propietario };
  });
  const suma = (k: keyof Omit<LineaDepa, "depa">) => lineas.reduce((n, l) => n + (l[k] as number), 0);
  return {
    mes,
    lineas,
    ingresosRenta: suma("ingresosRenta"),
    cargos: suma("cargos"),
    gastos: suma("gastos"),
    comision: suma("comision"),
    propietario: suma("propietario"),
    movimientos,
  };
}

/** Temporadas de Mazatlán usadas para la tarifa. */
export function temporada(iso: string): "festiva" | "alta" | null {
  const md = iso.slice(5);
  if (md >= "12-20" || md <= "01-06") return "festiva";
  if (md >= "07-01" && md <= "08-20") return "alta";
  return null;
}

/** Precio total de una estancia según la temporada de cada noche. */
export function precioEstancia(depa: Departamento, entrada: string, salida: string) {
  let total = 0;
  const d = new Date(`${entrada}T12:00:00`);
  const fin = new Date(`${salida}T12:00:00`);
  while (d < fin) {
    const iso = d.toISOString().slice(0, 10);
    const t = temporada(iso);
    total += t === "festiva" ? depa.tarifas.festiva : t === "alta" ? depa.tarifas.alta : depa.tarifas.baja;
    d.setDate(d.getDate() + 1);
  }
  return total;
}

export function disponible(reservas: Datos["reservas"], depaId: string, entrada: string, salida: string) {
  return !reservas.some((r) => r.departamentoId === depaId && r.estado !== "cancelada" && r.entrada < salida && entrada < r.salida);
}
