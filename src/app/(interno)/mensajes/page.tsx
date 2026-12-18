"use client";

import { useState } from "react";
import { addDays } from "date-fns";
import { CalendarCheck, Clock, Heart, Home, MessageCircle, Star, Wallet } from "lucide-react";
import { useDatos, useListo, useMensajes } from "@/lib/store";
import { indices } from "@/lib/consultas";
import { fechaCorta, hoyISO, isoDia } from "@/lib/formato";
import type { Reserva } from "@/lib/tipos";
import { CargandoPagina, Encabezado, Etiqueta, Panel, Vacio } from "@/components/ui";

type Automatizacion = {
  id: string;
  nombre: string;
  cuando: string;
  icono: typeof Clock;
  plantilla: string;
  /** Reservas que recibirían el mensaje y a qué hora; vacío si aún no aplica en la demo. */
  cola?: (reservas: Reserva[], hoy: string) => { reserva: Reserva; envio: string }[];
  nota?: string;
};

const automatizaciones: Automatizacion[] = [
  {
    id: "confirmacion",
    nombre: "Confirmar la reserva",
    cuando: "En cuanto se aparta",
    icono: CalendarCheck,
    plantilla: "¡Hola {huesped}! Tu reserva en {depa} del {entrada} al {salida} está confirmada. Te mandamos la ubicación y los datos de acceso un día antes. Rentas Mazatlán",
    cola: (rs, hoy) => rs.filter((r) => r.entrada > hoy).sort((a, b) => (a.entrada < b.entrada ? -1 : 1)).slice(0, 4).map((r) => ({ reserva: r, envio: "Enviado al apartar" })),
  },
  {
    id: "dia_antes",
    nombre: "Recordatorio un día antes",
    cuando: "Un día antes de la llegada, 10:00",
    icono: Clock,
    plantilla: "Hola {huesped}, mañana te esperamos en {depa} ({zona}). Check-in desde las 15:00. Te escribimos con el código de acceso. ¿A qué hora llegas?",
    cola: (rs, hoy) => rs.filter((r) => r.entrada === isoDia(addDays(new Date(`${hoy}T12:00`), 1))).map((r) => ({ reserva: r, envio: "Hoy 10:00" })),
  },
  {
    id: "hora_antes",
    nombre: "Recordatorio una hora antes",
    cuando: "Una hora antes del check-in, 14:00",
    icono: Home,
    plantilla: "{huesped}, tu depa ya está listo. Dirección: {direccion}. Si necesitas algo, responde a este mensaje.",
    cola: (rs, hoy) => rs.filter((r) => r.entrada === hoy).map((r) => ({ reserva: r, envio: "Hoy 14:00" })),
  },
  {
    id: "gracias",
    nombre: "Agradecer la visita",
    cuando: "El día de salida, 13:00",
    icono: Heart,
    plantilla: "¡Gracias por quedarte en {depa}, {huesped}! Esperamos que Mazatlán te haya tratado bien. Aquí estamos para tu próxima visita.",
    cola: (rs, hoy) => rs.filter((r) => r.salida === hoy).map((r) => ({ reserva: r, envio: "Hoy 13:00" })),
  },
  {
    id: "resena",
    nombre: "Pedir una reseña",
    cuando: "Un día después de la salida",
    icono: Star,
    plantilla: "Hola {huesped}, ¿nos ayudas con una reseña de tu estancia en {depa}? Nos toma 1 minuto leerla y le ayuda mucho a otros viajeros.",
    cola: (rs, hoy) => rs.filter((r) => r.salida === isoDia(addDays(new Date(`${hoy}T12:00`), -1))).map((r) => ({ reserva: r, envio: "Hoy 11:00" })),
  },
  {
    id: "pago",
    nombre: "Recordar la transferencia",
    cuando: "Si la reserva directa no se paga en 24 horas",
    icono: Wallet,
    plantilla: "Hola {huesped}, seguimos apartando {depa} del {entrada} al {salida}. Para confirmarla solo falta tu transferencia. ¿Te reenviamos los datos?",
    nota: "Se activa cuando la oficina registre los pagos en el sistema (siguiente fase).",
  },
  {
    id: "bienvenida",
    nombre: "Bienvenida a un propietario nuevo",
    cuando: "Al dar de alta un propietario",
    icono: MessageCircle,
    plantilla: "¡Bienvenido a Rentas Mazatlán, {propietario}! Desde hoy puedes ver tus departamentos, reservas y tu estado de cuenta en tu portal.",
    nota: "Se envía cuando se registra un propietario.",
  },
];

const despues = ["Mensaje a quien llamó y no se le contestó", "Respuesta automática en redes sociales", "Responder reseñas de Google y avisar de las malas", "Saber de qué anuncio viene cada huésped", "Retomar huéspedes que no vuelven en 90 días"];

