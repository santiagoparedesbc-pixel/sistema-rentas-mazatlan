import { diferencias, inspeccionEntrada } from "./calculos";
import type { Datos } from "./tipos";

export function indices(d: Pick<Datos, "departamentos" | "zonas" | "huespedes" | "personal" | "propietarios" | "reservas">) {
  return {
    depa: new Map(d.departamentos.map((x) => [x.id, x])),
    zona: new Map(d.zonas.map((x) => [x.id, x])),
    huesped: new Map(d.huespedes.map((x) => [x.id, x])),
    persona: new Map(d.personal.map((x) => [x.id, x])),
    propietario: new Map(d.propietarios.map((x) => [x.id, x])),
    reserva: new Map(d.reservas.map((x) => [x.id, x])),
  };
}

/** Inspecciones de salida cerradas que encontraron diferencias, más recientes primero. */
export function salidasConDiferencias(d: Datos) {
  const depas = new Map(d.departamentos.map((x) => [x.id, x]));
  return d.inspecciones
    .filter((i) => i.tipo === "salida" && i.cerradaEn)
    .map((i) => {
      const depa = depas.get(i.departamentoId)!;
      const difs = diferencias(depa, i, inspeccionEntrada(d, i.reservaId));
      const tareas = d.tareas.filter((t) => t.inspeccionId === i.id && t.tipo !== "limpieza");
      const cargo = d.movimientos.find((m) => m.categoria === "cargo_huesped" && m.reservaId === i.reservaId);
      const atendida = tareas.length > 0 || !!cargo;
      return { inspeccion: i, depa, difs, tareas, cargo, atendida };
    })
    .filter((x) => x.difs.length > 0)
    .sort((a, b) => (b.inspeccion.cerradaEn! > a.inspeccion.cerradaEn! ? 1 : -1));
}
