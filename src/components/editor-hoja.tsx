"use client";

import { useState } from "react";
import { Minus, Plus, Trash2, Copy } from "lucide-react";
import type { AreaInventario, Departamento } from "@/lib/tipos";
import { Boton } from "./ui";

const nuevoId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const copiarConIds = (hoja: AreaInventario[]): AreaInventario[] =>
  hoja.map((a) => ({ ...a, id: nuevoId("ar"), articulos: a.articulos.map((x) => ({ ...x, id: nuevoId("a") })) }));

export function EditorHoja({
  depa,
  otros,
  onGuardar,
}: {
  depa: Departamento;
  otros: Departamento[];
  onGuardar: (hoja: AreaInventario[]) => void;
}) {
  const [hoja, setHoja] = useState<AreaInventario[]>(depa.hoja);
  const [guardado, setGuardado] = useState(false);
  const sucio = JSON.stringify(hoja) !== JSON.stringify(depa.hoja);

  const cambiarArea = (areaId: string, f: (a: AreaInventario) => AreaInventario) => {
    setGuardado(false);
    setHoja((h) => h.map((a) => (a.id === areaId ? f(a) : a)));
  };

  const total = hoja.reduce((n, a) => n + a.articulos.reduce((m, x) => m + x.cantidad, 0), 0);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2 cifras">
          {hoja.length} áreas · {hoja.reduce((n, a) => n + a.articulos.length, 0)} artículos · {total} piezas en total
        </p>
        <div className="flex items-center gap-2">
          <label className="relative inline-flex">
            <Copy className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
            <select
              value=""
              onChange={(e) => {
                const otro = otros.find((o) => o.id === e.target.value);
                if (otro) {
                  setGuardado(false);
                  setHoja(copiarConIds(otro.hoja));
                }
              }}
              className="h-9 appearance-none rounded-[10px] border border-line-strong bg-surface pr-3 pl-9 text-sm text-ink-2 hover:border-ink-3 focus:border-accent focus:outline-none"
              aria-label="Copiar la hoja de otro departamento"
            >
              <option value="">Copiar hoja de otro depa…</option>
              {otros.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre} ({o.recamaras} rec.)
                </option>
              ))}
            </select>
          </label>
          <Boton
            variante="secundario"
            onClick={() => {
              setGuardado(false);
              setHoja((h) => [...h, { id: nuevoId("ar"), nombre: "Nueva área", articulos: [] }]);
            }}
          >
            <Plus className="size-4" />
            Área
          </Boton>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {hoja.map((area) => (
          <section key={area.id} className="rounded-xl border border-line bg-surface">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2">
              <input
                value={area.nombre}
                onChange={(e) => cambiarArea(area.id, (a) => ({ ...a, nombre: e.target.value }))}
                className="h-8 min-w-0 flex-1 rounded-md bg-transparent px-1.5 text-sm font-semibold hover:bg-ground focus:bg-ground focus:outline-none"
                aria-label="Nombre del área"
              />
              <span className="text-xs text-ink-3 cifras">{area.articulos.length}</span>
              <button
                onClick={() => {
                  setGuardado(false);
                  setHoja((h) => h.filter((a) => a.id !== area.id));
                }}
                className="presionable grid size-8 place-items-center rounded-md text-ink-3 hover:bg-danado-soft hover:text-danado"
                aria-label={`Quitar el área ${area.nombre}`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <ul className="divide-y divide-line">
              {area.articulos.map((art) => (
                <li key={art.id} className="flex items-center gap-2 px-3 py-1.5">
                  <input
                    value={art.nombre}
                    onChange={(e) =>
                      cambiarArea(area.id, (a) => ({
                        ...a,
                        articulos: a.articulos.map((x) => (x.id === art.id ? { ...x, nombre: e.target.value } : x)),
                      }))
                    }
                    className="h-8 min-w-0 flex-1 rounded-md bg-transparent px-1.5 text-sm hover:bg-ground focus:bg-ground focus:outline-none"
                    aria-label="Nombre del artículo"
                  />
                  <div className="flex items-center rounded-lg border border-line">
                    <button
                      onClick={() =>
                        cambiarArea(area.id, (a) => ({
                          ...a,
                          articulos: a.articulos.map((x) => (x.id === art.id ? { ...x, cantidad: Math.max(1, x.cantidad - 1) } : x)),
                        }))
                      }
                      className="presionable grid size-7 place-items-center text-ink-2 hover:text-ink"
                      aria-label={`Menos ${art.nombre}`}
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-medium cifras">{art.cantidad}</span>
                    <button
                      onClick={() =>
                        cambiarArea(area.id, (a) => ({
                          ...a,
                          articulos: a.articulos.map((x) => (x.id === art.id ? { ...x, cantidad: x.cantidad + 1 } : x)),
                        }))
                      }
                      className="presionable grid size-7 place-items-center text-ink-2 hover:text-ink"
                      aria-label={`Más ${art.nombre}`}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => cambiarArea(area.id, (a) => ({ ...a, articulos: a.articulos.filter((x) => x.id !== art.id) }))}
                    className="presionable grid size-7 place-items-center rounded-md text-ink-3 hover:bg-danado-soft hover:text-danado"
                    aria-label={`Quitar ${art.nombre}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() =>
                cambiarArea(area.id, (a) => ({
                  ...a,
                  articulos: [...a.articulos, { id: nuevoId("a"), nombre: "", cantidad: 1 }],
                }))
              }
              className="flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-sm text-accent hover:bg-accent-soft/50"
            >
              <Plus className="size-4" />
              Agregar artículo
            </button>
          </section>
        ))}
      </div>

      {(sucio || guardado) && (
        <div className="aparecer sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3 shadow-[0_8px_24px_-8px_rgba(15,61,62,0.25)]">
          <p className="text-sm text-ink-2">{guardado && !sucio ? "Hoja guardada. Las próximas inspecciones usarán esta versión." : "Tienes cambios sin guardar en la hoja."}</p>
          {sucio && (
            <div className="flex gap-2">
              <Boton variante="fantasma" onClick={() => setHoja(depa.hoja)}>
                Descartar
              </Boton>
              <Boton
                onClick={() => {
                  const limpia = hoja
                    .map((a) => ({ ...a, nombre: a.nombre.trim() || "Área", articulos: a.articulos.filter((x) => x.nombre.trim()) }))
                    .filter((a) => a.articulos.length || a.nombre);
                  onGuardar(limpia);
                  setHoja(limpia);
                  setGuardado(true);
                }}
              >
                Guardar hoja
              </Boton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
