import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { C, MONO, SETUP, SetupId } from "./theme";
import { Card, Check, Pill, Rec, SetupBadge, clamp, fadeUp, ramp, Counter } from "./ui";
import data from "./data.json";

type D = { dur: number };
const SET: SetupId[] = ["A", "B", "C"];
const O = data.overall as Record<SetupId, Record<string, number>>;
const N = data.n as Record<SetupId, number>;
const center: React.CSSProperties = { justifyContent: "center", alignItems: "center" };
const usdc = (n: number) => `${(n * 100).toFixed(1)}¢`;
const k = (n: number) => `${(n / 1000).toFixed(1)}K`;

/* ---------- generic pieces ---------- */
export const BigText: React.FC<D & { kicker?: string; lines: (string | React.ReactNode)[]; color?: string; size?: number }> = ({ kicker, lines, color = C.text, size = 96 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 26, padding: 140, textAlign: "center" }}>
      {kicker ? <div style={{ fontSize: 30, letterSpacing: 6, color: C.muted, fontWeight: 700, ...fadeUp(ramp(f, 0, 14)) }}>{kicker}</div> : null}
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, letterSpacing: -1.5, color: i === lines.length - 1 ? color : C.text, ...fadeUp(ramp(f, 6 + i * 14, 24 + i * 14), 40) }}>{l}</div>
      ))}
    </AbsoluteFill>
  );
};

