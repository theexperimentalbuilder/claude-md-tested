import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SHOTS, VISUALS } from "./Main";
import { Bg, ramp } from "./ui";
import { C, FPS, INTER } from "./theme";
import words from "./words.json";

export type ShortProps = { ids: string[]; title: string; kicker: string };
const W = words as Record<string, [number, number, string][]>;
export const shortFrames = (ids: string[]) => ids.reduce((s, id) => s + SHOTS.find((x) => x.id === id)!.frames, 0) + 45;

/** Word-by-word captions, 3-5 words per line, current word highlighted */
const BigCaptions: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ws = W[id] ?? [];
  const groups: [number, number, string][][] = [];
  let cur: [number, number, string][] = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length >= 4 || /[.,?!:]$/.test(w[2])) { groups.push(cur); cur = []; }
  }
  if (cur.length) groups.push(cur);
  const g = groups.find((gr, i) => t >= gr[0][0] - 0.05 && t < (groups[i + 1]?.[0][0] ?? gr[gr.length - 1][1] + 0.6));
  if (!g) return null;
  return (
    <div style={{ position: "absolute", top: 1300, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 20px" }}>
      {g.map(([s, , w], i) => {
        const active = t >= s - 0.03;
        return (
          <span key={i} style={{
            fontFamily: INTER, fontSize: 78, fontWeight: 900, textTransform: "uppercase", letterSpacing: -1,
            color: active ? (t < (g[i + 1]?.[0] ?? 99) ? C.on : "#fff") : "#ffffff55",
            WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px #000a",
            transform: `scale(${active && t < s + 0.12 ? 1.08 : 1})`,
          }}>{w.replace(/[,.:]$/, "")}</span>
        );
      })}
    </div>
  );
};

export const Short: React.FC<ShortProps> = ({ ids, title, kicker }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  const shots = ids.map((id) => SHOTS.find((x) => x.id === id)!);
  const end = durationInFrames - 45;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bg>
        {/* hook title */}
        <div style={{ position: "absolute", top: 150, left: 70, right: 70, textAlign: "center" }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: C.on, letterSpacing: 4, opacity: ramp(f, 0, 10) }}>{kicker}</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.05, marginTop: 18, letterSpacing: -2, opacity: ramp(f, 3, 14), transform: `translateY(${(1 - ramp(f, 3, 14)) * 30}px)` }}>{title}</div>
        </div>
        {/* 16:9 scene panel */}
        <div style={{ position: "absolute", top: 640, left: 0, width: 1080, height: 608, overflow: "hidden", borderTop: `2px solid ${C.border}`, borderBottom: `2px solid ${C.border}` }}>
          <div style={{ width: 1920, height: 1080, transform: "scale(0.5625)", transformOrigin: "0 0", position: "relative" }}>
            {shots.map((s) => {
              const start = at; at += s.frames;
              const parts = VISUALS[s.id] ?? [];
              const wsum = parts.reduce((a, b) => a + b.w, 0) || 1;
              let pat = 0;
              return (
                <Sequence key={s.id} from={start} durationInFrames={s.frames} layout="none">
                  <AbsoluteFill style={{ width: 1920, height: 1080 }}>
                    <Bg>
                      {parts.map((pt, i) => {
                        const len = i === parts.length - 1 ? s.frames - pat : Math.round((pt.w / wsum) * s.frames);
                        const from = pat; pat += len;
                        return <Sequence key={i} from={from} durationInFrames={len}>{pt.el(len)}</Sequence>;
                      })}
                    </Bg>
                  </AbsoluteFill>
                </Sequence>
              );
            })}
          </div>
        </div>
        {(() => { let a2 = 0; return shots.map((s) => { const st = a2; a2 += s.frames; return (
          <Sequence key={s.id} from={st} durationInFrames={s.frames} layout="none">
            <BigCaptions id={s.id} />
            <Audio src={staticFile(`vo/${s.id}.mp3`)} />
          </Sequence>); }); })()}
        {/* end tag */}
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 170, opacity: ramp(f, end - 5, end + 8) }}>
          <div style={{ fontSize: 48, fontWeight: 800, background: C.on, color: "#111", padding: "18px 40px", borderRadius: 18 }}>Full 36-run test on the channel ▶</div>
        </AbsoluteFill>
      </Bg>
    </AbsoluteFill>
  );
};
