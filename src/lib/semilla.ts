// Datos de ejemplo para la demo. Inventados pero realistas, todos en Mazatlán.
// Se generan relativos al día de hoy para que siempre haya llegadas y salidas que mostrar.

import { addDays } from "date-fns";
import { isoDia } from "./formato";
import type {
  AreaInventario,
  Canal,
  Datos,
  Departamento,
  Huesped,
  Inspeccion,
  Movimiento,
  Personal,
  Propietario,
  Reserva,
  ResultadoArticulo,
  Tarea,
  Zona,
} from "./tipos";

export const VERSION_DATOS = 3;

// Generador pseudoaleatorio con semilla fija: la demo se ve igual cada vez.
function crearAzar(semilla: number) {
  let s = semilla >>> 0;
  const siguiente = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    num: siguiente,
    entero: (min: number, max: number) => Math.floor(siguiente() * (max - min + 1)) + min,
    uno: <T,>(lista: readonly T[]) => lista[Math.floor(siguiente() * lista.length)],
    prob: (p: number) => siguiente() < p,
  };
}

const ZONAS: Zona[] = [
  { id: "z-marina", ciudadId: "c-mzt", nombre: "Marina", color: "#2A6F97" },
  { id: "z-cerritos", ciudadId: "c-mzt", nombre: "Cerritos", color: "#B7791F" },
  { id: "z-malecon", ciudadId: "c-mzt", nombre: "Malecón", color: "#D1493F" },
  { id: "z-dorada", ciudadId: "c-mzt", nombre: "Zona Dorada", color: "#2F855A" },
  { id: "z-centro", ciudadId: "c-mzt", nombre: "Centro Histórico", color: "#B83280" },
];

const EDIFICIOS: Record<string, string[]> = {
  "z-marina": ["Torre Velamar", "Residencial Puerto Azul", "Marina Alta", "Condominio Ancla"],
  "z-cerritos": ["Punta Cerritos", "Brisas del Norte", "Torre Arrecife"],
  "z-malecon": ["Torre Olas Altas", "Edificio Faro", "Mirador del Malecón", "Torre Paseo"],
  "z-dorada": ["Condominio Las Gaviotas", "Torre Camarón", "Residencial Sábalo"],
  "z-centro": ["Casona Machado", "Lofts Constitución", "Casa Heriberto"],
};

const CALLES: Record<string, string[]> = {
  "z-marina": ["Av. de la Marina", "Calz. Marina Mazatlán", "Paseo del Atlántico"],
  "z-cerritos": ["Av. Sábalo Cerritos", "Blvd. Cerritos", "Calle Punta Tiburón"],
  "z-malecon": ["Paseo Claussen", "Av. del Mar", "Paseo Olas Altas"],
  "z-dorada": ["Av. Camarón Sábalo", "Calle Laguna", "Av. Playa Gaviotas"],
  "z-centro": ["Calle Constitución", "Calle Heriberto Frías", "Calle Sixto Osuna"],
};

const NOMBRES = [
  "Mariana", "Luis", "Fernanda", "Jorge", "Daniela", "Ricardo", "Paola", "Alejandro",
  "Sofía", "Miguel", "Valeria", "Eduardo", "Andrea", "Roberto", "Gabriela", "Héctor",
  "Karla", "Arturo", "Natalia", "Sergio", "Lucía", "Óscar", "Ximena", "Raúl", "Camila",
  "Emily", "Jason", "Sarah", "Michael", "Jessica", "David", "Ashley",
];
const APELLIDOS = [
  "García", "Hernández", "López", "Martínez", "Ramírez", "Torres", "Flores", "Rivera",
  "Gómez", "Díaz", "Reyes", "Morales", "Castillo", "Ortiz", "Vargas", "Ibarra", "Osuna",
  "Lizárraga", "Tirado", "Zamudio", "Miller", "Johnson", "Smith", "Brown",
];
const ORIGENES = [
  "Guadalajara", "Ciudad de México", "Monterrey", "Culiacán", "Durango", "Hermosillo",
  "Chihuahua", "Tepic", "Zacatecas", "Phoenix", "Calgary", "Los Ángeles", "Tucson",
];