/** Three horizontal bars, one per setup. */
export const SetupBars: React.FC<D & {
  title: string; sub?: string; values: Record<SetupId, number>; fmt: (n: number) => string; max?: number;
  best?: SetupId; worst?: SetupId; note?: Partial<Record<SetupId, string>>;
}> = ({ dur, title, sub, values, fmt, max, best, worst, note }) => {
  const f = useCurrentFrame();
  const m = max ?? (Math.max(...SET.map((s) => values[s])) * 1.1 || 1);
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ width: 1500, display: "flex", flexDirection: "column", gap: 40 }}>
        <div style={{ ...fadeUp(ramp(f, 0, 14)) }}>
          <div style={{ fontSize: 60, fontWeight: 900, letterSpacing: -1 }}>{title}</div>
          {sub ? <div style={{ fontSize: 28, color: C.muted, marginTop: 8 }}>{sub}</div> : null}
        </div>
        {SET.map((s, i) => {
          const p = ramp(f, 12 + i * 10, 12 + i * 10 + Math.min(40, dur * 0.3));
          const w = Math.max(0.004, values[s] / m) * 1000 * p;
          const col = SETUP[s].color;
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 28, ...fadeUp(ramp(f, 8 + i * 10, 22 + i * 10), 20) }}>
              <div style={{ width: 330 }}><SetupBadge s={s} size={24} /></div>
              <div style={{ width: w, height: 64, borderRadius: 14, background: `linear-gradient(90deg, ${col}AA, ${col})`, boxShadow: s === best ? `0 0 40px ${C.green}55` : undefined,
                outline: s === best ? `3px solid ${C.green}` : s === worst ? `3px solid ${C.red}` : undefined }} />
              <div style={{ fontFamily: MONO, fontSize: 46, fontWeight: 800, color: s === best ? C.green : s === worst ? C.red : C.text }}>
                <Counter from={0} to={values[s]} at={12 + i * 10} len={Math.min(40, dur * 0.3)} fmt={fmt} />
              </div>
              {note?.[s] ? <div style={{ fontSize: 24, color: C.muted, whiteSpace: "nowrap", opacity: ramp(f, 50, 65) }}>{note[s]}</div> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const RecShot: React.FC<D & { name: string; setup?: SetupId; from?: number; to?: number; callouts?: { at: number; t: string; c?: string }[]; label?: string; width?: number }> = ({ dur, name, setup, from, to, callouts = [], label, width = 1120 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 96 }}>
      <div style={{ ...fadeUp(ramp(f, 0, 12)) }}>
        <Rec name={name} setup={setup} dur={dur} from={from} to={to} width={width} label={label} />
      </div>
      <div style={{ position: "absolute", right: 50, top: 150, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-end" }}>
        {callouts.map((c, i) => {
          const p = ramp(f, dur * c.at, dur * c.at + 12);
          return <div key={i} style={{ ...fadeUp(p, 16), background: "#0B0D12EE", border: `2px solid ${c.c ?? C.yellow}`, color: c.c ?? C.yellow,
            fontSize: 30, fontWeight: 800, padding: "12px 22px", borderRadius: 14, maxWidth: 520, boxShadow: "0 10px 40px #000a" }}>{c.t}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const FileLines: React.FC<{ text: string; fontSize?: number; maxLines?: number; scroll?: number; strike?: (l: string, i: number) => "del" | "keep" | null; at?: number }> = ({ text, fontSize = 17, maxLines = 40, scroll = 0, strike, at = 0 }) => {
  const f = useCurrentFrame();
  const lines = text.replace(/\n$/, "").split("\n");
  const lh = fontSize * 1.5;
  return (
    <div style={{ height: Math.min(lines.length, maxLines) * lh, overflow: "hidden" }}>
      <div style={{ transform: `translateY(${-scroll * Math.max(0, lines.length - maxLines) * lh}px)` }}>
        {lines.map((l, i) => {
          const mark = strike ? strike(l, i) : null;
          const p = ramp(f, at + i * 1.2, at + i * 1.2 + 10);
          return (
            <div key={i} style={{ fontFamily: MONO, fontSize, lineHeight: `${lh}px`, whiteSpace: "pre", overflow: "hidden", textOverflow: "ellipsis",
              fontVariantLigatures: "none", color: mark === "del" ? `${C.red}` : mark === "keep" ? C.green : l.startsWith("#") ? C.text : C.muted,
              textDecoration: mark === "del" && p > 0.5 ? "line-through" : undefined, opacity: mark === "del" ? 1 - 0.55 * p : 1,
              background: mark === "keep" ? `${C.green}${p > 0.5 ? "1A" : "00"}` : mark === "del" ? `${C.red}${p > 0.5 ? "14" : "00"}` : undefined }}>{l || " "}</div>
          );
        })}
      </div>
    </div>
  );
};

const FileCard: React.FC<{ s: SetupId; width: number; children: React.ReactNode; lines: number; title?: string }> = ({ s, width, children, lines, title }) => (
  <Card glow={SETUP[s].color} style={{ width, padding: 0, overflow: "hidden" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: `1px solid ${C.border}`, background: "#0E1117" }}>
      <SetupBadge s={s} size={18} long />
      <div style={{ flex: 1 }} />
      <span style={{ fontFamily: MONO, fontSize: 18, color: C.muted }}>{title ?? "CLAUDE.md"} · {lines} lines</span>
    </div>
    <div style={{ padding: "16px 22px" }}>{children}</div>
  </Card>
);
const nLines = (t: string) => t.replace(/\n$/, "").split("\n").length;

/* ===== HOOK ===== */
export const HookPaper: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 34 }}>
      <Card style={{ padding: "40px 60px", width: 1400, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 24, color: C.muted, letterSpacing: 4, fontWeight: 700 }}>ETH ZURICH · ICLR 2026</div>
        <div style={{ fontSize: 50, fontWeight: 800, marginTop: 12, lineHeight: 1.2 }}>Are Repository-Level Context Files Helpful for Coding Agents?</div>
      </Card>
      <div style={{ display: "flex", gap: 30 }}>
        <Pill color={C.muted} style={{ fontSize: 40, padding: "16px 34px", ...fadeUp(ramp(f, dur * 0.25, dur * 0.25 + 12)) }}>Success rate: no improvement</Pill>
        <Pill color={C.red} style={{ fontSize: 40, padding: "16px 34px", ...fadeUp(ramp(f, dur * 0.38, dur * 0.38 + 12)) }}>Cost: +20%</Pill>
      </div>
    </AbsoluteFill>
  );
};

export const HookTest: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const C9 = data.files.C;
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 40 }}>
      <div style={{ display: "flex", gap: 26 }}>
        {["36 runs", "3 setups", "1 real repo"].map((t, i) => (
          <Pill key={t} color={C.text} style={{ fontSize: 44, padding: "14px 34px", ...fadeUp(ramp(f, i * 8, i * 8 + 14)) }}>{t}</Pill>
        ))}
      </div>
      <div style={{ ...fadeUp(ramp(f, dur * 0.45, dur * 0.45 + 16), 40) }}>
        <FileCard s="C" width={1400} lines={nLines(C9)} title="the winner">
          {C9.replace(/\n$/, "").split("\n").map((l, i) => <div key={i} style={{ fontFamily: MONO, fontSize: 21, lineHeight: 1.5, whiteSpace: "pre-wrap", fontVariantLigatures: "none", color: l.startsWith("#") ? C.text : C.muted }}>{l || " "}</div>)}
        </FileCard>
      </div>
    </AbsoluteFill>
  );
};

