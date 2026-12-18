"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays } from "date-fns";
import { BedDouble, Search, Users } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { disponible, precioEstancia } from "@/lib/calculos";
import { dinero, isoDia, noches } from "@/lib/formato";
import { Postal } from "@/components/postal";
import { Esqueleto, seguirMouse, useMagnetico } from "@/components/ui";

const caracter: Record<string, string> = {
  "z-marina": "Muelles, yates y atardeceres en calma.",
  "z-cerritos": "Playa abierta, olas y surf al norte.",
  "z-malecon": "El paseo frente al mar más largo de México.",
  "z-dorada": "Hoteles, restaurantes y vida de playa.",
  "z-centro": "Casonas, plazuelas y el Teatro Ángela Peralta.",
};

const campo = "block w-full bg-transparent pt-1 text-base text-ink focus:outline-none";

export default function Web() {
  const listo = useListo();
  const datos = useDatos();
  const [zona, setZona] = useState<string | null>(null);
  const [entrada, setEntrada] = useState(() => isoDia(addDays(new Date(), 9)));
  const [salida, setSalida] = useState(() => isoDia(addDays(new Date(), 12)));
  const [personas, setPersonas] = useState(2);
  const buscar = useMagnetico<HTMLButtonElement>();

  const fechasValidas = entrada < salida;
  const n = fechasValidas ? noches(entrada, salida) : 0;
  const lista = listo
    ? datos.departamentos.filter((d) => (!zona || d.zonaId === zona) && d.capacidad >= personas && (!fechasValidas || disponible(datos.reservas, d.id, entrada, salida)))
    : [];
  const zonaActiva = datos.zonas.find((z) => z.id === zona);
  const irALista = () => document.getElementById("departamentos")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 pt-12 lg:px-8 lg:pt-16">
        <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-[48px] leading-[48px] font-extrabold tracking-[-0.035em] text-balance sm:text-[72px] sm:leading-[72px]">
          Mazatlán se vive por zonas.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-ink-2">Elige dónde quieres despertar y te mostramos solo los departamentos libres en tus fechas.</p>

        <form
          className="mt-8 grid overflow-hidden rounded-xl border border-line-strong bg-surface shadow-[0_8px_24px_-16px_rgb(21_24_26/0.3)] sm:grid-cols-[1fr_1fr_0.8fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            irALista();
          }}
        >
          <label className="border-b border-line px-4 py-2 text-xs text-ink-3 sm:border-r sm:border-b-0">
            Llegada
            <input type="date" value={entrada} onChange={(e) => setEntrada(e.target.value)} className={campo} />
          </label>
          <label className="border-b border-line px-4 py-2 text-xs text-ink-3 sm:border-r sm:border-b-0">
            Salida
            <input type="date" value={salida} min={entrada} onChange={(e) => setSalida(e.target.value)} className={campo} />
          </label>
          <label className="px-4 py-2 text-xs text-ink-3">
            Huéspedes
            <select value={personas} onChange={(e) => setPersonas(Number(e.target.value))} className={campo}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                <option key={p} value={p}>{p} {p === 1 ? "persona" : "personas"}</option>
              ))}
            </select>
          </label>
          <div className="p-2">
            <button ref={buscar} className="presionable flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-8 font-medium text-white hover:bg-ink-hover">
              <Search className="size-4" /> Buscar
            </button>
          </div>
        </form>

        <div className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-5" role="group" aria-label="Elegir zona">
          {datos.zonas.map((z, i) => {
            const activa = zona === z.id;
            return (
              <button
                key={z.id}
                onPointerMove={seguirMouse}
                onClick={() => {
                  setZona(activa ? null : z.id);
                  irALista();
                }}
                aria-pressed={activa}
                className={`foco-mouse presionable group overflow-hidden rounded-xl bg-surface text-left ring-1 transition-shadow duration-200 last:col-span-2 sm:last:col-span-1 ${activa ? "ring-2 ring-ink" : "ring-line hover:ring-line-strong"}`}
              >
                <Postal semilla={`zona-${i}`} color={z.color} centro={z.id === "z-centro"} className="enfocar aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.04]" />
                <span className="block p-4">
                  <span className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg leading-6 font-bold tracking-[-0.01em]">
                    <span className="size-2 rounded-full" style={{ background: z.color }} />
                    {z.nombre}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-ink-2">{caracter[z.id]}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="departamentos" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-[32px] leading-10 font-extrabold tracking-[-0.03em]">
            {zonaActiva ? `Libres en ${zonaActiva.nombre}` : "Libres en todo Mazatlán"}
          </h2>
          <p className="flex items-center gap-4 text-ink-2 cifras">
            <span>
              {listo ? `${lista.length} departamento${lista.length === 1 ? "" : "s"}` : ""}
              {fechasValidas ? ` · ${n} noche${n > 1 ? "s" : ""}` : " · revisa tus fechas"}
            </span>
            {zonaActiva && (
              <button onClick={() => setZona(null)} className="text-sm font-medium text-ink underline underline-offset-4">Ver todas las zonas</button>
            )}
          </p>
        </div>

        {!listo ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i}>
                <Esqueleto className="aspect-[4/3]" />
                <Esqueleto className="mt-4 h-4 w-1/3" />
                <Esqueleto className="mt-2 h-6 w-2/3" />
              </div>
            ))}
          </div>
        ) : lista.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-line-strong px-6 py-12 text-center text-ink-2">No hay departamentos libres con esos filtros. Prueba otras fechas, menos huéspedes u otra zona.</p>
        ) : (
          <ul className="escalon mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((d) => {
              const z = datos.zonas.find((x) => x.id === d.zonaId)!;
              return (
                <li key={d.id}>
                  <Link href={`/web/${d.id}?entrada=${entrada}&salida=${salida}&personas=${personas}`} className="group block">
                    <div className="overflow-hidden rounded-xl bg-sunken">
                      <Postal semilla={d.id} color={z.color} centro={d.zonaId === "z-centro"} className="enfocar aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-xs font-medium text-ink-2">
                          <span className="size-2 rounded-full" style={{ background: z.color }} />
                          {z.nombre}
                        </p>
                        <p className="mt-1 truncate font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.01em] group-hover:underline">{d.nombre}</p>
                        <p className="mt-1 flex items-center gap-4 text-sm text-ink-2">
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
