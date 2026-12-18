import { Shell } from "@/components/shell";

export default function LayoutInterno({ children }: LayoutProps<"/">) {
  return <Shell>{children}</Shell>;
}
