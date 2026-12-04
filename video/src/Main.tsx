import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { FPS, SETUP } from "./theme";
import { Bg, Captions, Checklist, SectionTag, ramp } from "./ui";
import * as S from "./scenes";
import data from "./data.json";

type Part = { w: number; el: (dur: number) => React.ReactNode };
const p = (w: number, el: (dur: number) => React.ReactNode): Part => ({ w, el });
const O = data.overall as any;
const U = data.uv as any, V = data.verified as any, SF = data.suite_fail as any;
const cents = (n: number) => `${(n * 100).toFixed(1)}¢`;
const pct = (a: number, b: number) => `${b < a ? "−" : "+"}${Math.abs(Math.round((b / a - 1) * 100))}%`;

/** One entry per VO paragraph in SCRIPT.md. Each can be split into weighted parts. */
export const VISUALS: Record<string, Part[]> = {
  vo01: [p(1, (d) => <S.RecShot dur={d} name="init-A-1" from={7} to={34} label="claude — click — /init" callouts={[{ at: 0.6, t: "48 lines written" }]} />)],
  vo02: [p(0.5, (d) => <S.HookPaper dur={d} />), p(0.5, (d) => <S.HookTest dur={d} />)],
  vo03: [p(1, (d) => <S.ContextDiagram dur={d} />)],
  vo04: [p(1, (d) => <S.CostOfFile dur={d} />)],
  vo05: [p(1, (d) => <S.PaperCard dur={d} />)],
  vo06: [p(1, (d) => <S.StudyFindings dur={d} />)],
  vo07: [p(1, (d) => <S.BigText dur={d} kicker="MY TEST" lines={["Claude Code.", "A normal project.", "The file people actually use."]} color={SETUP.B.color} size={84} />)],
  vo08: [p(1, (d) => <S.RepoStats dur={d} />)],
  vo09: [p(1, (d) => <S.ThreeFiles dur={d} />)],
  vo10: [p(1, (d) => <S.TaskCards dur={d} />)],
  vo11: [p(1, (d) => <S.RunGrid dur={d} />)],
  vo12: [p(0.5, (d) => <S.SetupBars dur={d} title="Hidden tests passed" sub="graded after each run · Claude never saw these tests" values={data.correct as any} max={12} fmt={(n) => `${Math.round(n)}/12`} />),
         p(0.5, (d) => <S.BigText dur={d} lines={["Same correctness.", "The file didn't make Claude smarter."]} size={80} color={"#8A93A6"} />)],
  vo13: [p(1, (d) => <S.RecShot dur={d} name="t1-hexcolor-B-2" setup="B" from={18} to={38} callouts={[
    { at: 0.15, t: "CLAUDE.md says: uv run pytest" }, { at: 0.45, t: "uv: command not found", c: "#F85149" }, { at: 0.7, t: "…tries something else", c: "#F85149" }]} />)],
  vo14: [p(1, (d) => <S.SetupBars dur={d} title="Times Claude tried uv" sub="uv isn't installed on this machine · every attempt failed" values={U} fmt={(n) => `${Math.round(n)}`} worst="B" best="C"
    note={{ A: "guessed from uv.lock", B: "told to by /init file", C: "file names the right command" }} />)],
  vo15: [p(0.45, (d) => <S.RecShot dur={d} name="t1-hexcolor-B-2" setup="B" from={40} callouts={[{ at: 0.2, t: "\"Please run uv run pytest … before committing\"", c: "#F85149" }]} />),
         p(0.55, (d) => <S.SetupBars dur={d} title="Runs where Claude got the tests running" sub="it checked its own work before saying done" values={V} max={12} fmt={(n) => `${Math.round(n)}/12`} worst="B" best="C" />)],
  vo16: [p(1, (d) => <S.BigText dur={d} lines={["/init sees the repo.", "It can't see your machine."]} color={SETUP.B.color} />)],
  vo17: [p(1, (d) => <S.SetupBars dur={d} title="Average cost per task" sub="Sonnet 5.5 API pricing · 12 runs per setup" values={{ A: O.A.cost_usd, B: O.B.cost_usd, C: O.C.cost_usd }} fmt={cents} worst="B" best="C"
    note={{ B: `${pct(O.A.cost_usd, O.B.cost_usd)} vs no file`, C: `${pct(O.A.cost_usd, O.C.cost_usd)} vs no file` }} />)],
  vo18: [p(0.45, (d) => <S.SetupBars dur={d} title="Tokens before Claude does anything" sub="first request: system prompt + tools + CLAUDE.md" values={{ A: O.A.start_context, B: O.B.start_context, C: O.C.start_context }}
    fmt={(n) => `${Math.round(n).toLocaleString("en-US")}`} note={{ B: `+${Math.round(O.B.start_context - O.A.start_context).toLocaleString("en-US")}`, C: `+${Math.round(O.C.start_context - O.A.start_context)}` }} />),
         p(0.55, (d) => <S.SetupBars dur={d} title="Model calls per task" sub="fewer detours, fewer retries" values={{ A: O.A.api_calls, B: O.B.api_calls, C: O.C.api_calls }} fmt={(n) => n.toFixed(1)} best="C" />)],
  vo19: [p(1, (d) => <S.BigText dur={d} kicker="WHERE A CLAUDE.MD WINS" lines={["Not solving the task.", "Doing it your team's way."]} color={SETUP.C.color} />)],
  vo20: [p(1, (d) => <S.RulesBoard dur={d} />)],
  vo21: [p(1, (d) => <S.SetupBars dur={d} title="Runs that broke an existing test" sub="Click's full suite: 2,550 tests, run after every task" values={SF} max={12} fmt={(n) => `${Math.round(n)}/12`} best="C" />)],
  vo22: [p(1, (d) => <S.DiffFail dur={d} />)],
  vo23: [p(1, (d) => <S.DocsQuote dur={d} />)],
  vo24: [p(1, (d) => <S.Scoreboard dur={d} />)],
  vo25: [p(1, (d) => <S.Caveats dur={d} />)],
  vo26: [p(1, (d) => <S.CutInit dur={d} />)],
  vo27: [p(1, (d) => <S.KeepRules dur={d} />)],
  vo28: [p(1, (d) => <Checklist dur={d} title="Your CLAUDE.md checklist" fontSize={34} items={[
    { t: "Exact test/build commands that work on your machine", ok: true },
    { t: "House rules Claude can't see in the code", ok: true },
    { t: "Things Claude got wrong twice", ok: true },
    { t: "Architecture tours and folder trees", ok: false },
    { t: "Anything Claude can read from the code", ok: false },
    { t: "Generic advice (\"write clean code\")", ok: false },
    { t: "Over 200 lines", ok: "warn" }]} />)],
  vo29: [p(1, (d) => <S.EndCard dur={d} />)],
};

