import { tarjetaOg } from "@/lib/og";

export const alt = "Rentas Mazatlán: sistema para administrar departamentos de renta turística";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagen() {
  return tarjetaOg("Cada depa, cada salida, cada peso.", "Departamentos, limpieza, inspecciones y propietarios en un solo sistema.");
}