// Biblioteca de artículos por área. Cada depa toma una variación de esto.
const BIBLIOTECA: Record<string, [string, number][]> = {
  Cocina: [
    ["Platos extendidos", 6], ["Platos hondos", 6], ["Vasos", 8], ["Tazas", 6],
    ["Juego de cubiertos", 6], ["Sartén", 2], ["Olla", 2], ["Cuchillo de cocina", 2],
    ["Tabla para picar", 1], ["Licuadora", 1], ["Cafetera", 1], ["Microondas", 1],
    ["Tostador", 1], ["Copas", 4], ["Abrelatas", 1], ["Refractario", 1],
  ],
  Sala: [
    ["Control de TV", 1], ["Control de aire acondicionado", 1], ["Cojines", 4],
    ["Lámpara de pie", 1], ["Pantalla", 1], ["Módem / router", 1], ["Cuadros decorativos", 2],
  ],
  "Recámara principal": [
    ["Juego de sábanas king", 2], ["Almohadas", 4], ["Cobertor", 1], ["Ganchos", 12],
    ["Control de aire acondicionado", 1], ["Lámparas de buró", 2], ["Pantalla", 1],
  ],
  "Recámara 2": [
    ["Juego de sábanas matrimonial", 2], ["Almohadas", 4], ["Cobertor", 1], ["Ganchos", 10],
    ["Control de aire acondicionado", 1], ["Lámpara de buró", 1],
  ],
  "Recámara 3": [
    ["Juego de sábanas individual", 2], ["Almohadas", 2], ["Cobertor", 1], ["Ganchos", 8],
    ["Control de aire acondicionado", 1],
  ],
  Baño: [
    ["Toallas de baño", 4], ["Toallas de mano", 2], ["Tapete", 1], ["Secadora de cabello", 1],
    ["Bote de basura", 1],
  ],
  Terraza: [
    ["Sillas de terraza", 4], ["Mesa de terraza", 1], ["Camastros", 2],
  ],
  Playa: [
    ["Toallas de playa", 4], ["Sombrilla de playa", 1], ["Hielera", 1], ["Sillas de playa", 2],
  ],
  "Lavado": [["Plancha", 1], ["Burro de planchar", 1], ["Escoba y recogedor", 1], ["Trapeador", 1]],
};

const AMENIDADES = [
  "Alberca", "Vista al mar", "Estacionamiento", "Wifi", "Aire acondicionado", "Gimnasio",
  "Acceso a playa", "Elevador", "Seguridad 24 h", "Asador", "Admite mascotas", "Jacuzzi",
];

const NOMBRES_PERSONAL: [string, Personal["rol"]][] = [
  ["Rodolfo Osuna", "socio"], ["Claudia Lizárraga", "socio"], ["Ernesto Tirado", "socio"],
  ["Mónica Ibarra", "gestion"], ["Brenda Zamudio", "gestion"], ["Iván Reyes", "gestion"],
  ["Rosa Elena Díaz", "limpieza"], ["Guadalupe Flores", "limpieza"], ["Martha Ortiz", "limpieza"],
  ["Yesenia Castillo", "limpieza"], ["Juana Morales", "limpieza"], ["Leticia Vargas", "limpieza"],
  ["Alma Rivera", "limpieza"], ["Patricia Gómez", "limpieza"], ["Norma López", "limpieza"],
  ["Silvia Torres", "limpieza"],
  ["Ramón Hernández", "mantenimiento"], ["Jesús Martínez", "mantenimiento"],
  ["Felipe Ramírez", "mantenimiento"], ["Tomás García", "mantenimiento"],
];

const NOMBRES_PROPIETARIOS = [
  "Alberto Coppel Ruiz", "Laura Patrón Esquer", "Familia Echavarría", "Jorge Toledo Félix",
  "Margarita Sánchez Osuna", "Daniel Ochoa Lara", "Karen Whitfield", "Roberto Gaxiola",
  "Inversiones Pacífico Norte", "Teresa Cázares", "Mark & Linda Hansen", "Gilberto Velarde",
];

let contador = 0;
const nuevoId = (prefijo: string) => `${prefijo}-${(++contador).toString(36)}`;

