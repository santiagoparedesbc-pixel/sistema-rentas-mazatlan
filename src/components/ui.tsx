"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type PointerEvent as EventoPuntero, type ReactNode } from "react";
import type { EstadoArticulo, Zona } from "@/lib/tipos";

type Variante = "primario" | "secundario" | "fantasma" | "peligro";

// El primario es tinta casi negra: se lee siempre y no compite con la marca.
const estilos: Record<Variante, string> = {
  primario: "bg-ink text-white hover:bg-ink-hover border border-transparent shadow-[0_1px_2px_rgb(21_24_26/0.2)]",
  secundario: "bg-surface text-ink border border-line-strong hover:border-ink-3",
  fantasma: "bg-transparent text-ink-2 border border-transparent hover:bg-sunken hover:text-ink",
  peligro: "bg-surface text-danado border border-danado/40 hover:bg-danado-soft",
};

const base =
  "presionable inline-flex items-center justify-center gap-2 rounded-lg px-4 h-10 text-sm font-medium whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed";

export function Boton({ variante = "primario", className = "", ...props }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={`${base} ${estilos[variante]} ${className}`} {...props} />;
}

export function BotonLink({ variante = "primario", className = "", ...props }: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={`${base} ${estilos[variante]} ${className}`} {...props} />;
}

export function ZonaChip({ zona, className = "" }: { zona?: Zona; className?: string }) {
  if (!zona) return null;
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap text-ink-2 ${className}`}>
      <span className="size-2 shrink-0 rounded-full" style={{ background: zona.color }} />
      {zona.nombre}
    </span>
  );
}

const estadoInfo: Record<EstadoArticulo, { texto: string; clase: string }> = {
  ok: { texto: "Completo", clase: "bg-ok-soft text-ok" },
  falta: { texto: "Falta", clase: "bg-falta-soft text-falta" },
  danado: { texto: "Dañado", clase: "bg-danado-soft text-danado" },
  sucio: { texto: "Sucio", clase: "bg-sucio-soft text-sucio" },
};

export function EstadoChip({ estado }: { estado: EstadoArticulo }) {
  const i = estadoInfo[estado];
  return <span className={`inline-flex h-6 items-center rounded-full px-2 text-xs font-medium ${i.clase}`}>{i.texto}</span>;
}

export function Etiqueta({ children, tono = "neutro" }: { children: ReactNode; tono?: "neutro" | "ok" | "aviso" | "alerta" | "acento" }) {
  const t = {
    neutro: "bg-sunken text-ink-2",
    ok: "bg-ok-soft text-ok",
    aviso: "bg-falta-soft text-falta",
    alerta: "bg-danado-soft text-danado",
    acento: "bg-marca-soft text-marca",
  }[tono];
  return <span className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium whitespace-nowrap ${t}`}>{children}</span>;
}

export function Encabezado({ titulo, detalle, acciones }: { titulo: string; detalle?: ReactNode; acciones?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-8">
      <div>
        <h1 className="text-[28px] leading-8 font-semibold tracking-[-0.02em] text-balance first-letter:uppercase">{titulo}</h1>
        {detalle && <p className="mt-2 text-sm text-ink-2">{detalle}</p>}
      </div>
      {acciones && <div className="flex items-center gap-2">{acciones}</div>}
    </header>
  );
}