export default function Mensajes() {
  const listo = useListo();
  const datos = useDatos();
  const { activos, textos, alternar, editar } = useMensajes();
  const [elegida, setElegida] = useState(automatizaciones[1].id);
  if (!listo) return <CargandoPagina />;

  const ix = indices(datos);
  const hoy = hoyISO();
  const vigentes = datos.reservas.filter((r) => r.estado !== "cancelada");
  const a = automatizaciones.find((x) => x.id === elegida)!;
  const cola = a.cola?.(vigentes, hoy) ?? [];
  const texto = textos[a.id] ?? a.plantilla;

  const llenar = (plantilla: string, r?: Reserva) => {
    const d = r ? ix.depa.get(r.departamentoId) : datos.departamentos[0];
    const h = r ? ix.huesped.get(r.huespedId) : datos.huespedes[0];
    const vals: Record<string, string> = {
      huesped: h?.nombre.split(" ")[0] ?? "",
      depa: d?.nombre ?? "",
      zona: d ? (ix.zona.get(d.zonaId)?.nombre ?? "") : "",
      direccion: d?.direccion ?? "",
      entrada: r ? fechaCorta(r.entrada) : "12 ene",
      salida: r ? fechaCorta(r.salida) : "15 ene",
      propietario: datos.propietarios[0]?.nombre.split(" ")[0] ?? "",
    };
    return plantilla.replace(/\{(\w+)\}/g, (m, k) => vals[k] ?? m);
  };
  const totalHoy = automatizaciones.reduce((n, x) => n + (activos[x.id] ? (x.cola?.(vigentes, hoy).filter((c) => c.envio.startsWith("Hoy")).length ?? 0) : 0), 0);

  return (
    <div className="aparecer">
      <Encabezado titulo="Mensajes automáticos" detalle={`WhatsApp a huéspedes y propietarios sin que nadie los escriba. Hoy salen ${totalHoy} mensajes. En la demo no se envía nada.`} />

      <div className="grid items-start gap-8 lg:grid-cols-[384px_1fr]">
        <div>
          <Panel>
            <ul className="divide-y divide-line">
              {automatizaciones.map((x) => {
                const Icono = x.icono;
                const activa = x.id === elegida;
                return (
                  <li key={x.id} className={`flex items-center gap-2 pr-4 transition-colors duration-150 ${activa ? "bg-ground" : ""}`}>
                    <button onClick={() => setElegida(x.id)} aria-current={activa} className="flex min-w-0 flex-1 items-center gap-4 py-2 pl-4 text-left">
                      <span className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-200 ${activa ? "bg-ink text-white" : "bg-sunken text-ink-2"}`}>
                        <Icono className="size-4" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{x.nombre}</span>
                        <span className="block truncate text-xs text-ink-3">{x.cuando}</span>
                      </span>
                    </button>
                    <Interruptor activo={!!activos[x.id]} onCambiar={() => alternar(x.id)} etiqueta={`Activar “${x.nombre}”`} />
                  </li>
                );
              })}
            </ul>
          </Panel>
          <div className="mt-8">
            <p className="text-sm font-semibold">Siguiente fase</p>
            <p className="mt-2 text-sm text-ink-2">Necesitan conectar el teléfono, las redes o Google, así que van después:</p>
            <ul className="mt-2 space-y-1 text-sm text-ink-3">
              {despues.map((d) => (
                <li key={d}>· {d}</li>
              ))}
            </ul>
          </div>
        </div>

        <div key={a.id} className="adelante space-y-8">
          <Panel titulo={a.nombre} acciones={activos[a.id] ? <Etiqueta tono="ok">Activo</Etiqueta> : <Etiqueta>Pausado</Etiqueta>}>
            <div className="grid gap-8 p-4 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium">Texto del mensaje</span>
                <textarea
                  value={texto}
                  onChange={(e) => editar(a.id, e.target.value)}
                  rows={7}
                  className="mt-2 block w-full resize-none rounded-lg border border-line-strong bg-surface p-4 text-sm leading-6 focus:border-marca focus:outline-none"
                />
                <span className="mt-2 block text-xs text-ink-3">Variables: {"{huesped}"}, {"{depa}"}, {"{zona}"}, {"{direccion}"}, {"{entrada}"}, {"{salida}"}</span>
              </label>
              <div>
                <span className="text-sm font-medium">Así lo recibe</span>
                <div className="mt-2 rounded-xl bg-[#efe9df] p-4">
                  <p className="ml-auto max-w-[90%] rounded-lg rounded-tr-none bg-[#dcf4d0] p-2 text-sm leading-6 text-ink shadow-[0_1px_1px_rgb(0_0_0/0.08)]">
                    {llenar(texto, cola[0]?.reserva)}
                    <span className="mt-1 block text-right text-[11px] text-ink-3">10:00</span>
                  </p>
                </div>
              </div>
            </div>
          </Panel>

          <Panel titulo={`Próximos envíos · ${cola.length}`}>
            {a.nota ? (
              <Vacio titulo="Aún sin envíos en la demo" detalle={a.nota} />
            ) : cola.length === 0 ? (
              <Vacio titulo="Nadie en la fila" detalle="Cuando una reserva cumpla la condición, el mensaje aparece aquí antes de salir." />
            ) : (
              <ul className="escalon divide-y divide-line">
                {cola.map(({ reserva, envio }) => {
                  const h = ix.huesped.get(reserva.huespedId)!;
                  const d = ix.depa.get(reserva.departamentoId)!;
                  return (
                    <li key={reserva.id} className="flex items-center gap-4 px-4 py-2 text-sm">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{h.nombre}</span>
                        <span className="block truncate text-xs text-ink-3">{d.nombre} · {fechaCorta(reserva.entrada)} – {fechaCorta(reserva.salida)} · {h.telefono}</span>
                      </span>
                      <span className={`text-xs cifras ${activos[a.id] ? "text-ink-2" : "text-ink-3 line-through"}`}>{envio}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Interruptor({ activo, onCambiar, etiqueta }: { activo: boolean; onCambiar: () => void; etiqueta: string }) {
  return (
    <button
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={onCambiar}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${activo ? "bg-marca" : "bg-line-strong"}`}
    >
      <span
        className="absolute top-1 left-1 size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-300"
        style={{ transform: activo ? "translateX(16px)" : "none", transitionTimingFunction: "var(--ease-spring)" }}
      />
    </button>
  );
}