/* ===== WHAT IT IS ===== */
export const ContextDiagram: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const reqs = 6;
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ display: "flex", alignItems: "center", gap: 90 }}>
        <Card glow={C.on} style={{ width: 380, padding: 30, ...fadeUp(ramp(f, 0, 14)) }}>
          <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 700, color: C.on }}>CLAUDE.md</div>
          <div style={{ fontSize: 24, color: C.muted, marginTop: 10, lineHeight: 1.4 }}>in your project root<br />read at session start</div>
          {["How to run tests", "Team rules", "Gotchas"].map((t, i) => (
            <div key={t} style={{ marginTop: 14, fontSize: 26, ...fadeUp(ramp(f, 20 + i * 8, 32 + i * 8)) }}>• {t}</div>
          ))}
        </Card>
        <div style={{ fontSize: 80, color: C.muted, opacity: ramp(f, 30, 45) }}>→</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 26, color: C.muted, fontWeight: 700, letterSpacing: 2, opacity: ramp(f, 35, 50) }}>EVERY REQUEST CLAUDE SENDS</div>
          {Array.from({ length: reqs }).map((_, i) => {
            const p = ramp(f, 40 + i * (dur * 0.07), 52 + i * (dur * 0.07));
            return (
              <div key={i} style={{ display: "flex", gap: 8, height: 54, ...fadeUp(p, 20) }}>
                <div style={{ width: 160, borderRadius: 10, background: `${C.dim}88`, display: "flex", alignItems: "center", paddingLeft: 14, fontSize: 20, color: C.muted }}>system</div>
                <div style={{ width: 150, borderRadius: 10, background: `${C.on}CC`, display: "flex", alignItems: "center", paddingLeft: 14, fontSize: 20, fontWeight: 700 }}>CLAUDE.md</div>
                <div style={{ width: 120 + i * 70, borderRadius: 10, background: `${C.blue}55`, display: "flex", alignItems: "center", paddingLeft: 14, fontSize: 20, color: C.text }}>conversation so far</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CostOfFile: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const flip = dur * 0.45;
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 50 }}>
      <div style={{ display: "flex", gap: 60, alignItems: "stretch" }}>
        <Card style={{ width: 620, padding: 40, opacity: interpolate(f, [flip, flip + 20], [1, 0.45], clamp), ...fadeUp(ramp(f, 0, 14)) }}>
          <div style={{ fontSize: 26, color: C.muted, fontWeight: 700, letterSpacing: 2 }}>COST #1 · TOKENS</div>
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 16 }}>Re-sent on every request</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 14 }}>…but prompt caching makes it cheap</div>
          <div style={{ marginTop: 24 }}><Pill color={C.green}>small</Pill></div>
        </Card>
        <Card glow={C.yellow} style={{ width: 620, padding: 40, ...fadeUp(ramp(f, flip, flip + 16)) }}>
          <div style={{ fontSize: 26, color: C.yellow, fontWeight: 700, letterSpacing: 2 }}>COST #2 · BEHAVIOR</div>
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 16 }}>Every line is an instruction</div>
          <div style={{ fontSize: 28, color: C.muted, marginTop: 14 }}>Claude tries to follow it, whether or not it helps this task</div>
          <div style={{ marginTop: 24 }}><Pill color={C.yellow}>the real cost</Pill></div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/* ===== THE STUDY ===== */
