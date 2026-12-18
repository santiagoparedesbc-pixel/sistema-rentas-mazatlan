import type { Metadata } from "next";

export const metadata: Metadata = { title: "Propietarios · Rentas Mazatlán" };

export default function LayoutPropietario({ children }: LayoutProps<"/propietario">) {
  return <div className="min-h-dvh bg-ground">{children}</div>;
}
