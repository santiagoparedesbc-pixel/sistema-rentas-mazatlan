// Modelo de datos del sistema. Todo en español para que coincida con el lenguaje del negocio.

export type Id = string;

export interface Ciudad {
  id: Id;
  nombre: string;
}

export interface Zona {
  id: Id;
  ciudadId: Id;
  nombre: string;
  /** Color de la zona en todo el sistema (chips, calendario, mapas). */
  color: string;
}

/** Cómo se reparte el ingreso entre el propietario y la administradora. */
export type ModeloComision =
  | { tipo: "porcentaje"; porcentaje: number }
  | { tipo: "cuota_fija"; montoMensual: number }
  | { tipo: "renta_garantizada"; montoNoche: number };

export interface Propietario {
  id: Id;
  nombre: string;
  telefono: string;
  correo: string;
  modelo: ModeloComision;
}

export interface Tarifas {
  baja: number;
  alta: number;
  festiva: number;
}

export interface ArticuloInventario {
  id: Id;
  nombre: string;
  cantidad: number;
  nota?: string;
}

export interface AreaInventario {
  id: Id;
  nombre: string;
  articulos: ArticuloInventario[];
}

export interface Departamento {
  id: Id;
  nombre: string;
  zonaId: Id;
  propietarioId: Id;
  direccion: string;
  recamaras: number;
  banos: number;
  capacidad: number;
  metros: number;
  amenidades: string[];
  tarifas: Tarifas;
  /** Hoja de inventario propia de este departamento, editable. */
  hoja: AreaInventario[];
  activo: boolean;
}

export type Canal = "airbnb" | "booking" | "directo" | "vrbo";

export interface Huesped {
  id: Id;
  nombre: string;
  telefono: string;
  correo: string;
  ciudadOrigen: string;
  notas?: string;
}

export interface Reserva {
  id: Id;
  departamentoId: Id;
  huespedId: Id;
  /** Fechas ISO yyyy-mm-dd */
  entrada: string;
  salida: string;
  huespedes: number;
  canal: Canal;
  total: number;
  deposito: number;
  estado: "confirmada" | "en_curso" | "terminada" | "cancelada";
}

export type Rol = "socio" | "gestion" | "limpieza" | "mantenimiento";

export interface Personal {
  id: Id;
  nombre: string;
  rol: Rol;
  telefono: string;
}

export type EstadoArticulo = "ok" | "falta" | "danado" | "sucio";

export interface ResultadoArticulo {
  articuloId: Id;
  encontrados: number;
  estado: EstadoArticulo;
  nota?: string;
  /** Foto reducida en data URL. */
  foto?: string;
}

export interface Inspeccion {
  id: Id;
  reservaId: Id;
  departamentoId: Id;
  tipo: "entrada" | "salida";
  personalId: Id;
  /** ISO datetime; vacío si aún no se cierra. */
  cerradaEn?: string;
  resultados: ResultadoArticulo[];
}

export type TipoTarea = "limpieza" | "mantenimiento" | "reposicion";

export interface Tarea {
  id: Id;
  tipo: TipoTarea;
  departamentoId: Id;
  titulo: string;
  asignadoA?: Id;
  estado: "pendiente" | "en_proceso" | "hecha";
  fecha: string;
  costo?: number;
  inspeccionId?: Id;
}

export type CategoriaMovimiento =
  | "renta"
  | "cargo_huesped"
  | "limpieza"
  | "mantenimiento"
  | "reposicion"
  | "servicios"
  | "otro";

export interface Movimiento {
  id: Id;
  departamentoId: Id;
  tipo: "ingreso" | "gasto";
  categoria: CategoriaMovimiento;
  concepto: string;
  monto: number;
  fecha: string;
  reservaId?: Id;
}

export interface Datos {
  version: number;
  generadoEn: string;
  ciudades: Ciudad[];
  zonas: Zona[];
  propietarios: Propietario[];
  departamentos: Departamento[];
  huespedes: Huesped[];
  reservas: Reserva[];
  personal: Personal[];
  inspecciones: Inspeccion[];
  tareas: Tarea[];
  movimientos: Movimiento[];
}
