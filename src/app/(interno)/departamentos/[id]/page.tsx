import { DetalleDepartamento } from "./detalle";

export default async function Pagina({ params }: PageProps<"/departamentos/[id]">) {
  const { id } = await params;
  return <DetalleDepartamento id={id} />;
}