function crearHoja(
  az: ReturnType<typeof crearAzar>,
  recamaras: number,
  banos: number,
  capacidad: number,
  conTerraza: boolean,
  cercaPlaya: boolean,
): AreaInventario[] {
  const areas: string[] = ["Cocina", "Sala", "Recámara principal"];
  if (recamaras >= 2) areas.push("Recámara 2");
  if (recamaras >= 3) areas.push("Recámara 3");
  for (let b = 0; b < banos; b++) areas.push(banos > 1 ? `Baño ${b + 1}` : "Baño");
  if (conTerraza) areas.push("Terraza");
  if (cercaPlaya) areas.push("Playa");
  areas.push("Lavado");

  return areas.map((area) => {
    const base = BIBLIOTECA[area.startsWith("Baño") ? "Baño" : area];
    const factor = capacidad / 4;
    const articulos = base
      .filter(([nombre]) => {
        // Cada depa tiene su propia hoja: algunos artículos opcionales no están en todos.
        if (["Tostador", "Copas", "Refractario", "Cuadros decorativos", "Jacuzzi"].includes(nombre))
          return az.prob(0.55);
        return true;
      })
      .map(([nombre, cantidad]) => {
        const escalable = ["Platos", "Vasos", "Tazas", "Juego de cubiertos", "Toallas", "Copas", "Sillas"].some(
          (p) => nombre.startsWith(p),
        );
        return {
          id: nuevoId("a"),
          nombre,
          cantidad: escalable ? Math.max(2, Math.round(cantidad * factor)) : cantidad,
        };
      });
    return { id: nuevoId("ar"), nombre: area, articulos };
  });
}