export const PaperCard: React.FC<D> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...center }}>
      <Card style={{ width: 1460, padding: "60px 70px", ...fadeUp(ramp(f, 0, 16)) }}>
        <div style={{ fontSize: 26, color: C.muted, letterSpacing: 4, fontWeight: 700 }}>arXiv 2602.11988 · ICLR 2026 MEMAGENTS WORKSHOP</div>
        <div style={{ fontSize: 60, fontWeight: 900, marginTop: 20, lineHeight: 1.15 }}>Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?</div>
        <div style={{ fontSize: 30, color: C.muted, marginTop: 26 }}>Gloaguen, Mündler, Müller, Raychev, Vechev · SRI Lab, ETH Zurich</div>
        <div style={{ display: "flex", gap: 18, marginTop: 34, opacity: ramp(f, 30, 45) }}>
          <Pill color={C.yellow}>Oral · Runner-up best paper</Pill>
          <Pill color={C.blue}>SWE-bench + 138 real repo issues</Pill>
          <Pill color={C.muted}>several agents & models</Pill>
        </div>
      </Card>
    </AbsoluteFill>
  );
};

export const StudyFindings: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const items = [
    { n: "1", big: "≈ 0", t: "change in task success", c: C.muted, sub: "LLM-written files: slightly lower" },
    { n: "2", big: "+20%", t: "inference cost", c: C.red, sub: "on average, across settings" },
    { n: "3", big: "✓", t: "instructions followed", c: C.yellow, sub: "more tests, more exploring — not more solved" },
  ];
  const step = dur * 0.2;
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 50 }}>
      <div style={{ display: "flex", gap: 40 }}>
        {items.map((it, i) => (
          <Card key={i} style={{ width: 470, padding: 40, ...fadeUp(ramp(f, i * step, i * step + 14)) }}>
            <div style={{ fontSize: 24, color: C.muted, fontWeight: 700 }}>FINDING {it.n}</div>
            <div style={{ fontSize: 110, fontWeight: 900, color: it.c, marginTop: 6 }}>{it.big}</div>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{it.t}</div>
            <div style={{ fontSize: 24, color: C.muted, marginTop: 10 }}>{it.sub}</div>
          </Card>
        ))}
      </div>
      <div style={{ fontSize: 40, fontStyle: "italic", color: C.text, ...fadeUp(ramp(f, dur * 0.72, dur * 0.72 + 15)) }}>
        “human-written context files should describe only <span style={{ color: C.on, fontWeight: 800 }}>minimal requirements</span>”
      </div>
    </AbsoluteFill>
  );
};

