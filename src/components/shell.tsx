"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ClipboardCheck, Building2, Home, MessageCircle, Search, UserRound, Wallet, Wrench, RotateCcw, CornerDownLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useDatos } from "@/lib/store";
import { Sello } from "./ui";
import { SelectorVista } from "./selector-vista";

const navegacion = [
  { href: "/panel", texto: "Hoy", icono: Home },
  { href: "/departamentos", texto: "Departamentos", icono: Building2 },
  { href: "/inspecciones", texto: "Inspecciones", icono: ClipboardCheck },
  { href: "/tareas", texto: "Tareas", icono: Wrench },
  { href: "/calendario", texto: "Calendario", icono: CalendarDays },
  { href: "/propietarios", texto: "Propietarios", icono: UserRound },
  { href: "/mensajes", texto: "Mensajes", icono: MessageCircle },
];

export function Shell({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const reiniciar = useDatos((s) => s.reiniciar);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setBuscando(true);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const activo = (href: string) => ruta === href || ruta.startsWith(`${href}/`);

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface md:flex">
        <Link href="/" className="flex h-16 items-center gap-2 px-4">
          <Sello />
          <span>
            <span className="block text-sm leading-4 font-semibold tracking-[-0.01em]">Rentas Mazatlán</span>
            <span className="block text-xs text-ink-3">Oficina</span>
          </span>
        </Link>
        <div className="px-4 pb-4">
          <button
            onClick={() => setBuscando(true)}
            className="presionable flex h-10 w-full items-center gap-2 rounded-lg border border-line bg-ground px-2 text-sm text-ink-3 hover:border-line-strong"
          >
            <Search className="size-4" />
            Buscar
            <kbd className="ml-auto rounded border border-line bg-surface px-1 font-sans text-xs">Ctrl K</kbd>
          </button>
        </div>
        <nav className="flex-1 px-2" aria-label="Principal">
          {navegacion.map(({ href, texto, icono: Icono }) => (
            <Link
              key={href}
              href={href}
              aria-current={activo(href) ? "page" : undefined}
              className={`group relative flex h-10 items-center gap-4 rounded-lg px-2 text-sm transition-colors duration-150 ${
                activo(href) ? "bg-sunken font-medium text-ink" : "text-ink-2 hover:bg-sunken/60 hover:text-ink"
              }`}
            >
              <Icono className={`size-4 ${activo(href) ? "text-marca" : ""}`} strokeWidth={1.75} />
              {texto}
            </Link>
          ))}
          <span className="flex h-10 items-center gap-4 px-2 text-sm text-ink-3" aria-disabled="true">
            <Wallet className="size-4" strokeWidth={1.75} />
            Finanzas
            <span className="ml-auto text-xs">Pronto</span>
          </span>
        </nav>
        <div className="border-t border-line p-2">
          <button
            onClick={() => {
              if (window.confirm("¿Reiniciar la demo? Se pierden los cambios hechos.")) reiniciar();
            }}
            className="flex h-10 w-full items-center gap-4 rounded-lg px-2 text-left text-sm text-ink-3 hover:bg-sunken hover:text-ink"
          >
            <RotateCcw className="size-4" strokeWidth={1.75} />
            Reiniciar datos de ejemplo
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <div className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-ground/90 px-4 backdrop-blur lg:px-8">
          <Link href="/" className="md:hidden" aria-label="Inicio">
            <Sello />
          </Link>
          <p className="hidden text-xs text-ink-3 sm:block">Demo con datos de ejemplo. Ningún nombre, depa ni monto es real.</p>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setBuscando(true)} className="presionable grid size-10 place-items-center rounded-lg text-ink-2 hover:bg-sunken md:hidden" aria-label="Buscar">
              <Search className="size-5" />
            </button>
            <SelectorVista actual="oficina" />
          </div>
        </div>
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 lg:px-8">{children}</main>
      </div>

      {/* Navegación inferior en celular: los cinco destinos más usados. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Principal">
        {navegacion.slice(0, 5).map(({ href, texto, icono: Icono }) => (
          <Link key={href} href={href} aria-current={activo(href) ? "page" : undefined} className={`flex flex-col items-center justify-center gap-1 text-[11px] ${activo(href) ? "font-medium text-ink" : "text-ink-3"}`}>
            <Icono className={`size-5 ${activo(href) ? "text-marca" : ""}`} strokeWidth={1.75} />
            {texto}
          </Link>
        ))}
      </nav>

      {buscando && <Buscador onCerrar={() => setBuscando(false)} />}
    </div>
  );
}

type Resultado = { tipo: string; titulo: string; detalle: string; href: string };

function Buscador({ onCerrar }: { onCerrar: () => void }) {
  const datos = useDatos();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [indice, setIndice] = useState(0);
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  const resultados = useMemo<Resultado[]>(() => {
    const t = q.trim().toLowerCase();
    if (!t) return navegacion.map((n) => ({ tipo: "Ir a", titulo: n.texto, detalle: "", href: n.href }));
    const zona = new Map(datos.zonas.map((z) => [z.id, z.nombre]));
    const out: Resultado[] = [];
    for (const d of datos.departamentos)
      if (`${d.nombre} ${zona.get(d.zonaId)}`.toLowerCase().includes(t)) out.push({ tipo: "Depa", titulo: d.nombre, detalle: `${zona.get(d.zonaId)} · ${d.recamaras} rec.`, href: `/departamentos/${d.id}` });
    for (const p of datos.propietarios)
      if (p.nombre.toLowerCase().includes(t)) out.push({ tipo: "Propietario", titulo: p.nombre, detalle: p.telefono, href: `/propietario/${p.id}` });
    for (const h of datos.huespedes)
      if (`${h.nombre} ${h.telefono}`.toLowerCase().includes(t)) {
        const r = datos.reservas.filter((x) => x.huespedId === h.id).sort((a, b) => (a.entrada < b.entrada ? 1 : -1))[0];
        if (r) out.push({ tipo: "Huésped", titulo: h.nombre, detalle: `${h.ciudadOrigen} · ${h.telefono}`, href: `/departamentos/${r.departamentoId}` });
      }
    return out.slice(0, 8);
  }, [q, datos]);

  const ir = (r?: Resultado) => {
    if (!r) return;
    onCerrar();
    router.push(r.href);
  };

  return (
    <dialog
      ref={dialogo}
      onClose={onCerrar}
      onClick={(e) => e.target === dialogo.current && dialogo.current?.close()}
      className="aparecer m-auto mt-[12vh] w-[min(560px,calc(100%-32px))] rounded-xl border border-line bg-surface p-0 text-ink shadow-[0_24px_48px_-16px_rgb(21_24_26/0.35)] backdrop:bg-ink/30"
    >
      <div className="flex h-12 items-center gap-2 border-b border-line px-4">
        <Search className="size-4 text-ink-3" />
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIndice(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIndice((i) => Math.min(i + 1, resultados.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setIndice((i) => Math.max(i - 1, 0));
            }
            if (e.key === "Enter") ir(resultados[indice]);
          }}
          placeholder="Depa, huésped, propietario o zona"
          className="h-full flex-1 bg-transparent text-sm placeholder:text-ink-3 focus:outline-none"
          aria-label="Buscar"
        />
        <kbd className="rounded border border-line px-1 text-xs text-ink-3">Esc</kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
        {resultados.length === 0 && <li className="px-2 py-8 text-center text-sm text-ink-2">Sin resultados para “{q}”.</li>}
        {resultados.map((r, i) => (
          <li key={r.href + r.titulo} role="option" aria-selected={i === indice}>
            <button
              onMouseEnter={() => setIndice(i)}
              onClick={() => ir(r)}
              className={`flex h-12 w-full items-center gap-4 rounded-lg px-2 text-left text-sm ${i === indice ? "bg-sunken" : ""}`}
            >
              <span className="w-24 shrink-0 text-xs text-ink-3">{r.tipo}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{r.titulo}</span>
              <span className="hidden truncate text-xs text-ink-3 sm:block">{r.detalle}</span>
              {i === indice && <CornerDownLeft className="size-4 shrink-0 text-ink-3" />}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