type VOt = { id: string; section: string; text: string; est_s: number; audio_s: number | null };
const MIN: Record<string, number> = { vo28: 9 };  // let the checklist breathe on screen
export const SHOTS = (vo as VOt[]).map((v) => {
  const base = (v.audio_s ?? v.est_s - 0.7) + 0.7;
  return { ...v, frames: Math.round(Math.max(base, MIN[v.id] ?? 0) * FPS) };
});
export const TOTAL = SHOTS.reduce((s, x) => s + x.frames, 0);

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: ramp(f, 0, 8) }}>{children}</AbsoluteFill>;
};

export const Main: React.FC<{ captions: boolean }> = ({ captions }) => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#0B0D12" }}>
      {SHOTS.map((s) => {
        const start = at;
        at += s.frames;
        const parts = VISUALS[s.id] ?? [];
        const wsum = parts.reduce((a, b) => a + b.w, 0) || 1;
        let pat = 0;
        return (
          <Sequence key={s.id} from={start} durationInFrames={s.frames} name={`${s.id} · ${s.section}`}>
            <Bg>
              {parts.map((pt, i) => {
                const len = i === parts.length - 1 ? s.frames - pat : Math.round((pt.w / wsum) * s.frames);
                const from = pat;
                pat += len;
                return (
                  <Sequence key={i} from={from} durationInFrames={len}>
                    <FadeIn>{pt.el(len)}</FadeIn>
                  </Sequence>
                );
              })}
              <SectionTag text={s.section} />
              {captions ? <Captions text={s.text} dur={s.frames} /> : null}
            </Bg>
            {s.audio_s ? <Audio src={staticFile(`vo/${s.id}.mp3`)} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
