import type { Metadata } from "next";
import { generarSemilla } from "@/lib/semilla";
import { dinero } from "@/lib/formato";
import { Ficha } from "./ficha";

export async function generateMetadata({ params }: PageProps<"/web/[id]">): Promise<Metadata> {
  const { id } = await params;
  const datos = generarSemilla();
  const d = datos.departamentos.find((x) => x.id === id);
  if (!d) return { title: "Departamento no encontrado" };
  const zona = datos.zonas.find((z) => z.id === d.zonaId)?.nombre;
  return {
    title: `${d.nombre} en ${zona}`,
    description: `${d.recamaras} recámaras, hasta ${d.capacidad} personas, en ${zona}, Mazatlán. Desde ${dinero(d.tarifas.baja)} por noche. Revisa la disponibilidad y aparta directo.`,
    alternates: { canonical: `/web/${d.id}` },
  };
}

export default async function Pagina({ params, searchParams }: PageProps<"/web/[id]">) {
  const { id } = await params;
  const q = await searchParams;
  const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return <Ficha id={id} entradaInicial={uno(q.entrada)} salidaInicial={uno(q.salida)} personasInicial={Number(uno(q.personas)) || 2} />;
}