export function generarSemilla(hoy = new Date()): Datos {
  contador = 0;
  const az = crearAzar(20261217);
  const dia = (desplazamiento: number) => isoDia(addDays(hoy, desplazamiento));

  const propietarios: Propietario[] = NOMBRES_PROPIETARIOS.map((nombre, i) => {
    const modelos: Propietario["modelo"][] = [
      { tipo: "porcentaje", porcentaje: az.uno([20, 22, 25]) },
      { tipo: "cuota_fija", montoMensual: az.uno([4500, 6000, 7500]) },
      { tipo: "renta_garantizada", montoNoche: az.uno([1200, 1500, 1800]) },
    ];
    return {
      id: `p-${i + 1}`,
      nombre,
      telefono: `669 ${az.entero(100, 999)} ${az.entero(1000, 9999)}`,
      correo: `${nombre.split(" ")[0].toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}@correo.mx`,
      modelo: i % 3 === 0 ? modelos[0] : i % 3 === 1 ? modelos[2] : modelos[az.entero(0, 1)],
    };
  });

  const personal: Personal[] = NOMBRES_PERSONAL.map(([nombre, rol], i) => ({
    id: `s-${i + 1}`,
    nombre,
    rol,
    telefono: `669 ${az.entero(100, 999)} ${az.entero(1000, 9999)}`,
  }));
  const limpieza = personal.filter((p) => p.rol === "limpieza");
  const mantenimiento = personal.filter((p) => p.rol === "mantenimiento");

  // 30 departamentos repartidos en las 5 zonas.
  const reparto: [string, number][] = [
    ["z-marina", 8], ["z-cerritos", 5], ["z-malecon", 7], ["z-dorada", 6], ["z-centro", 4],
  ];
  const departamentos: Departamento[] = [];
  let numProp = 0;
  for (const [zonaId, cuantos] of reparto) {
    for (let i = 0; i < cuantos; i++) {
      const recamaras = az.uno([1, 1, 2, 2, 2, 3]);
      const banos = recamaras === 1 ? 1 : az.uno([1, 2, 2]);
      const capacidad = recamaras * 2 + az.entero(0, 2);
      const cercaPlaya = zonaId !== "z-centro";
      const edificio = az.uno(EDIFICIOS[zonaId]);
      const piso = zonaId === "z-centro" ? az.entero(1, 2) : az.entero(2, 18);
      const nombre = zonaId === "z-centro" ? `${edificio} ${az.uno(["A", "B", "C"])}${piso}` : `${edificio} ${piso}${az.uno(["01", "02", "03", "04", "05"])}`;
      const base = 1200 + recamaras * 650 + (zonaId === "z-marina" || zonaId === "z-cerritos" ? 300 : 0) + az.entero(0, 6) * 50;
      const amenidades = AMENIDADES.filter(() => az.prob(0.45));
      if (!amenidades.includes("Wifi")) amenidades.unshift("Wifi");
      if (!amenidades.includes("Aire acondicionado")) amenidades.unshift("Aire acondicionado");
      departamentos.push({
        id: `d-${departamentos.length + 1}`,
        nombre,
        zonaId,
        propietarioId: propietarios[numProp++ % propietarios.length].id,
        direccion: `${az.uno(CALLES[zonaId])} ${az.entero(100, 4500)}, Mazatlán, Sin.`,
        recamaras,
        banos,
        capacidad,
        metros: 45 + recamaras * 28 + az.entero(0, 20),
        amenidades,
        tarifas: { baja: base, alta: Math.round(base * 1.45 / 50) * 50, festiva: Math.round(base * 1.9 / 50) * 50 },
        hoja: crearHoja(az, recamaras, banos, capacidad, zonaId !== "z-centro" || az.prob(0.3), cercaPlaya),
        activo: true,
      });
    }
  }

  const huespedes: Huesped[] = [];
  const nuevoHuesped = (): Huesped => {
    const nombre = `${az.uno(NOMBRES)} ${az.uno(APELLIDOS)}`;
    const h: Huesped = {
      id: `h-${huespedes.length + 1}`,
      nombre,
      telefono: `${az.uno(["33", "55", "81", "667", "618"])} ${az.entero(1000, 9999)} ${az.entero(1000, 9999)}`,
      correo: `${nombre.split(" ")[0].toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}${az.entero(1, 99)}@mail.com`,
      ciudadOrigen: az.uno(ORIGENES),
    };
    huespedes.push(h);
    return h;
  };

  const reservas: Reserva[] = [];
  const inspecciones: Inspeccion[] = [];
  const tareas: Tarea[] = [];
  const movimientos: Movimiento[] = [];
  const canales: Canal[] = ["airbnb", "airbnb", "airbnb", "booking", "booking", "directo", "vrbo"];

  const resultadosLimpios = (d: Departamento): ResultadoArticulo[] =>
    d.hoja.flatMap((a) => a.articulos.map((x) => ({ articuloId: x.id, encontrados: x.cantidad, estado: "ok" as const })));

  // Cada depa: reservas desde hace 75 días hasta 30 días adelante.
  let hoyN = 0;
  departamentos.forEach((d, idx) => {
    let cursor = -75 + az.entero(0, 4);
    // Garantizamos salidas hoy en algunos depas para la vista de limpieza.
    const saleHoy = idx % 4 === 0;
    while (cursor < 30) {
      const largo = az.entero(2, 7);
      let entrada = cursor;
      let salida = cursor + largo;
      if (saleHoy && entrada < 0 && salida >= 0 && salida <= 7) {
        salida = 0;
        if (salida - entrada < 2) entrada = -3;
      }
      const huesped = az.prob(0.15) && huespedes.length > 5 ? az.uno(huespedes) : nuevoHuesped();
      const n = salida - entrada;
      const tarifa = d.tarifas.baja + (az.prob(0.3) ? d.tarifas.alta - d.tarifas.baja : 0);
      const estado: Reserva["estado"] = salida < 0 ? "terminada" : entrada <= 0 ? "en_curso" : "confirmada";
      const r: Reserva = {
        id: nuevoId("r"),
        departamentoId: d.id,
        huespedId: huesped.id,
        entrada: dia(entrada),
        salida: dia(salida),
        huespedes: az.entero(1, d.capacidad),
        canal: az.uno(canales),
        total: tarifa * n,
        deposito: 1500,
        estado,
      };
      reservas.push(r);

      if (entrada <= 0) {
        inspecciones.push({
          id: nuevoId("i"),
          reservaId: r.id,
          departamentoId: d.id,
          tipo: "entrada",
          personalId: az.uno(limpieza).id,
          cerradaEn: `${r.entrada}T${az.uno(["11", "12", "13"])}:${az.uno(["05", "20", "40"])}:00`,
          resultados: resultadosLimpios(d),
        });
        movimientos.push({
          id: nuevoId("m"),
          departamentoId: d.id,
          tipo: "ingreso",
          categoria: "renta",
          concepto: `Reserva ${n} noches`,
          monto: r.total,
          fecha: r.entrada,
          reservaId: r.id,
        });
      }

      if (salida < 0) {
        const resultados = resultadosLimpios(d);
        const conProblema = az.prob(0.22);
        if (conProblema) {
          const cuantos = az.entero(1, 3);
          for (let k = 0; k < cuantos; k++) {
            const res = az.uno(resultados);
            const art = d.hoja.flatMap((a) => a.articulos).find((a) => a.id === res.articuloId)!;
            if (az.prob(0.55) && art.cantidad > 0) {
              res.encontrados = art.cantidad - 1;
              res.estado = "falta";
            } else {
              res.estado = "danado";
              res.nota = az.uno(["Roto", "Estrellado", "Manchado sin quitar", "No enciende"]);
            }
          }
        }
        const insp: Inspeccion = {
          id: nuevoId("i"),
          reservaId: r.id,
          departamentoId: d.id,
          tipo: "salida",
          personalId: az.uno(limpieza).id,
          cerradaEn: `${r.salida}T${az.uno(["12", "13", "14"])}:${az.uno(["10", "25", "50"])}:00`,
          resultados,
        };
        inspecciones.push(insp);
        movimientos.push({
          id: nuevoId("m"),
          departamentoId: d.id,
          tipo: "gasto",
          categoria: "limpieza",
          concepto: "Limpieza de salida",
          monto: 500,
          fecha: r.salida,
          reservaId: r.id,
        });
        tareas.push({
          id: nuevoId("t"),
          tipo: "limpieza",
          departamentoId: d.id,
          titulo: "Limpieza de salida",
          asignadoA: insp.personalId,
          estado: "hecha",
          fecha: r.salida,
          costo: 500,
          inspeccionId: insp.id,
        });
        if (conProblema && (salida < -7 || az.prob(0.3))) {
          const costo = az.uno([180, 250, 350, 600, 900]);
          tareas.push({
            id: nuevoId("t"),
            tipo: az.prob(0.5) ? "reposicion" : "mantenimiento",
            departamentoId: d.id,
            titulo: "Reponer artículos de la última salida",
            asignadoA: az.uno(mantenimiento).id,
            estado: salida < -6 ? "hecha" : "pendiente",
            fecha: r.salida,
            costo,
            inspeccionId: insp.id,
          });
          if (salida < -6)
            movimientos.push({
              id: nuevoId("m"),
              departamentoId: d.id,
              tipo: "gasto",
              categoria: "reposicion",
              concepto: "Reposición de artículos",
              monto: costo,
              fecha: r.salida,
            });
        }
      } else if (salida === 0) {
        // Sale hoy: la tarea de limpieza está pendiente y la inspección de salida sin hacer.
        tareas.push({
          id: nuevoId("t"),
          tipo: "limpieza",
          departamentoId: d.id,
          titulo: "Limpieza e inspección de salida",
          asignadoA: limpieza[hoyN++ % 4].id,
          estado: "pendiente",
          fecha: r.salida,
          costo: 500,
        });
      }
      cursor = salida + az.entero(0, 6);
    }

    // Gastos fijos y mantenimientos ocasionales.
    for (let mes = 0; mes < 3; mes++) {
      movimientos.push({
        id: nuevoId("m"),
        departamentoId: d.id,
        tipo: "gasto",
        categoria: "servicios",
        concepto: "Luz, agua e internet",
        monto: 900 + d.recamaras * 350 + az.entero(0, 400),
        fecha: dia(-mes * 30 - 5),
      });
    }
    if (az.prob(0.4)) {
      const costo = az.uno([450, 800, 1200, 2400]);
      const titulo = az.uno([
        "Servicio de aire acondicionado", "Fuga en lavabo", "Cambio de chapa", "Pintura de terraza",
        "Reparar regadera", "Revisión de boiler",
      ]);
      const hace = az.entero(5, 60);
      tareas.push({
        id: nuevoId("t"),
        tipo: "mantenimiento",
        departamentoId: d.id,
        titulo,
        asignadoA: az.uno(mantenimiento).id,
        estado: hace > 10 ? "hecha" : "en_proceso",
        fecha: dia(-hace),
        costo,
      });
      if (hace > 10)
        movimientos.push({
          id: nuevoId("m"),
          departamentoId: d.id,
          tipo: "gasto",
          categoria: "mantenimiento",
          concepto: titulo,
          monto: costo,
          fecha: dia(-hace),
        });
    }
  });

  return {
    version: VERSION_DATOS,
    generadoEn: isoDia(hoy),
    ciudades: [{ id: "c-mzt", nombre: "Mazatlán" }],
    zonas: ZONAS,
    propietarios,
    departamentos,
    huespedes,
    reservas,
    personal,
    inspecciones,
    tareas,
    movimientos,
  };
}
