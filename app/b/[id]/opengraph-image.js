import { ImageResponse } from "next/og";

// The picture WhatsApp / iMessage / Insta show under the link.
export const alt = "Someone sent you a box";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const tape = { position: "absolute", left: "41%", width: "18%", top: 0, bottom: 0, background: "#ecdcab" };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#f7efe3", padding: "0 80px", gap: 70 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 440, height: 440, borderRadius: 999, background: "#5a341b", flexShrink: 0 }}>
          <div style={{ display: "flex", position: "relative", width: 280, height: 250 }}>
            <div style={{ display: "flex", position: "absolute", left: -14, right: -14, top: 20, height: 56, background: "#d8ab6c", borderRadius: 8 }}><div style={tape} /></div>
            <div style={{ display: "flex", position: "absolute", left: 0, right: 0, top: 72, bottom: 0, background: "#b98545", borderRadius: 8 }}><div style={tape} /></div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", color: "#2b1a0f", width: 560 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#7d6550", letterSpacing: 1 }}>THE DOLLAR FART CLUB</div>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.02, marginTop: 16, display: "flex", flexWrap: "wrap" }}>You've been sent a box.</div>
          <div style={{ fontSize: 36, marginTop: 24, color: "#7d6550" }}>Open it with your sound on.</div>
        </div>
      </div>
    ),
    size
  );
}
