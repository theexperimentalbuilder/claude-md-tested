import React from "react";
import {
  AbsoluteFill, Freeze, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { C, INTER, MONO, SETUP, SetupId } from "./theme";
import data from "./data.json";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 spring that starts at frame `at` */
export const useIn = (at = 0, damping = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, mass: 0.8 } });
};
export const fadeUp = (p: number, dist = 30): React.CSSProperties => ({
  opacity: p, transform: `translateY(${(1 - p) * dist}px)`,
});
/** linear ramp between two frames */
export const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });

export const Bg: React.FC<{ children?: React.ReactNode; tint?: string }> = ({ children, tint = C.on }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: INTER, color: C.text, overflow: "hidden" }}>
      <AbsoluteFill style={{
        background: `radial-gradient(1200px 700px at ${30 + Math.sin(f / 90) * 6}% 10%, ${tint}14, transparent 70%),
                     radial-gradient(900px 600px at 90% 100%, ${C.blue}0D, transparent 70%)`,
      }} />
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.border}33 1px, transparent 1px), linear-gradient(90deg, ${C.border}33 1px, transparent 1px)`,
        backgroundSize: "64px 64px", maskImage: "radial-gradient(ellipse at center, black 30%, transparent 80%)",
      }} />
      {children}
    </AbsoluteFill>
  );
};

export const SectionTag: React.FC<{ text: string }> = ({ text }) => {
  const p = useIn(2);
  return (
    <div style={{
      position: "absolute", top: 48, left: 64, display: "flex", alignItems: "center", gap: 14,
      fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.muted, textTransform: "uppercase", ...fadeUp(p, -12),
    }}>
      <div style={{ width: 10, height: 10, borderRadius: 5, background: C.on, boxShadow: `0 0 16px ${C.on}` }} />
      {text}
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; glow?: string }> = ({ children, style, glow }) => (
  <div style={{
    background: `linear-gradient(180deg, ${C.card2}, ${C.card})`, border: `1px solid ${glow ? glow + "88" : C.border}`,
    borderRadius: 24, boxShadow: glow ? `0 0 60px ${glow}22, 0 20px 60px #0008` : "0 20px 60px #0008", ...style,
  }}>{children}</div>
);

export const Pill: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.muted, style }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999,
    border: `1px solid ${color}66`, background: `${color}18`, color, fontWeight: 700, fontSize: 24, ...style,
  }}>{children}</span>
);

export const SetupBadge: React.FC<{ s: SetupId; size?: number; long?: boolean }> = ({ s, size = 22, long }) => (
  <Pill color={SETUP[s].color} style={{ fontSize: size, padding: "6px 16px", letterSpacing: 1 }}>
    {s} · {long ? SETUP[s].name : SETUP[s].short}
  </Pill>
);

