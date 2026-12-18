import { format, parseISO, differenceInCalendarDays } from "date-fns";
import { es } from "date-fns/locale";

const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export const dinero = (n: number) => mxn.format(n);

export const isoDia = (d: Date) => format(d, "yyyy-MM-dd");

export const hoyISO = () => isoDia(new Date());

export const fechaCorta = (iso: string) => format(parseISO(iso), "d MMM", { locale: es });

export const fechaLarga = (iso: string) =>
  format(parseISO(iso), "EEEE d 'de' MMMM", { locale: es });

export const horaCorta = (iso: string) => format(parseISO(iso), "HH:mm", { locale: es });

export const noches = (entrada: string, salida: string) =>
  differenceInCalendarDays(parseISO(salida), parseISO(entrada));

export const canalNombre: Record<string, string> = {
  airbnb: "Airbnb",
  booking: "Booking",
  directo: "Directo",
  vrbo: "Vrbo",
};

export const rolNombre: Record<string, string> = {
  socio: "Socio",
  gestion: "Gestión",
  limpieza: "Limpieza",
  mantenimiento: "Mantenimiento",
};

export const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
