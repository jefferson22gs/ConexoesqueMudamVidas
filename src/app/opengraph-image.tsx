import { ImageResponse } from "next/og";

export const alt = "Conexões que Mudam Vidas — Com Simone Rodrigues";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          backgroundColor: "#F6EBDD",
          color: "#1A1816",
          border: "12px solid #FFFBF5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "9999px",
              border: "3px solid #D6A441",
            }}
          />
          <div
            style={{
              width: "44px",
              height: "44px",
              marginLeft: "-22px",
              borderRadius: "9999px",
              border: "3px solid #1A1816",
            }}
          />
          <span
            style={{
              fontSize: "22px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#805713",
              fontWeight: 600,
              marginLeft: "8px",
            }}
          >
            Com Simone Rodrigues
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "74px",
              lineHeight: 1.06,
              fontWeight: 600,
              color: "#1A1816",
            }}
          >
            Conexões que Mudam Vidas
          </div>
          <div
            style={{
              width: "96px",
              height: "4px",
              backgroundColor: "#D6A441",
            }}
          />
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.4,
              color: "#685B4E",
              maxWidth: "880px",
            }}
          >
            Livros, mentorias ligadas a cada obra, palestras, encontros, parcerias,
            consultas e coautoria.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #D9C2A4",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#685B4E",
          }}
        >
          <span>Histórias compartilhadas. Novas possibilidades.</span>
          <span style={{ color: "#1A1816", fontWeight: 600 }}>pt-BR</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
