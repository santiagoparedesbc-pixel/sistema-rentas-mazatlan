"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft, Check } from "lucide-react";
import { useDatos, useListo } from "@/lib/store";
import { disponible, precioEstancia } from "@/lib/calculos";
import { dinero, fechaCorta, isoDia, noches } from "@/lib/formato";
import { Postal } from "@/components/postal";
import { Esqueleto } from "@/components/ui";

const campo = "mt-1 block h-11 w-full rounded-xl border border-line-strong bg-white px-3 text-base text-ink focus:border-accent focus:outline-none";

export function Ficha({ id, entradaInicial, salidaInicial, personasInicial }: { id: string; entradaInicial?: string; salidaInicial?: string; personasInicial: number }) {
  const listo = useListo();
  const datos = useDatos();
  const [entrada, setEntrada] = useState(entradaInicial ?? isoDia(addDays(new Date(), 9)));
  const [salida, setSalida] = useState(salidaInicial ?? isoDia(addDays(new Date(), 12)));
  const [personas, setPersonas] = useState(personasInicial);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [lista, setLista] = useState(false);

  if (!listo) return <div className="mx-auto max-w-6xl px-5 pt-28"><Esqueleto className="aspect-[16/7]" /></div>;
  const d = datos.departamentos.find((x) => x.id === id);
  if (!d) return <div className="px-5 pt-32 text-center"><p>No encontramos este departamento.</p><Link href="/web" className="text-accent">Ver todos</Link></div>;
  const z = datos.zonas.find((x) => x.id === d.zonaId)!;

  const validas = entrada < salida;
  const libre = validas && disponible(datos.reservas, d.id, entrada, salida);
  const total = validas ? precioEstancia(d, entrada, salida) : 0;
  const n = validas ? noches(entrada, salida) : 0;

  const hoy = new Date();
  const inicioCal = startOfWeek(hoy, { weekStartsOn: 1 });
  const dias = Array.from({ length: 56 }, (_, i) => isoDia(addDays(inicioCal, i)));
  const ocupado = (f: string) => datos.reservas.some((r) => r.departamentoId === d.id && r.estado !== "cancelada" && r.entrada <= f && f < r.salida);
  const hoyIso = isoDia(hoy);

  return (
    <main>
      <div className="bg-rail pt-20">
        <div className="mx-auto max-w-6xl px-5 pb-0">
          <Link href="/web#departamentos" className="inline-flex items-center gap-1.5 text-sm text-rail-ink hover:text-white"><ArrowLeft className="size-4" /> Todos los departamentos</Link>
          <div className="mt-4 overflow-hidden rounded-t-3xl">
            <Postal semilla={d.id} color={z.color} centro={d.zonaId === "z-centro"} className="aspect-[16/7] w-full" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-sm font-semibold" style={{ color: z.color }}>{z.nombre}, Mazatlán</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{d.nombre}</h1>
          <p className="mt-3 text-lg text-ink-2 cifras">{d.recamaras} recámara{d.recamaras > 1 ? "s" : ""} · {d.banos} baño{d.banos > 1 ? "s" : ""} · hasta {d.capacidad} personas · {d.metros} m²</p>

          <h2 className="mt-10 font-[family-name:var(--font-display)] text-xl font-bold">Lo que tiene</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {d.amenidades.map((a) => (
              <li key={a} className="flex items-center gap-2 text-ink-2"><Check className="size-4" style={{ color: z.color }} />{a}</li>
            ))}
          </ul>

          <h2 className="mt-10 font-[family-name:var(--font-display)] text-xl font-bold">Precio por noche</h2>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            {([["Temporada baja", d.tarifas.baja], ["Temporada alta", d.tarifas.alta], ["Fiestas y fin de año", d.tarifas.festiva]] as const).map(([t, v]) => (
              <div key={t} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
                <dt className="text-xs text-ink-3">{t}</dt>
                <dd className="mt-0.5 text-lg font-semibold cifras">{dinero(v)}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 font-[family-name:var(--font-display)] text-xl font-bold">Disponibilidad</h2>
          <p className="mt-1 text-sm text-ink-2">Próximas 8 semanas. Las noches tachadas ya están reservadas.</p>
          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-sm">
            {["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <span key={i} className="text-xs text-ink-3">{x}</span>)}
            {dias.map((f) => {
              const pasado = f < hoyIso;
              const oc = ocupado(f);
              const elegido = validas && f >= entrada && f < salida;
              return (
                <span
                  key={f}
                  className={`rounded-lg py-2 cifras ${pasado ? "text-ink-3/40" : oc ? "text-ink-3 line-through" : elegido ? "font-semibold text-white" : "bg-white ring-1 ring-line"}`}
                  style={elegido && !pasado ? { background: oc ? "var(--danado)" : z.color } : undefined}
                  title={format(parseISO(f), "d 'de' MMMM", { locale: es })}
                >
                  {format(parseISO(f), "d")}
                </span>
              );
            })}
          </div>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          {lista ? (
            <div className="aparecer rounded-3xl bg-white p-6 ring-1 ring-line">
              <span className="grid size-12 place-items-center rounded-full text-white" style={{ background: z.color }}><Check className="size-6" /></span>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">¡Listo, {nombre.split(" ")[0]}!</h2>
              <p className="mt-2 text-ink-2">Apartamos {d.nombre} del {fechaCorta(entrada)} al {fechaCorta(salida)}. Te escribimos por WhatsApp al {telefono} con los datos para la transferencia.</p>
              <p className="mt-4 text-sm text-ink-3">En la oficina ya aparece en el calendario como reserva directa.</p>
            </div>
          ) : (
            <form
              className="rounded-3xl bg-white p-6 ring-1 ring-line"
              onSubmit={(e) => {
                e.preventDefault();
                if (!libre) return;
                datos.solicitarReserva({ departamentoId: d.id, entrada, salida, huespedes: personas, nombre, telefono, correo, total });
                setLista(true);
              }}
            >
              <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[-0.02em] cifras">{validas ? dinero(total) : "—"}</p>
              <p className="text-sm text-ink-3">{validas ? `${n} noche${n > 1 ? "s" : ""} · precio según temporada` : "Elige tus fechas"}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="text-xs text-ink-3">Llegada<input type="date" value={entrada} onChange={(e) => setEntrada(e.target.value)} className={campo} /></label>
                <label className="text-xs text-ink-3">Salida<input type="date" value={salida} min={entrada} onChange={(e) => setSalida(e.target.value)} className={campo} /></label>
              </div>
              <label className="mt-3 block text-xs text-ink-3">Huéspedes
                <select value={personas} onChange={(e) => setPersonas(Number(e.target.value))} className={campo}>
                  {Array.from({ length: d.capacidad }, (_, i) => i + 1).map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
              {validas && !libre && <p className="mt-3 rounded-xl bg-danado-soft px-3 py-2 text-sm text-danado">Esas fechas ya están ocupadas. Mira el calendario y elige otras noches.</p>}
              <div className="mt-5 space-y-3 border-t border-line pt-5">
                <label className="block text-xs text-ink-3">Nombre completo<input required value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} autoComplete="name" /></label>
                <label className="block text-xs text-ink-3">WhatsApp<input required value={telefono} onChange={(e) => setTelefono(e.target.value)} className={campo} inputMode="tel" autoComplete="tel" /></label>
                <label className="block text-xs text-ink-3">Correo<input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className={campo} autoComplete="email" /></label>
              </div>
              <button disabled={!libre} className="presionable mt-5 h-12 w-full rounded-2xl bg-[#f5a524] font-[family-name:var(--font-display)] text-lg font-bold text-rail hover:bg-[#f7b445] disabled:bg-sunken disabled:text-ink-3">
                Apartar estas fechas
              </button>
              <p className="mt-3 text-center text-xs text-ink-3">Pagas por transferencia. Depósito en garantía de {dinero(1500)}.</p>
            </form>
          )}
        </aside>
      </div>
    </main>
  );
}
