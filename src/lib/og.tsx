import { ImageResponse } from "next/og";

const size = { width: 1200, height: 630 };

const zonasOg = [
  ["Marina", "#2A6F97"],
  ["Cerritos", "#B7791F"],
  ["Malecón", "#D1493F"],
  ["Zona Dorada", "#2F855A"],
  ["Centro Histórico", "#B83280"],
] as const;

export function tarjetaOg(titulo: string, detalle: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f6f5f1", color: "#15181a", padding: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#0e6b66", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff" }} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 600 }}>Rentas Mazatlán</div>
        </div>
        <div style={{ marginTop: "auto", fontSize: 80, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{titulo}</div>
        <div style={{ marginTop: 24, fontSize: 32, color: "#4e5457" }}>{detalle}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 48 }}>
          {zonasOg.map(([z, c]) => (
            <div key={z} style={{ flex: 1, height: 16, borderRadius: 8, background: c }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}

