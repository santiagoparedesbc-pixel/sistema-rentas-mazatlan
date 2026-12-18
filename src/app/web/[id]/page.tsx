import { Ficha } from "./ficha";

export default async function Pagina({ params, searchParams }: PageProps<"/web/[id]">) {
  const { id } = await params;
  const q = await searchParams;
  const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return <Ficha id={id} entradaInicial={uno(q.entrada)} salidaInicial={uno(q.salida)} personasInicial={Number(uno(q.personas)) || 2} />;
}
