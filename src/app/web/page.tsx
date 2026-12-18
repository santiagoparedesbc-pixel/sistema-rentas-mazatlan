"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays } from "date-fns";
import { BedDouble, Users } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { disponible, precioEstancia } from "@/lib/calculos";
import { dinero, isoDia, noches } from "@/lib/formato";
import { Postal } from "@/components/postal";
import { Esqueleto } from "@/components/ui";

const caracter: Record<string, string> = {
  "z-marina": "Muelles, yates y atardeceres en calma.",
  "z-cerritos": "Playa abierta, olas y surf al norte.",
  "z-malecon": "El paseo frente al mar más largo de México.",
  "z-dorada": "Hoteles, restaurantes y vida de playa.",
  "z-centro": "Casonas, plazuelas y el Teatro Ángela Peralta.",
};

export default function Web() {
  const listo = useListo();
  const datos = useDatos();
  const [zona, setZona] = useState<string | null>(null);
  const [entrada, setEntrada] = useState(() => isoDia(addDays(new Date(), 9)));
  const [salida, setSalida] = useState(() => isoDia(addDays(new Date(), 12)));
  const [personas, setPersonas] = useState(2);

  const fechasValidas = entrada < salida;
  const n = fechasValidas ? noches(entrada, salida) : 0;
  const lista = listo
    ? datos.departamentos.filter(
        (d) => (!zona || d.zonaId === zona) && d.capacidad >= personas && (!fechasValidas || disponible(datos.reservas, d.id, entrada, salida)),
      )
    : [];
  const zonaActiva = datos.zonas.find((z) => z.id === zona);

  return (
    <main>
      <section className="relative overflow-hidden bg-rail pt-28 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[0.95] font-extrabold tracking-[-0.035em] text-balance sm:text-7xl">
            Mazatlán se vive por zonas.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-rail-ink">
            Elige dónde quieres despertar y te mostramos solo los departamentos libres en tus fechas.
          </p>

          <form
            className="mt-9 grid gap-px overflow-hidden rounded-2xl bg-white/15 text-ink sm:grid-cols-[1fr_1fr_0.7fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("departamentos")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <label className="bg-white px-4 py-3 text-xs text-ink-3">
              Llegada
              <input type="date" value={entrada} onChange={(e) => setEntrada(e.target.value)} className="block w-full bg-transparent text-base text-ink focus:outline-none" />
            </label>
            <label className="bg-white px-4 py-3 text-xs text-ink-3">
              Salida
              <input type="date" value={salida} min={entrada} onChange={(e) => setSalida(e.target.value)} className="block w-full bg-transparent text-base text-ink focus:outline-none" />
            </label>
            <label className="bg-white px-4 py-3 text-xs text-ink-3">
              Huéspedes
              <select value={personas} onChange={(e) => setPersonas(Number(e.target.value))} className="block w-full bg-transparent text-base text-ink focus:outline-none">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => <option key={p} value={p}>{p} {p === 1 ? "persona" : "personas"}</option>)}
              </select>
            </label>
            <button className="presionable bg-[#f5a524] px-7 py-4 font-[family-name:var(--font-display)] text-lg font-bold text-rail hover:bg-[#f7b445]">Buscar</button>
          </form>
        </div>

        <div className="mt-14 grid grid-cols-2 sm:grid-cols-5" role="group" aria-label="Elegir zona">
          {datos.zonas.map((z) => {
            const activa = zona === z.id;
            return (
              <button
                key={z.id}
                onClick={() => {
                  setZona(activa ? null : z.id);
                  document.getElementById("departamentos")?.scrollIntoView({ behavior: "smooth" });
                }}
                aria-pressed={activa}
                className="group relative flex min-h-48 flex-col justify-end p-5 text-left transition-[padding] duration-300 hover:pb-8 last:col-span-2 sm:last:col-span-1"
                style={{ background: z.color, transitionTimingFunction: "var(--ease-out)" }}
              >
                <span className="font-[family-name:var(--font-display)] text-2xl leading-none font-extrabold tracking-[-0.02em]">{z.nombre}</span>
                <span className="mt-2 text-sm leading-snug text-white/85">{caracter[z.id]}</span>
                {activa && <span className="absolute top-4 right-4 rounded-full bg-white px-2.5 py-1 text-xs font-semibold" style={{ color: z.color }}>Elegida</span>}
              </button>
            );
          })}
        </div>
      </section>

      <section id="departamentos" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[-0.03em]">
            {zonaActiva ? `Libres en ${zonaActiva.nombre}` : "Libres en todo Mazatlán"}
          </h2>
          <p className="text-ink-2 cifras">
            {listo ? `${lista.length} departamento${lista.length === 1 ? "" : "s"}` : ""}
            {fechasValidas ? ` · ${n} noche${n > 1 ? "s" : ""}` : " · revisa tus fechas"}
            {zonaActiva && (
              <button onClick={() => setZona(null)} className="ml-3 text-sm font-medium text-accent underline underline-offset-2">Ver todas las zonas</button>
            )}
          </p>
        </div>

        {!listo ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Esqueleto key={i} className="aspect-[4/3]" />)}</div>
        ) : lista.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-ink-2">
            No hay departamentos libres con esos filtros. Prueba otras fechas, menos huéspedes u otra zona.
          </p>
        ) : (
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((d) => {
              const z = datos.zonas.find((x) => x.id === d.zonaId)!;
              return (
                <li key={d.id}>
                  <Link href={`/web/${d.id}?entrada=${entrada}&salida=${salida}&personas=${personas}`} className="group block">
                    <div className="overflow-hidden rounded-2xl">
                      <Postal semilla={d.id} color={z.color} centro={d.zonaId === "z-centro"} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold" style={{ color: z.color }}>{z.nombre}</p>
                        <p className="truncate font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.01em]">{d.nombre}</p>
                        <p className="mt-0.5 flex items-center gap-3 text-sm text-ink-2">
                          <span className="inline-flex items-center gap-1"><BedDouble className="size-4" />{d.recamaras} rec.</span>
                          <span className="inline-flex items-center gap-1"><Users className="size-4" />hasta {d.capacidad}</span>
                        </p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="block font-semibold cifras">{fechasValidas ? dinero(precioEstancia(d, entrada, salida)) : dinero(d.tarifas.baja)}</span>
                        <span className="text-xs text-ink-3">{fechasValidas ? `${n} noches` : "por noche"}</span>
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