/** Burned-in captions: VO text split into short chunks, timed by word share */
export const Captions: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const words = text.replace(/`/g, "").split(/\s+/).filter(Boolean);
  const chunks: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 9 || (/[.?!,:]$/.test(w) && cur.length >= 4)) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  const total = words.length;
  let acc = 0;
  const usable = dur - 8;
  let current = "";
  for (const ch of chunks) {
    const s = (acc / total) * usable;
    acc += ch.length;
    const e = (acc / total) * usable;
    if (f >= s && f < e + 6) current = ch.join(" ");
  }
  if (!current) return null;
  return (
    <div style={{ position: "absolute", bottom: 46, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        background: "#000000CC", color: "#fff", fontSize: 34, fontWeight: 600, padding: "10px 26px", borderRadius: 12,
        maxWidth: 1500, textAlign: "center", lineHeight: 1.3, fontFamily: INTER,
      }}>{current}</div>
    </div>
  );
};

/* ---------- code ---------- */
const KW = /\b(const|await|for|of|if|else|return|async|new|let|import|from|def|not|in)\b/g;
const highlight = (line: string) => {
  // very small JS highlighter: strings/templates, keywords, comments
  const out: React.ReactNode[] = [];
  const re = /(\/\/.*$|#.*$|`[^`]*`|"[^"]*"|'[^']*'|\b(?:const|await|for|of|if|else|return|async|new|let|import|from|def|not|in|Promise\.all)\b|\b\d+\b)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const t = m[0];
    const color = t.startsWith("//") || t.startsWith("#") ? C.dim
      : /^[`"']/.test(t) ? "#A5D6A7" : /^\d/.test(t) ? C.yellow : t === "Promise.all" ? C.on : "#C792EA";
    out.push(<span key={i++} style={{ color, fontWeight: t === "Promise.all" ? 800 : undefined }}>{t}</span>);
    last = m.index + t.length;
  }
  out.push(line.slice(last));
  return out;
};
void KW;

export const CodeBlock: React.FC<{
  code: string; title?: string; typeFrames?: number; fontSize?: number; highlightLines?: number[]; hlAt?: number;
  style?: React.CSSProperties; maxLines?: number; scrollFrames?: number; wrap?: boolean;
}> = ({ code, title = "code", typeFrames = 0, fontSize = 26, highlightLines = [], hlAt = 0, style, maxLines = 30, scrollFrames = 0, wrap = false }) => {
  const f = useCurrentFrame();
  const shown = typeFrames > 0 ? code.slice(0, Math.floor(ramp(f, 0, typeFrames, 0, code.length))) : code;
  const lines = shown.split("\n");
  const allLines = code.split("\n").length;
  const lh = fontSize * 1.55;
  const scroll = scrollFrames > 0 && allLines > maxLines ? ramp(f, scrollFrames * 0.15, scrollFrames, 0, (allLines - maxLines) * lh) : 0;
  return (
    <Card style={{ overflow: "hidden", ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 22px", borderBottom: `1px solid ${C.border}` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 12, color: C.muted, fontFamily: MONO, fontSize: 20 }}>{title}</span>
      </div>
      <div style={{ padding: "18px 26px", height: wrap ? undefined : Math.min(allLines, maxLines) * lh + 36, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-scroll}px)` }}>
          {lines.map((l, i) => {
            const hl = highlightLines.includes(i + 1) && f >= hlAt;
            return (
              <div key={i} style={{
                fontFamily: MONO, fontSize, lineHeight: `${lh}px`, whiteSpace: wrap ? "pre-wrap" : "pre", wordBreak: wrap ? "break-all" : undefined,
                color: C.text, fontVariantLigatures: "none",
                background: hl ? `${C.on}22` : undefined, borderLeft: hl ? `4px solid ${C.on}` : "4px solid transparent",
                paddingLeft: 12, marginLeft: -16,
              }}>{highlight(l)}{i === lines.length - 1 && typeFrames > 0 && f < typeFrames + 20 && Math.floor(f / 15) % 2 === 0 ? <span style={{ color: C.on }}>▍</span> : null}</div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

/* ---------- screen recordings ---------- */
export const REC_LEN: Record<string, number> = (data as any).rec_len;

/** Plays a clip segment fitted to `dur` frames: speeds up if too long, holds last frame if too short. */
export const Rec: React.FC<{
  name: string; dur: number; from?: number; to?: number; setup?: SetupId; width: number; label?: string; showSpeed?: boolean;
  zoom?: { at: number; scale: number; x: number; y: number };
}> = ({ name, dur, from = 0, to, setup, width, label, showSpeed = true, zoom }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = to ?? REC_LEN[name] - 0.2;
  const segFrames = (end - from) * fps;
  const rate = Math.max(1, segFrames / (dur - 10));
  const playFrames = Math.floor(segFrames / rate);
  const height = width * (802 / 1212);
  const z = zoom ? interpolate(f, [zoom.at, zoom.at + 25], [1, zoom.scale], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  const video = (
    <OffthreadVideo src={staticFile(`rec/${name}.mp4`)} startFrom={Math.round(from * fps)} playbackRate={rate} muted
      style={{ width, height, display: "block" }} />
  );
  return (
    <Card glow={setup ? SETUP[setup].color : undefined} style={{ width, overflow: "hidden", padding: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderBottom: `1px solid ${C.border}`, background: "#0E1117" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
        <span style={{ marginLeft: 8, color: C.muted, fontFamily: MONO, fontSize: 18 }}>{label ?? "claude — click"}</span>
        <div style={{ flex: 1 }} />
        {showSpeed && rate > 1.3 ? <span style={{ fontFamily: MONO, fontSize: 18, color: C.yellow }}>{rate.toFixed(1)}×</span> : null}
        {setup ? <SetupBadge s={setup} size={16} /> : null}
      </div>
      <div style={{ width, height, overflow: "hidden", background: "#0C0C0C" }}>
        <div style={{ width, height, transform: `scale(${z})`, transformOrigin: zoom ? `${zoom.x * 100}% ${zoom.y * 100}%` : "center" }}>
          {f < playFrames ? video : <Freeze frame={Math.max(0, playFrames - 1)}>{video}</Freeze>}
        </div>
      </div>
    </Card>
  );
};

export const Check: React.FC<{ ok: boolean | "warn"; size?: number }> = ({ ok, size = 34 }) => {
  const color = ok === "warn" ? C.yellow : ok ? C.green : C.red;
  return (
    <div style={{
      width: size, height: size, borderRadius: size / 2, background: `${color}22`, border: `2px solid ${color}`,
      color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: size * 0.55, flexShrink: 0,
    }}>{ok === "warn" ? "!" : ok ? "✓" : "✕"}</div>
  );
};

export const Checklist: React.FC<{ items: { t: string; ok: boolean | "warn"; sub?: string }[]; dur: number; title?: string; fontSize?: number }> = ({ items, dur, title, fontSize = 40 }) => {
  const f = useCurrentFrame();
  const step = Math.min(30, (dur * 0.7) / items.length);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 1400 }}>
        {title ? <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 18, ...fadeUp(ramp(f, 0, 15)) }}>{title}</div> : null}
        {items.map((it, i) => {
          const p = ramp(f, 10 + i * step, 22 + i * step);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, ...fadeUp(p, 24) }}>
              <Check ok={it.ok} size={fontSize * 1.1} />
              <div>
                <div style={{ fontSize, fontWeight: 700 }}>{it.t}</div>
                {it.sub ? <div style={{ fontSize: fontSize * 0.6, color: C.muted, marginTop: 4 }}>{it.sub}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Counter: React.FC<{ from: number; to: number; at: number; len: number; fmt: (n: number) => string; style?: React.CSSProperties }> = ({ from, to, at, len, fmt, style }) => {
  const f = useCurrentFrame();
  return <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>{fmt(interpolate(f, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }))}</span>;
};
