import { DetalleInspeccion } from "./detalle";

export default async function Pagina({ params }: PageProps<"/inspecciones/[id]">) {
  const { id } = await params;
  return <DetalleInspeccion id={id} />;
}