/* ===== SETUP ===== */
export const RepoStats: React.FC<D> = () => {
  const f = useCurrentFrame();
  const r = data.repo;
  const stats = [["17", "source files"], ["12,839", "lines of code"], ["2,550", "tests passing"], ["0", "CLAUDE.md / AGENTS.md"]];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 50 }}>
      <div style={{ ...fadeUp(ramp(f, 0, 14)), textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 80, fontWeight: 800 }}>{r.name}</div>
        <div style={{ fontFamily: MONO, fontSize: 30, color: C.muted, marginTop: 8 }}>pinned @ {r.commit} · Python CLI library</div>
      </div>
      <div style={{ display: "flex", gap: 30 }}>
        {stats.map(([n, t], i) => (
          <Card key={t} style={{ width: 340, padding: 34, textAlign: "center", ...fadeUp(ramp(f, 14 + i * 8, 28 + i * 8)) }}>
            <div style={{ fontSize: 70, fontWeight: 900, color: i === 3 ? C.yellow : C.text }}>{n}</div>
            <div style={{ fontSize: 26, color: C.muted }}>{t}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ThreeFiles: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const B = data.files.B, Cm = data.files.C;
  const t = (i: number) => dur * (0.05 + i * 0.27);
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ display: "flex", gap: 30, alignItems: "flex-start", marginTop: 40 }}>
        <div style={{ ...fadeUp(ramp(f, t(0), t(0) + 14)) }}>
          <FileCard s="A" width={420} lines={0} title="no file">
            <div style={{ height: 560, display: "flex", ...center, color: C.dim, fontSize: 34, fontWeight: 700, textAlign: "center" }}>(nothing)</div>
          </FileCard>
        </div>
        <div style={{ ...fadeUp(ramp(f, t(1), t(1) + 14)) }}>
          <FileCard s="B" width={760} lines={nLines(B)} title="generated by /init">
            <FileLines text={B} fontSize={14} maxLines={26} scroll={interpolate(f, [t(1) + 20, t(2) - 5], [0, 1], clamp)} />
          </FileCard>
        </div>
        <div style={{ ...fadeUp(ramp(f, t(2), t(2) + 14)) }}>
          <FileCard s="C" width={560} lines={nLines(Cm)} title="hand-written">
            <div style={{ height: 560 }}><div style={{ whiteSpace: "normal" }}>
              {Cm.replace(/\n$/, "").split("\n").map((l, i) => (
                <div key={i} style={{ fontFamily: MONO, fontSize: 17, lineHeight: 1.45, color: l.startsWith("#") ? C.text : C.muted, marginBottom: 8, fontVariantLigatures: "none" }}>{l || " "}</div>
              ))}
            </div></div>
          </FileCard>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const TASKS = [
  { id: "t1-hexcolor", t: "Hex colors in click.style()", s: "\"#ff8800\" and \"#f80\" → 24-bit color" },
  { id: "t2-suggest", t: "\"Did you mean…?\" for Choice", s: "bleu → Did you mean 'blue'?" },
  { id: "t3-suffix", t: "File extension filter for Path", s: "Path(suffixes=(\".json\", \".yaml\"))" },
  { id: "t4-duration", t: "New Duration type", s: "\"1h30m\" → timedelta" },
];
export const TaskCards: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, width: 1500 }}>
        {TASKS.map((t, i) => (
          <Card key={t.id} style={{ padding: 36, ...fadeUp(ramp(f, dur * 0.12 + i * dur * 0.17, dur * 0.12 + i * dur * 0.17 + 14)) }}>
            <div style={{ fontSize: 24, color: C.on, fontWeight: 800, letterSpacing: 2 }}>TASK {i + 1}</div>
            <div style={{ fontSize: 42, fontWeight: 800, marginTop: 8 }}>{t.t}</div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: C.muted, marginTop: 12, fontVariantLigatures: "none" }}>{t.s}</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const RunGrid: React.FC<D & { color?: (r: any) => string; label?: string; title?: string }> = ({ dur, color, title = "4 tasks × 3 setups × 3 runs = 36" }) => {
  const f = useCurrentFrame();
  const runs = data.runs as any[];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 34 }}>
      <div style={{ fontSize: 54, fontWeight: 900, ...fadeUp(ramp(f, 0, 14)) }}>{title}</div>
      <div style={{ display: "flex", gap: 40 }}>
        {SET.map((s, si) => (
          <div key={s} style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <SetupBadge s={s} size={22} />
            {TASKS.map((t, ti) => (
              <div key={t.id} style={{ display: "flex", gap: 10 }}>
                {[1, 2, 3].map((n) => {
                  const r = runs.find((x) => x.task === t.id && x.setup === s && x.round === n);
                  const idx = si * 12 + ti * 3 + n;
                  const p = ramp(f, 10 + idx * (dur * 0.4 / 36), 18 + idx * (dur * 0.4 / 36));
                  const c = color && r ? color(r) : SETUP[s].color;
                  return <div key={n} style={{ width: 70, height: 56, borderRadius: 10, background: `${c}`, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }} />;
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, alignItems: "center", fontSize: 30, color: C.muted, ...fadeUp(ramp(f, dur * 0.6, dur * 0.6 + 14)) }}>
        <Pill color={C.text}>Claude's diff</Pill>→<Pill color={C.yellow}>hidden tests it never saw</Pill>→<Pill color={C.blue}>full test suite</Pill>→<Pill color={C.green}>house rules</Pill>
      </div>
    </AbsoluteFill>
  );
};

/* ===== RESULTS ===== */
export const DiffFail: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const lines = [
    { t: "src/click/types.py", c: C.muted },
    { t: "  import abc", c: C.muted },
    { t: "  import collections.abc as cabc", c: C.muted },
    { t: "+ import difflib", c: C.green },
    { t: "  import enum", c: C.muted },
  ];
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 40 }}>
      <Card style={{ width: 1200, padding: 36, ...fadeUp(ramp(f, 0, 14)) }}>
        {lines.map((l, i) => <div key={i} style={{ fontFamily: MONO, fontSize: 36, lineHeight: 1.6, color: l.c, fontWeight: l.c === C.green ? 800 : 400, background: l.c === C.green ? `${C.green}1A` : undefined }}>{l.t}</div>)}
      </Card>
      <div style={{ fontFamily: MONO, fontSize: 34, color: C.red, fontWeight: 800, ...fadeUp(ramp(f, dur * 0.3, dur * 0.3 + 12)) }}>FAILED tests/test_imports.py::test_light_imports</div>
      <div style={{ fontSize: 30, color: C.muted, ...fadeUp(ramp(f, dur * 0.55, dur * 0.55 + 12)) }}>
        6 of 7 broken runs: this one rule · <span style={{ color: C.text }}>in neither file</span>
      </div>
    </AbsoluteFill>
  );
};

export const RulesBoard: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = data.rules as Record<SetupId, Record<string, number>>;
  const rules = [["changes_md", "Changelog entry"], ["versionadded", "“version added” note"], ["tests_added", "Tests for the change"]];
  return (
    <AbsoluteFill style={{ ...center }}>
      <Card style={{ padding: "40px 50px", ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ display: "grid", gridTemplateColumns: "520px 260px 260px 260px", rowGap: 30, alignItems: "center" }}>
          <div style={{ fontSize: 30, color: C.muted, fontWeight: 700 }}>House rule (runs that followed it)</div>
          {SET.map((s) => <div key={s} style={{ textAlign: "center" }}><SetupBadge s={s} size={20} /></div>)}
          {rules.map(([k, t], ri) => (
            <React.Fragment key={k}>
              <div style={{ fontSize: 38, fontWeight: 700, ...fadeUp(ramp(f, 10 + ri * dur * 0.12, 22 + ri * dur * 0.12)) }}>{t}</div>
              {SET.map((s) => {
                const v = R[s][k]; const full = v === N[s];
                return <div key={s} style={{ textAlign: "center", fontFamily: MONO, fontSize: 50, fontWeight: 800, color: full ? C.green : v / N[s] < 0.7 ? C.red : C.yellow,
                  opacity: ramp(f, 16 + ri * dur * 0.12, 28 + ri * dur * 0.12) }}>{v}/{N[s]}</div>;
              })}
            </React.Fragment>
          ))}
          <div style={{ fontSize: 38, fontWeight: 900, borderTop: `1px solid ${C.border}`, paddingTop: 24, opacity: ramp(f, dur * 0.55, dur * 0.55 + 12) }}>All rules</div>
          {SET.map((s) => {
            const v = Math.round((O[s].rules_followed / 3) * 100);
            return <div key={s} style={{ textAlign: "center", fontFamily: MONO, fontSize: 64, fontWeight: 900, color: v === 100 ? C.green : C.text, borderTop: `1px solid ${C.border}`, paddingTop: 24,
              opacity: ramp(f, dur * 0.6 + SET.indexOf(s) * 12, dur * 0.6 + SET.indexOf(s) * 12 + 12) }}>{v}%</div>;
          })}
        </div>
      </Card>
    </AbsoluteFill>
  );
};

