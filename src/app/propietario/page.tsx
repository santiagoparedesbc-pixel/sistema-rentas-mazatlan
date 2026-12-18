"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { describirModelo } from "@/lib/calculos";
import { Esqueleto, Sello } from "@/components/ui";
import { SelectorVista } from "@/components/selector-vista";

export default function ElegirPropietario() {
  const listo = useListo();
  const datos = useDatos();
  return (
    <div className="aparecer mx-auto max-w-lg px-4 py-8">
      <div className="flex items-center justify-between"><Sello /><SelectorVista actual="propietario" /></div>
      <h1 className="mt-12 text-[28px] leading-8 font-semibold tracking-[-0.02em]">Portal de propietarios</h1>
      <p className="mt-2 text-ink-2">En la demo, elige con qué propietario quieres entrar.</p>
      {!listo ? (
        <Esqueleto className="mt-8 h-96" />
      ) : (
        <ul className="escalon mt-8 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {datos.propietarios.map((p) => {
            const n = datos.departamentos.filter((d) => d.propietarioId === p.id).length;
            return (
              <li key={p.id}>
                <Link href={`/propietario/${p.id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-ground">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.nombre}</p>
                    <p className="truncate text-sm text-ink-2">
                      {n} depa{n > 1 ? "s" : ""} · {describirModelo(p)}
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-ink-3" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
