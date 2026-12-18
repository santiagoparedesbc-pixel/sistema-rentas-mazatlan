"use client";

import { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { generarSemilla, VERSION_DATOS } from "./semilla";
import type { AreaInventario, Datos, Inspeccion, Movimiento, Tarea } from "./tipos";
import { hoyISO } from "./formato";

interface Acciones {
  reiniciar: () => void;
  guardarHoja: (departamentoId: string, hoja: AreaInventario[]) => void;
  cerrarInspeccion: (inspeccion: Inspeccion) => void;
  crearTarea: (tarea: Omit<Tarea, "id">) => void;
  actualizarTarea: (id: string, cambios: Partial<Tarea>) => void;
  agregarMovimiento: (mov: Omit<Movimiento, "id">) => void;
  solicitarReserva: (s: { departamentoId: string; entrada: string; salida: string; huespedes: number; nombre: string; telefono: string; correo: string; total: number }) => string;
}

export type Estado = Datos & Acciones;

const id = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const useDatos = create<Estado>()(
  persist(
    (set) => ({
      ...generarSemilla(),
      reiniciar: () => set(generarSemilla()),
      guardarHoja: (departamentoId, hoja) =>
        set((s) => ({
          departamentos: s.departamentos.map((d) => (d.id === departamentoId ? { ...d, hoja } : d)),
        })),
      cerrarInspeccion: (inspeccion) =>
        set((s) => {
          const cerrada = { ...inspeccion, id: inspeccion.id || id("i"), cerradaEn: inspeccion.cerradaEn || format(new Date(), "yyyy-MM-dd'T'HH:mm:ss") };
          const cambios: Partial<Datos> = {
            inspecciones: [...s.inspecciones.filter((i) => i.id !== cerrada.id), cerrada],
          };
          if (cerrada.tipo === "salida") {
            const hoy = hoyISO();
            cambios.reservas = s.reservas.map((r) =>
              r.id === cerrada.reservaId ? { ...r, estado: "terminada" } : r,
            );
            cambios.tareas = s.tareas.map((t) =>
              t.tipo === "limpieza" && t.departamentoId === cerrada.departamentoId && t.estado !== "hecha"
                ? { ...t, estado: "hecha", inspeccionId: cerrada.id, asignadoA: cerrada.personalId }
                : t,
            );
            cambios.movimientos = [
              ...s.movimientos,
              {
                id: id("m"),
                departamentoId: cerrada.departamentoId,
                tipo: "gasto",
                categoria: "limpieza",
                concepto: "Limpieza de salida",
                monto: 500,
                fecha: hoy,
                reservaId: cerrada.reservaId,
              },
            ];
          }
          return cambios;
        }),
      crearTarea: (tarea) => set((s) => ({ tareas: [...s.tareas, { ...tarea, id: id("t") }] })),
      actualizarTarea: (tid, cambios) =>
        set((s) => ({ tareas: s.tareas.map((t) => (t.id === tid ? { ...t, ...cambios } : t)) })),
      solicitarReserva: (sol) => {
        const hid = id("h");
        const rid = id("r");
        set((s) => ({
          huespedes: [...s.huespedes, { id: hid, nombre: sol.nombre, telefono: sol.telefono, correo: sol.correo, ciudadOrigen: "Sitio web" }],
          reservas: [
            ...s.reservas,
            { id: rid, departamentoId: sol.departamentoId, huespedId: hid, entrada: sol.entrada, salida: sol.salida, huespedes: sol.huespedes, canal: "directo", total: sol.total, deposito: 1500, estado: "confirmada" },
          ],
        }));
        return rid;
      },
      agregarMovimiento: (mov) => set((s) => ({ movimientos: [...s.movimientos, { ...mov, id: id("m") }] })),
    }),
    {
      name: "rentas-demo",
      version: VERSION_DATOS,
      storage: createJSONStorage(() => localStorage),
      // Si cambia la versión de los datos, se regenera la demo.
      migrate: () => generarSemilla() as unknown as Estado,
    },
  ),
);

/** Evita diferencias entre el render del servidor y los datos guardados en el navegador. */
export function useListo() {
  return useSyncExternalStore(
    (avisar) => useDatos.persist.onFinishHydration(avisar),
    () => useDatos.persist.hasHydrated(),
    () => false,
  );
}

/** Quién está usando la app del celular (en la demo se elige de una lista). */
export const useSesion = create<{ personaId: string; elegir: (id: string) => void }>()(
  persist((set) => ({ personaId: "s-7", elegir: (personaId) => set({ personaId }) }), {
    name: "rentas-demo-sesion",
    storage: createJSONStorage(() => localStorage),
  }),
);

/** Mensajes automáticos: cuáles están activos y el texto de cada uno (en la demo no se envía nada). */
export const useMensajes = create<{ activos: Record<string, boolean>; textos: Record<string, string>; alternar: (id: string) => void; editar: (id: string, texto: string) => void }>()(
  persist(
    (set) => ({
      activos: { confirmacion: true, dia_antes: true, hora_antes: true, gracias: true, resena: false, pago: false, bienvenida: true },
      textos: {},
      alternar: (id) => set((s) => ({ activos: { ...s.activos, [id]: !s.activos[id] } })),
      editar: (id, texto) => set((s) => ({ textos: { ...s.textos, [id]: texto } })),
    }),
    { name: "rentas-demo-mensajes", storage: createJSONStorage(() => localStorage) },
  ),
);