export const DocsQuote: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const Cm = data.files.C.replace(/\n$/, "") + "\n- Keep imports light: import heavy stdlib modules (difflib, ...) inside the function that uses them; tests/test_imports.py enforces it.";
  const add = dur * 0.45;
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 36 }}>
      <Card style={{ width: 1400, padding: "30px 44px", ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 22, color: C.muted, letterSpacing: 3, fontWeight: 700 }}>CLAUDE CODE DOCS · “WHEN TO ADD TO CLAUDE.MD”</div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10 }}>“Claude makes the same mistake a second time”</div>
      </Card>
      <div style={{ ...fadeUp(ramp(f, add - 20, add)) }}>
        <FileCard s="C" width={1400} lines={nLines(Cm)}>
          {Cm.split("\n").map((l, i, arr) => {
            const isNew = i === arr.length - 1;
            const p = isNew ? ramp(f, add, add + 18) : 1;
            return <div key={i} style={{ fontFamily: MONO, fontSize: 19, lineHeight: 1.55, color: isNew ? C.green : l.startsWith("#") ? C.text : C.muted, opacity: p,
              background: isNew ? `${C.green}1A` : undefined, whiteSpace: "pre-wrap", fontVariantLigatures: "none" }}>{l || " "}</div>;
          })}
        </FileCard>
      </div>
    </AbsoluteFill>
  );
};

