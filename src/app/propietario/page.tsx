"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { describirModelo } from "@/lib/calculos";
import { Esqueleto } from "@/components/ui";

export default function ElegirPropietario() {
  const listo = useListo();
  const datos = useDatos();
  return (
    <div className="mx-auto max-w-lg px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">Portal de propietarios</h1>
      <p className="mt-1 text-ink-2">En la demo, elige con qué propietario quieres entrar.</p>
      {!listo ? (
        <Esqueleto className="mt-6 h-96" />
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {datos.propietarios.map((p) => {
            const n = datos.departamentos.filter((d) => d.propietarioId === p.id).length;
            return (
              <li key={p.id}>
                <Link href={`/propietario/${p.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-ground">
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
