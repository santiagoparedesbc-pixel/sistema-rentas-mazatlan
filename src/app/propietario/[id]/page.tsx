import { Portal } from "./portal";

export default async function Pagina({ params }: PageProps<"/propietario/[id]">) {
  const { id } = await params;
  return <Portal id={id} />;
}