export const Scoreboard: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const V = data.verified as Record<SetupId, number>, SF = data.suite_fail as Record<SetupId, number>, FC = data.failed_cmds as Record<SetupId, number>;
  const C_ = data.correct as Record<SetupId, number>;
  const rows: { t: string; v: (s: SetupId) => string; best: SetupId | null }[] = [
    { t: "Hidden tests passed", v: (s) => `${C_[s]}/${N[s]}`, best: null },
    { t: "Avg cost per task", v: (s) => usdc(O[s].cost_usd), best: "C" },
    { t: "Model calls per task", v: (s) => O[s].api_calls.toFixed(1), best: "C" },
    { t: "Ran the tests itself", v: (s) => `${V[s]}/${N[s]}`, best: "C" },
    { t: "House rules followed", v: (s) => `${Math.round((O[s].rules_followed / 3) * 100)}%`, best: "C" },
    { t: "Broke an existing test", v: (s) => `${SF[s]}/${N[s]}`, best: "C" },
    { t: "Failed shell commands", v: (s) => `${FC[s]}`, best: "C" },
  ];
  return (
    <AbsoluteFill style={{ ...center }}>
      <Card style={{ padding: "34px 50px", ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ display: "grid", gridTemplateColumns: "560px 290px 290px 290px", rowGap: 14, alignItems: "center" }}>
          <div />
          {SET.map((s) => <div key={s} style={{ textAlign: "center" }}><SetupBadge s={s} size={20} /></div>)}
          {rows.map((r, i) => {
            const p = ramp(f, 10 + i * dur * 0.07, 22 + i * dur * 0.07);
            return (
              <React.Fragment key={r.t}>
                <div style={{ fontSize: 34, fontWeight: 700, opacity: p, borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>{r.t}</div>
                {SET.map((s) => (
                  <div key={s} style={{ textAlign: "center", fontFamily: MONO, fontSize: 42, fontWeight: 800, opacity: p, borderTop: `1px solid ${C.border}`, paddingTop: 14,
                    color: r.best === s ? C.green : C.text }}>{r.v(s)}</div>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      </Card>
    </AbsoluteFill>
  );
};

export const Caveats: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const items = ["1 project (pallets/click)", "4 tasks · 1 model (Sonnet 5.5)", "12 runs per setup: a pattern, not proof", "Windows machine without uv"];
  return (
    <AbsoluteFill style={{ ...center }}>
      <Card style={{ width: 1200, padding: 50, ...fadeUp(ramp(f, 0, 14)) }}>
        <div style={{ fontSize: 50, fontWeight: 900, marginBottom: 26 }}>To be fair</div>
        {items.map((t, i) => (
          <div key={t} style={{ display: "flex", gap: 20, alignItems: "center", marginTop: 18, ...fadeUp(ramp(f, 12 + i * dur * 0.1, 24 + i * dur * 0.1)) }}>
            <Check ok="warn" size={40} /><div style={{ fontSize: 38, fontWeight: 700 }}>{t}</div>
          </div>
        ))}
        <div style={{ fontSize: 32, color: C.on, marginTop: 34, fontWeight: 700, opacity: ramp(f, dur * 0.65, dur * 0.65 + 12) }}>Run the kit on your own repo →</div>
      </Card>
    </AbsoluteFill>
  );
};

/* ===== HOW TO WRITE ONE ===== */
const DEL = /^(## Architecture|The core is|- `|Supporting modules|`click\/__init__|Click \(Pallets\)|This file provides guidance|## Project|- Run tests: `uv|- Single test: `uv|- Stress tests|- Full matrix|- Lint\/format|- Type check)/;
const KEEP = /(filterwarnings|CHANGES\.md|versionadded|Deprecations follow|tests\/typing)/;
export const CutInit: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const B = data.files.B;
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ marginTop: 10, ...fadeUp(ramp(f, 0, 14)) }}>
        <FileCard s="B" width={1760} lines={nLines(B)} title="/init output, being cut">
          <FileLines text={B} fontSize={21} maxLines={22} scroll={interpolate(f, [dur * 0.15, dur * 0.85], [0, 1], clamp)}
            strike={(l) => (DEL.test(l) ? "del" : KEEP.test(l) ? "keep" : null)} at={dur * 0.08} />
        </FileCard>
      </div>
    </AbsoluteFill>
  );
};

export const KeepRules: React.FC<D> = ({ dur }) => {
  const f = useCurrentFrame();
  const rules = [
    { t: "Commands that work on your machine", s: "exactly as you'd type them", ok: true },
    { t: "Rules that aren't obvious from the code", s: "changelog, version notes, light imports", ok: true },
    { t: "Short", s: "docs: under 200 lines · mine: 10", ok: true },
  ];
  return (
    <AbsoluteFill style={{ ...center }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 30, width: 1400 }}>
        <div style={{ fontSize: 56, fontWeight: 900, ...fadeUp(ramp(f, 0, 14)) }}>Keep</div>
        {rules.map((r, i) => (
          <div key={r.t} style={{ display: "flex", gap: 26, alignItems: "center", ...fadeUp(ramp(f, 10 + i * dur * 0.2, 22 + i * dur * 0.2)) }}>
            <Check ok size={52} />
            <div><div style={{ fontSize: 46, fontWeight: 800 }}>{r.t}</div><div style={{ fontSize: 28, color: C.muted, marginTop: 4 }}>{r.s}</div></div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<D> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...center, flexDirection: "column", gap: 40 }}>
      <div style={{ fontSize: 34, color: C.muted, letterSpacing: 4, fontWeight: 700, ...fadeUp(ramp(f, 0, 14)) }}>FREE BENCHMARK KIT</div>
      <div style={{ fontFamily: MONO, fontSize: 56, fontWeight: 800, ...fadeUp(ramp(f, 6, 20)) }}>github.com/theexperimentalbuilder/claude-md-tested</div>
      <div style={{ display: "flex", gap: 20, ...fadeUp(ramp(f, 20, 34)) }}>
        {["3 CLAUDE.md files", "4 tasks", "hidden tests", "recorder + analyzer"].map((t) => <Pill key={t} color={C.text}>{t}</Pill>)}
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 30, ...fadeUp(ramp(f, 50, 64)) }}>Post your numbers in the comments 👇</div>
      <div style={{ marginTop: 10, padding: "18px 44px", borderRadius: 14, background: C.red, fontSize: 40, fontWeight: 900, ...fadeUp(ramp(f, 70, 84)) }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};

void k; void Easing;