export function Panel({ titulo, acciones, children, className = "" }: { titulo?: ReactNode; acciones?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-surface ${className}`}>
      {titulo && (
        <div className="flex h-12 items-center justify-between gap-4 border-b border-line px-4">
          <h2 className="text-sm font-semibold">{titulo}</h2>
          {acciones}
        </div>
      )}
      {children}
    </section>
  );
}

export function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`esqueleto ${className}`} />;
}

export function CargandoPagina() {
  return (
    <div aria-busy="true" aria-label="Cargando">
      <Esqueleto className="h-8 w-64" />
      <Esqueleto className="mt-2 h-4 w-96 max-w-full" />
      <div className="grid gap-4 pt-8 lg:grid-cols-3">
        <Esqueleto className="h-64" />
        <Esqueleto className="h-64" />
        <Esqueleto className="h-64" />
      </div>
    </div>
  );
}

export function Vacio({ titulo, detalle, accion }: { titulo: string; detalle: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="text-sm font-medium">{titulo}</p>
      <p className="mt-2 max-w-sm text-sm text-ink-2">{detalle}</p>
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}

/** Pestañas: el resaltado se desliza hasta la opción nueva. */
export function Pestanas<K extends string>({
  opciones,
  valor,
  onCambiar,
  etiqueta,
  estilo = "segmento",
}: {
  opciones: readonly (readonly [K, ReactNode])[];
  valor: K;
  onCambiar: (k: K) => void;
  etiqueta: string;
  estilo?: "segmento" | "subrayado";
}) {
  const caja = useRef<HTMLDivElement>(null);
  const [barra, setBarra] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const medir = () => {
      const el = caja.current?.querySelector<HTMLElement>(`[data-k="${valor}"]`);
      if (el) setBarra({ x: el.offsetLeft, w: el.offsetWidth });
    };
    medir();
    document.fonts?.ready.then(medir);
  }, [valor, opciones]);

  const segmento = estilo === "segmento";
  return (
    <div
      ref={caja}
      role="tablist"
      aria-label={etiqueta}
      className={segmento ? "relative inline-flex max-w-full overflow-x-auto rounded-lg border border-line-strong bg-surface p-1" : "relative flex gap-6 border-b border-line"}
    >
      {barra && (
        <span
          aria-hidden
          className={`absolute left-0 transition-[transform,width] duration-300 ${segmento ? "top-1 bottom-1 rounded-md bg-ink" : "bottom-[-1px] h-0.5 rounded-full bg-marca"}`}
          style={{ transform: `translateX(${barra.x}px)`, width: barra.w, transitionTimingFunction: "var(--ease-out)" }}
        />
      )}
      {opciones.map(([k, t]) => {
        const activo = k === valor;
        return (
          <button
            key={k}
            data-k={k}
            role="tab"
            aria-selected={activo}
            onClick={() => onCambiar(k)}
            className={
              segmento
                ? `presionable relative z-[1] h-8 shrink-0 rounded-md px-4 text-sm whitespace-nowrap transition-colors duration-200 ${activo ? "font-medium text-white" : "text-ink-2 hover:text-ink"}`
                : `relative h-10 text-sm font-medium transition-colors duration-200 ${activo ? "text-ink" : "text-ink-3 hover:text-ink"}`
            }
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

/** Filtro por zona: la elegida se marca en tinta; el color de la zona queda en su punto. */
export function FiltroZonas({ zonas, valor, onCambiar, cuenta }: { zonas: Zona[]; valor: string | null; onCambiar: (id: string | null) => void; cuenta?: (zonaId: string) => number }) {
  const chip = (activo: boolean) =>
    `presionable inline-flex h-8 items-center gap-2 rounded-full border px-4 text-xs font-medium whitespace-nowrap ${activo ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2 hover:border-ink-3"}`;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por zona">
      <button onClick={() => onCambiar(null)} aria-pressed={!valor} className={chip(!valor)}>
        Todas las zonas
      </button>
      {zonas.map((z) => {
        const activo = valor === z.id;
        return (
          <button key={z.id} onClick={() => onCambiar(activo ? null : z.id)} aria-pressed={activo} className={chip(activo)}>
            <span className="size-2 rounded-full" style={{ background: z.color, boxShadow: activo ? "0 0 0 2px rgb(255 255 255 / 0.9)" : undefined }} />
            {z.nombre}
            {cuenta && <span className="cifras opacity-60">{cuenta(z.id)}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Cifra que cuenta hasta su valor cuando aparece o cambia. */
export function Cifra({ valor, formato = (n: number) => n.toLocaleString("es-MX"), className = "" }: { valor: number; formato?: (n: number) => string; className?: string }) {
  const [mostrado, setMostrado] = useState(0);
  const previo = useRef(0);
  useEffect(() => {
    const desde = previo.current;
    previo.current = valor;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 700;
    const inicio = performance.now();
    let raf = 0;
    const paso = (t: number) => {
      const p = Math.min(1, (t - inicio) / dur);
      setMostrado(desde + (valor - desde) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor]);
  return <span className={`cifras ${className}`}>{formato(Math.round(mostrado))}</span>;
}

/**
 * Reordenamiento animado (FLIP): cada fila con data-flip se desliza a su nuevo lugar.
 * `dependencia` es lo que cambia el orden.
 */
export function useFlip<T extends HTMLElement>(dependencia: unknown) {
  const contenedor = useRef<T>(null);
  const posiciones = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const filas = contenedor.current?.querySelectorAll<HTMLElement>("[data-flip]") ?? [];
    const nuevas = new Map<string, number>();
    filas.forEach((el) => {
      const id = el.dataset.flip!;
      const y = el.getBoundingClientRect().top;
      nuevas.set(id, y);
      const antes = posiciones.current.get(id);
      if (antes !== undefined && antes !== y) {
        el.animate([{ transform: `translateY(${antes - y}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      }
    });
    posiciones.current = nuevas;
  }, [dependencia]);
  return contenedor;
}

/** Botón magnético: se inclina un poco hacia el mouse. Solo para la acción principal. */
export function useMagnetico<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.2}px`;
    };
    const salir = () => (el.style.translate = "");
    el.style.transition = "translate 320ms var(--ease-spring), transform 320ms var(--ease-spring), background-color 160ms ease";
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", salir);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
    };
  }, []);
  return ref;
}

/** Para .foco-mouse: guarda la posición del mouse en variables CSS. */
export const seguirMouse = (e: EventoPuntero<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/** Aviso flotante, con opción de deshacer. */
export function Aviso({ texto, onDeshacer, onCerrar }: { texto: string; onDeshacer?: () => void; onCerrar: () => void }) {
  const cerrar = useRef(onCerrar);
  useEffect(() => {
    cerrar.current = onCerrar;
  });
  useEffect(() => {
    const t = setTimeout(() => cerrar.current(), 5000);
    return () => clearTimeout(t);
  }, [texto]);
  return (
    <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      <div role="status" className="aparecer flex items-center gap-4 rounded-xl bg-ink py-2 pr-2 pl-4 text-sm text-white shadow-[0_8px_24px_-8px_rgb(21_24_26/0.5)]">
        {texto}
        {onDeshacer && (
          <button
            onClick={() => {
              onDeshacer();
              onCerrar();
            }}
            className="presionable h-8 rounded-md bg-white/15 px-4 font-medium hover:bg-white/25"
          >
            Deshacer
          </button>
        )}
      </div>
    </div>
  );
}

/** Sello de la marca: el único lugar donde el verde Pacífico se ve a tamaño completo. */
export function Sello({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#0e6b66" />
      <path d="M6 21c3.3 0 3.3-3 6.7-3s3.3 3 6.6 3 3.4-3 6.7-3" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="16" cy="11.5" r="3.2" fill="#fff" />
    </svg>
  );
}
