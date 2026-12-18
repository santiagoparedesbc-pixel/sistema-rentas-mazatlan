import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { EstadoArticulo, Zona } from "@/lib/tipos";

type Variante = "primario" | "secundario" | "fantasma" | "peligro";

const estilos: Record<Variante, string> = {
  primario: "bg-accent text-white hover:bg-accent-hover border border-transparent",
  secundario: "bg-surface text-ink border border-line-strong hover:border-ink-3",
  fantasma: "bg-transparent text-ink-2 border border-transparent hover:bg-sunken hover:text-ink",
  peligro: "bg-surface text-danado border border-danado/40 hover:bg-danado-soft",
};

const base =
  "presionable inline-flex items-center justify-center gap-2 rounded-[10px] px-3.5 h-9 text-sm font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed";

export function Boton({
  variante = "primario",
  className = "",
  ...props
}: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={`${base} ${estilos[variante]} ${className}`} {...props} />;
}

export function BotonLink({
  variante = "primario",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={`${base} ${estilos[variante]} ${className}`} {...props} />;
}

export function ZonaChip({ zona, className = "" }: { zona?: Zona; className?: string }) {
  if (!zona) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
      style={{ background: `${zona.color}1a`, color: zona.color }}
    >
      <span className="size-1.5 rounded-full" style={{ background: zona.color }} />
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
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${i.clase}`}>{i.texto}</span>;
}

export function Etiqueta({ children, tono = "neutro" }: { children: ReactNode; tono?: "neutro" | "ok" | "aviso" | "alerta" | "acento" }) {
  const t = {
    neutro: "bg-sunken text-ink-2",
    ok: "bg-ok-soft text-ok",
    aviso: "bg-falta-soft text-falta",
    alerta: "bg-danado-soft text-danado",
    acento: "bg-accent-soft text-accent",
  }[tono];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}

export function Encabezado({ titulo, detalle, acciones }: { titulo: string; detalle?: ReactNode; acciones?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-balance">{titulo}</h1>
        {detalle && <p className="mt-1 text-sm text-ink-2">{detalle}</p>}
      </div>
      {acciones && <div className="flex items-center gap-2">{acciones}</div>}
    </header>
  );
}

export function Panel({ titulo, acciones, children, className = "" }: { titulo?: ReactNode; acciones?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-surface ${className}`}>
      {titulo && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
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
    <div className="space-y-4" aria-busy="true" aria-label="Cargando">
      <Esqueleto className="h-8 w-64" />
      <Esqueleto className="h-4 w-96" />
      <div className="grid gap-4 pt-4 lg:grid-cols-3">
        <Esqueleto className="h-64" />
        <Esqueleto className="h-64" />
        <Esqueleto className="h-64" />
      </div>
    </div>
  );
}

export function Vacio({ titulo, detalle, accion }: { titulo: string; detalle: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <p className="text-sm font-medium">{titulo}</p>
      <p className="mt-1 max-w-sm text-sm text-ink-2">{detalle}</p>
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}
