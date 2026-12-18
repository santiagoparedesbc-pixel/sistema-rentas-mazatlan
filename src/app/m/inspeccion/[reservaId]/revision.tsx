"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Camera, Check, CheckCheck, Minus, Plus, X } from "lucide-react";
import { useDatos, useListo, useSesion } from "@/lib/store";
import { diferencias, inspeccionEntrada } from "@/lib/calculos";
import type { EstadoArticulo, Inspeccion, ResultadoArticulo } from "@/lib/tipos";
import { Esqueleto, EstadoChip, ZonaChip } from "@/components/ui";

/** Reduce la foto antes de guardarla para que la demo no llene el almacenamiento del navegador. */
async function reducirFoto(archivo: File, lado = 480): Promise<string> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.6);
}

const problemas: { estado: Exclude<EstadoArticulo, "ok">; texto: string }[] = [
  { estado: "falta", texto: "Falta" },
  { estado: "danado", texto: "Dañado" },
  { estado: "sucio", texto: "Sucio" },
];

export function RevisionSalida({ reservaId }: { reservaId: string }) {
  const listo = useListo();
  const datos = useDatos();
  const personaId = useSesion((s) => s.personaId);
  const [resultados, setResultados] = useState<Record<string, ResultadoArticulo>>({});
  const [abierto, setAbierto] = useState<string | null>(null);
  const [cerrada, setCerrada] = useState<Inspeccion | null>(null);
  const camara = useRef<HTMLInputElement>(null);
  const [fotoPara, setFotoPara] = useState<string | null>(null);

  if (!listo)
    return (
      <div className="space-y-4 p-4">
        <Esqueleto className="h-16" />
        <Esqueleto className="h-40" />
        <Esqueleto className="h-40" />
      </div>
    );

  const reserva = datos.reservas.find((r) => r.id === reservaId);
  const depa = reserva && datos.departamentos.find((d) => d.id === reserva.departamentoId);
  if (!reserva || !depa)
    return (
      <div className="p-6 text-center">
        <p className="font-medium">No encontramos esta salida</p>
        <Link href="/m" className="mt-4 inline-block text-sm font-medium underline">Volver a mis salidas</Link>
      </div>
    );

  const zona = datos.zonas.find((z) => z.id === depa.zonaId);
  const entrada = inspeccionEntrada(datos, reserva.id);
  const esperado = (articuloId: string, cantidad: number) => entrada?.resultados.find((r) => r.articuloId === articuloId)?.encontrados ?? cantidad;
  const todos = depa.hoja.flatMap((a) => a.articulos);
  const revisados = todos.filter((a) => resultados[a.id]).length;
  const conProblema = Object.values(resultados).filter((r) => r.estado !== "ok").length;

  const poner = (articuloId: string, r: Partial<ResultadoArticulo>, base: number) =>
    setResultados((prev) => {
      const actual: Partial<ResultadoArticulo> = prev[articuloId] ?? {};
      return { ...prev, [articuloId]: { articuloId, encontrados: base, estado: "ok", ...actual, ...r } as ResultadoArticulo };
    });

  const marcarArea = (areaId: string) => {
    const area = depa.hoja.find((a) => a.id === areaId)!;
    setResultados((prev) => {
      const sig = { ...prev };
      for (const a of area.articulos) if (!sig[a.id]) sig[a.id] = { articuloId: a.id, encontrados: esperado(a.id, a.cantidad), estado: "ok" };
      return sig;
    });
  };

  const cerrar = () => {
    const insp: Inspeccion = {
      id: "",
      reservaId: reserva.id,
      departamentoId: depa.id,
      tipo: "salida",
      personalId: personaId,
      cerradaEn: "",
      resultados: todos.map((a) => resultados[a.id]),
    };
    datos.cerrarInspeccion(insp);
    setCerrada(insp);
    window.scrollTo({ top: 0 });
  };

  if (cerrada) {
    const difs = diferencias(depa, cerrada, entrada);
    return (
      <div className="adelante px-4 pt-12 pb-12">
        <span className={`grid size-14 place-items-center rounded-full ${difs.length ? "bg-falta-soft text-falta" : "bg-ok-soft text-ok"}`}>
          {difs.length ? <AlertTriangle className="size-8" /> : <CheckCheck className="size-8" />}
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-balance">
          {difs.length ? `${difs.length} diferencia${difs.length > 1 ? "s" : ""} contra la entrada` : "Todo coincide con la entrada"}
        </h1>
        <p className="mt-2 text-ink-2">
          La revisión de {depa.nombre} ya está en la oficina{difs.length ? " para que decidan si se repone, se repara o se cobra al depósito." : "."} También quedó registrado el pago de limpieza.
        </p>
        {difs.length > 0 && (
          <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
            {difs.map((d) => (
              <li key={d.articuloId} className="flex items-center justify-between gap-4 px-4 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{d.articulo}</p>
                  <p className="text-xs text-ink-3">{d.area}</p>
                </div>
                <div className="flex items-center gap-2">
                  {d.estado === "falta" && <span className="text-sm cifras text-ink-2">{d.encontrados}/{d.esperados}</span>}
                  <EstadoChip estado={d.estado} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link href="/m" className="presionable mt-8 flex h-12 items-center justify-center rounded-lg bg-ink text-base font-medium text-white hover:bg-ink-hover">
          Volver a mis salidas
        </Link>
      </div>
    );
  }

  return (
    <div className="adelante pb-32">
      <input
        ref={camara}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const archivo = e.target.files?.[0];
          if (archivo && fotoPara) {
            const art = todos.find((a) => a.id === fotoPara)!;
            const foto = await reducirFoto(archivo);
            poner(fotoPara, { foto }, esperado(art.id, art.cantidad));
          }
          e.target.value = "";
        }}
      />

      <header className="sticky top-0 z-10 border-b border-line bg-surface/95 px-4 pt-4 pb-4 backdrop-blur">
        <div className="flex items-center gap-4">
          <Link href="/m" className="grid size-10 place-items-center rounded-full hover:bg-sunken" aria-label="Volver">
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold">{depa.nombre}</p>
            <div className="flex items-center gap-2 text-xs text-ink-3">
              <ZonaChip zona={zona} />
              <span>Revisión de salida</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-marca transition-[width] duration-300" style={{ width: `${(revisados / todos.length) * 100}%`, transitionTimingFunction: "var(--ease-out)" }} />
          </div>
          <span className="text-xs font-medium cifras text-ink-2">{revisados}/{todos.length}</span>
        </div>
      </header>

      <div className="space-y-8 px-4 pt-4">
        {depa.hoja.map((area) => {
          const faltan = area.articulos.filter((a) => !resultados[a.id]).length;
          return (
            <section key={area.id}>
              <div className="flex items-center justify-between pb-2">
                <h2 className="text-sm font-semibold">{area.nombre}</h2>
                {faltan > 0 ? (
                  <button onClick={() => marcarArea(area.id)} className="presionable inline-flex h-8 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-xs font-medium text-ink">
                    <CheckCheck className="size-4 text-marca" /> Todo completo ({faltan})
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ok"><Check className="size-4" /> Revisada</span>
                )}
              </div>
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                {area.articulos.map((art) => {
                  const base = esperado(art.id, art.cantidad);
                  const r = resultados[art.id];
                  const expandido = abierto === art.id;
                  return (
                    <li key={art.id} className={`transition-colors duration-300 ${r && r.estado !== "ok" ? "bg-falta-soft/50" : ""}`}>
                      <div className="flex items-center gap-4 px-4 py-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-base leading-6">{art.nombre}</p>
                          <p className="text-xs text-ink-3 cifras">
                            {r && r.estado !== "ok" ? (
                              <span className="inline-flex items-center gap-2"><EstadoChip estado={r.estado} /> {r.encontrados} de {base}</span>
                            ) : (
                              `${base} en la entrada`
                            )}
                          </p>
                        </div>
                        <button
                          onClick={() => setAbierto(expandido ? null : art.id)}
                          className={`presionable grid size-12 place-items-center rounded-full border ${r && r.estado !== "ok" ? "border-falta bg-falta text-white" : expandido ? "border-ink bg-ink text-white" : "border-line-strong text-ink-2"}`}
                          aria-label={`Reportar problema con ${art.nombre}`}
                          aria-expanded={expandido}
                        >
                          <span className="morph"><AlertTriangle data-visible={!expandido} className="size-[18px]" /><X data-visible={expandido} className="size-5" /></span>
                        </button>
                        <button
                          onClick={() => {
                            poner(art.id, { estado: "ok", encontrados: base, nota: undefined }, base);
                            if (expandido) setAbierto(null);
                          }}
                          className={`presionable grid size-12 place-items-center rounded-full border ${r?.estado === "ok" ? "border-ok bg-ok text-white" : "border-line-strong text-ink-2"}`}
                          aria-label={`${art.nombre} completo`}
                          aria-pressed={r?.estado === "ok"}
                        >
                          <span className="morph"><Check data-visible={r?.estado === "ok"} className="size-5" strokeWidth={2.5} /><Check data-visible={r?.estado !== "ok"} className="size-5" /></span>
                        </button>
                      </div>

                      <div className="expansor" data-abierto={expandido} inert={!expandido}>
                        <div><div className="space-y-4 border-t border-line bg-ground p-4">
                          <div className="flex gap-2">
                            {problemas.map((p) => (
                              <button
                                key={p.estado}
                                onClick={() => poner(art.id, { estado: p.estado, encontrados: p.estado === "falta" ? Math.max(0, base - 1) : (r?.encontrados ?? base) }, base)}
                                className={`presionable h-10 flex-1 rounded-lg border text-sm font-medium ${r?.estado === p.estado ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2"}`}
                              >
                                {p.texto}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-sm text-ink-2">Encontrados</span>
                            <div className="flex items-center rounded-lg border border-line-strong bg-surface">
                              <button onClick={() => poner(art.id, { encontrados: Math.max(0, (r?.encontrados ?? base) - 1), estado: r?.estado && r.estado !== "ok" ? r.estado : "falta" }, base)} className="presionable grid size-10 place-items-center" aria-label="Uno menos"><Minus className="size-4" /></button>
                              <span className="w-10 text-center font-semibold cifras">{r?.encontrados ?? base}</span>
                              <button onClick={() => poner(art.id, { encontrados: Math.min(base, (r?.encontrados ?? base) + 1) }, base)} className="presionable grid size-10 place-items-center" aria-label="Uno más"><Plus className="size-4" /></button>
                            </div>
                          </div>
                          <input
                            value={r?.nota ?? ""}
                            onChange={(e) => poner(art.id, { nota: e.target.value, estado: r?.estado && r.estado !== "ok" ? r.estado : "danado" }, base)}
                            placeholder="Nota (ej. vaso estrellado)"
                            className="h-12 w-full rounded-lg border border-line-strong bg-surface px-4 text-base placeholder:text-ink-3 focus:border-marca focus:outline-none"
                          />
                          <div className="flex items-center gap-4">
                            {r?.foto ? (
                              <div className="relative">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={r.foto} alt={`Foto de ${art.nombre}`} className="size-16 rounded-xl object-cover" />
                                <button onClick={() => poner(art.id, { foto: undefined }, base)} className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-white" aria-label="Quitar foto"><X className="size-4" /></button>
                              </div>
                            ) : null}
                            <button
                              onClick={() => {
                                setFotoPara(art.id);
                                camara.current?.click();
                              }}
                              className="presionable inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium text-ink-2"
                            >
                              <Camera className="size-4" /> {r?.foto ? "Cambiar foto" : "Tomar foto"}
                            </button>
                            <button onClick={() => setAbierto(null)} className="presionable ml-auto h-10 rounded-lg bg-ink px-4 text-sm font-medium text-white">Listo</button>
                          </div>
                        </div></div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md border-t border-line bg-surface/95 px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur">
        <button
          onClick={cerrar}
          disabled={revisados < todos.length}
          className="presionable h-12 w-full rounded-lg bg-ink text-base font-medium text-white hover:bg-ink-hover disabled:bg-sunken disabled:text-ink-3"
        >
          {revisados < todos.length ? `Faltan ${todos.length - revisados} por revisar` : conProblema ? `Cerrar revisión con ${conProblema} problema${conProblema > 1 ? "s" : ""}` : "Cerrar revisión: todo completo"}
        </button>
      </div>
    </div>
  );
}
