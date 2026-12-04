import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, INTER, MONO } from "./theme";

const Bg: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow = C.red }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 50%, ${glow}30, transparent 60%), #0A0B10`, fontFamily: INTER, color: C.text }}>{children}</AbsoluteFill>
);

/* A: bold & simple — giant file icon with red X + 4 words */
export const ThumbA: React.FC = () => (
  <Bg>
    <div style={{ position: "absolute", left: 70, top: 90, width: 400, height: 520, borderRadius: 28, background: "#F2F4F8", boxShadow: "0 30px 80px #000c", transform: "rotate(-6deg)" }}>
      <div style={{ position: "absolute", right: 0, top: 0, width: 110, height: 110, background: "#C9CED8", borderBottomLeftRadius: 28, borderTopRightRadius: 28 }} />
      <div style={{ position: "absolute", left: 36, top: 40, fontFamily: MONO, fontSize: 58, fontWeight: 900, color: "#111" }}>CLAUDE.md</div>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} style={{ position: "absolute", left: 40, top: 150 + i * 40, width: 290 - (i % 2) * 70, height: 18, borderRadius: 9, background: "#C9CED8" }} />)}
      <div style={{ position: "absolute", left: -40, right: -40, top: 120, bottom: -60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 400, fontWeight: 900, color: C.red, textShadow: "0 10px 40px #000a", lineHeight: 1 }}>✕</div>
    </div>
    <div style={{ position: "absolute", right: 60, top: 110, width: 690, textAlign: "right", fontSize: 128, fontWeight: 900, lineHeight: 0.92, letterSpacing: -4 }}>
      YOU'RE<br />DOING IT<br /><span style={{ color: C.red }}>WRONG</span>
    </div>
  </Bg>
);

/* B: real screenshot — Claude admitting it couldn't run the tests */
export const ThumbB: React.FC = () => (
  <Bg glow={C.red}>
    <div style={{ position: "absolute", left: 40, top: 40, fontSize: 104, fontWeight: 900, letterSpacing: -3, lineHeight: 0.95 }}>
      CLAUDE <span style={{ color: C.red }}>SKIPPED</span><br />THE TESTS
    </div>
    <div style={{ position: "absolute", left: 40, top: 270, width: 1200, padding: "22px 20px", borderRadius: 20, border: `6px solid ${C.red}`, boxShadow: `0 0 60px ${C.red}55, 0 30px 80px #000c`, background: "#0C0C0C" }}>
      <Img src={staticFile("b2-crop.png")} style={{ width: 457 * 2.5, display: "block", imageRendering: "auto" }} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 40, fontSize: 34, fontWeight: 800, color: C.muted }}>real Claude Code output ↑</div>
    <div style={{ position: "absolute", right: 40, bottom: 34, background: C.red, color: "#fff", fontSize: 50, fontWeight: 900, padding: "10px 26px", borderRadius: 14, transform: "rotate(-2deg)" }}>
      because of /init
    </div>
  </Bg>
);

/* C: versus — /init vs 9 lines, winner crown */
export const ThumbC: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: INTER, color: C.text }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 640, height: 720, background: `linear-gradient(160deg, #3A1016, #16080A)` }} />
    <div style={{ position: "absolute", left: 640, top: 0, width: 640, height: 720, background: `linear-gradient(200deg, #0F3A1C, #07160C)` }} />
    <div style={{ position: "absolute", left: 0, width: 640, top: 150, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 150, fontWeight: 900, color: C.red, letterSpacing: -4 }}>/init</div>
      <div style={{ fontSize: 62, fontWeight: 900, color: "#F5B5BB", marginTop: 10 }}>48 lines</div>
    </div>
    <div style={{ position: "absolute", left: 640, width: 640, top: 70, textAlign: "center" }}>
      <div style={{ fontSize: 120, lineHeight: 1 }}>👑</div>
      <div style={{ fontSize: 210, fontWeight: 900, color: C.green, letterSpacing: -6, lineHeight: 1 }}>9</div>
      <div style={{ fontSize: 62, fontWeight: 900, color: "#B7F0C4" }}>lines</div>
    </div>
    <div style={{ position: "absolute", left: 640 - 95, top: 250, width: 190, height: 190, borderRadius: 95, background: "#0A0B10", border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 84, fontWeight: 900 }}>VS</div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", fontSize: 64, fontWeight: 900, letterSpacing: -1 }}>
      Which CLAUDE.md <span style={{ color: C.green }}>wins?</span>
    </div>
  </AbsoluteFill>
);
