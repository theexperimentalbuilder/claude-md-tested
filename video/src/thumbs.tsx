import React from "react";
import { AbsoluteFill } from "remotion";
import { C, INTER, MONO } from "./theme";
import data from "./data.json";

const Frame: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow = C.green }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 75% 55%, ${glow}22, transparent 55%), #0B0D12`, fontFamily: INTER, color: C.text }}>
    {children}
  </AbsoluteFill>
);
const Kicker: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: "absolute", left: 56, top: 40, fontSize: 40, fontWeight: 900, color: C.on, letterSpacing: 1 }}>{t}</div>
);
/** A "file" made of grey bars: n lines, coloured frame. */
const FileStack: React.FC<{ lines: number; color: string; w: number; lh: number; label: string; strike?: boolean }> = ({ lines, color, w, lh, label, strike }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
    <div style={{ width: w, padding: 16, borderRadius: 18, border: `5px solid ${color}`, background: "#141821", position: "relative", boxShadow: `0 0 50px ${color}55` }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{ height: lh * 0.55, marginBottom: lh * 0.45, borderRadius: 4, width: `${45 + ((i * 37) % 50)}%`, background: i % 6 === 0 ? `${color}CC` : "#3A4150" }} />
      ))}
      {strike ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 200, color: C.red, fontWeight: 900 }}>✕</div> : null}
    </div>
    <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 800, color }}>{label}</div>
  </div>
);

/* Concept 1 — "Cut it": too-long file (problem) → scissors (fix) → 9 lines + result */
export const Thumb1: React.FC = () => (
  <Frame>
    <Kicker t="CLAUDE.md · TESTED" />
    <div style={{ position: "absolute", left: 56, top: 110, display: "flex", alignItems: "center", gap: 30 }}>
      <FileStack lines={24} color={C.red} w={250} lh={18} label="48 lines" />
      <div style={{ fontSize: 120 }}>✂️</div>
      <FileStack lines={5} color={C.green} w={210} lh={18} label="9 lines" />
    </div>
    <div style={{ position: "absolute", right: 50, top: 150, width: 520, textAlign: "right" }}>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 0.95, letterSpacing: -2 }}>SHORTER<br /><span style={{ color: C.green }}>WON</span></div>
      <div style={{ marginTop: 34, display: "inline-block", background: C.green, color: "#08130B", fontSize: 44, fontWeight: 900, padding: "10px 24px", borderRadius: 14 }}>100% rules ✓</div>
      <div style={{ marginTop: 16, fontSize: 38, fontWeight: 800, color: C.muted }}>cheaper · tested every time</div>
    </div>
  </Frame>
);

/* Concept 2 — "The /init trap": terminal error (problem) → right command (fix) → tests ran 4 → 12 */
export const Thumb2: React.FC = () => {
  const V = data.verified as Record<string, number>;
  return (
    <Frame glow={C.red}>
      <Kicker t="THE /init TRAP" />
      <div style={{ position: "absolute", left: 56, top: 115, width: 660, borderRadius: 18, background: "#0E1117", border: `5px solid ${C.red}`, padding: "28px 34px", boxShadow: `0 0 60px ${C.red}44` }}>
        <div style={{ fontFamily: MONO, fontSize: 44, color: C.muted, fontVariantLigatures: "none" }}>$ uv run pytest</div>
        <div style={{ fontFamily: MONO, fontSize: 40, color: C.red, fontWeight: 800, marginTop: 10 }}>uv: command not found</div>
        <div style={{ fontFamily: MONO, fontSize: 110, color: C.red, fontWeight: 900, marginTop: 6, lineHeight: 1 }}>× 24</div>
      </div>
      <div style={{ position: "absolute", left: 56, bottom: 46, fontSize: 92, fontWeight: 900, letterSpacing: -1, lineHeight: 1 }}>
        Claude stopped <span style={{ color: C.red }}>testing</span>
      </div>
      <div style={{ position: "absolute", right: 50, top: 130, textAlign: "center" }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>tests run</div>
        <div style={{ fontFamily: MONO, fontSize: 170, fontWeight: 900, lineHeight: 1.05 }}><span style={{ color: C.red }}>{V.B}</span><span style={{ color: C.muted, fontSize: 110 }}>→</span><span style={{ color: C.green }}>{V.C}</span></div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.green }}>with a 9-line file</div>
      </div>
    </Frame>
  );
};

/* Concept 3 — "Delete /init?": big question, before/after scorecard */
export const Thumb3: React.FC = () => {
  const O = data.overall as any;
  const rows = [
    ["Rules", `${Math.round((O.B.rules_followed / 3) * 100)}%`, "100%"],
    ["Cost", `${(O.B.cost_usd * 100).toFixed(1)}¢`, `${(O.C.cost_usd * 100).toFixed(1)}¢`],
    ["Tested", `${(data.verified as any).B}/12`, `${(data.verified as any).C}/12`],
  ];
  return (
    <Frame>
      <div style={{ position: "absolute", left: 56, top: 70, fontSize: 128, fontWeight: 900, letterSpacing: -3, lineHeight: 0.95 }}>
        DELETE<br />YOUR<br /><span style={{ color: C.on }}>/init</span>?
      </div>
      <div style={{ position: "absolute", left: 56, bottom: 60, fontSize: 40, fontWeight: 800, color: C.muted }}>36 runs · 3 files</div>
      <div style={{ position: "absolute", right: 40, top: 90, width: 640, background: "#121620", borderRadius: 22, border: `2px solid ${C.border}`, padding: "26px 30px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr 1fr", rowGap: 30, columnGap: 14, alignItems: "center" }}>
          <div />
          <div style={{ fontSize: 36, fontWeight: 900, color: C.red, textAlign: "center" }}>/init<br />48 lines</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: C.green, textAlign: "center" }}>mine<br />9 lines</div>
          {rows.map(([t, b, c]) => (
            <React.Fragment key={t}>
              <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{t}</div>
              <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 900, color: C.red, textAlign: "center" }}>{b}</div>
              <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 900, color: C.green, textAlign: "center" }}>{c}</div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </Frame>
  );
};
