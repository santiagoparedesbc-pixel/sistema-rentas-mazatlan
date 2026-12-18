import { tarjetaOg } from "@/lib/og";

export const alt = "Rentas Mazatlán: departamentos de playa por zona con disponibilidad real";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagen() {
  return tarjetaOg("Mazatlán se vive por zonas.", "Marina, Cerritos, Malecón, Zona Dorada y Centro Histórico.");
}
