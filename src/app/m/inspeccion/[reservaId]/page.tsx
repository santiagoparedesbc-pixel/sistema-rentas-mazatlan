import { RevisionSalida } from "./revision";

export default async function Pagina({ params }: PageProps<"/m/inspeccion/[reservaId]">) {
  const { reservaId } = await params;
  return <RevisionSalida reservaId={reservaId} />;
}
