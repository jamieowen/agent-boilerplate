import type { PosterProps } from "@repo/schemas";

const styles: Record<PosterProps["style"], React.CSSProperties> = {
  bold: { background: "#111", color: "#fff", fontWeight: 800 },
  minimal: { background: "#fafafa", color: "#222", border: "1px solid #ddd" },
  playful: { background: "linear-gradient(135deg,#ffd6e8,#c9e7ff)", color: "#3a2a5d" },
};

export function Poster(props: PosterProps) {
  return (
    <div style={{ fontFamily: "system-ui, -apple-system, \"Segoe UI\", sans-serif", ...styles[props.style], padding: 32, borderRadius: 12, width: 360, aspectRatio: "3 / 4", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <h2 style={{ fontSize: 36, lineHeight: 1.05, margin: 0 }}>{props.title}</h2>
        <p style={{ fontSize: 18, opacity: 0.8 }}>{props.subtitle}</p>
      </div>
      <div style={{ fontSize: 16 }}>
        <div>{props.date}</div>
        <div>{props.location}</div>
      </div>
    </div>
  );
}
