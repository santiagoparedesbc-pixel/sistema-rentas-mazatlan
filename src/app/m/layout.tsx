import type { Metadata } from "next";

export const metadata: Metadata = { title: "Limpieza · Rentas Mazatlán" };

export default function LayoutMovil({ children }: LayoutProps<"/m">) {
  return <div className="mx-auto min-h-dvh max-w-md bg-ground sm:border-x sm:border-line">{children}</div>;
}
