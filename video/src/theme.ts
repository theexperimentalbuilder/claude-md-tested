import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export const INTER = loadInter("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#0B0D12",
  bg2: "#11141B",
  card: "#151922",
  card2: "#1B2030",
  border: "#262C38",
  text: "#E8EAF0",
  muted: "#8A93A6",
  dim: "#4A5263",
  on: "#E07B53", // accent (Claude orange)
  off: "#7C8BA3", // slate
  A: "#7C8BA3", // setup A: no CLAUDE.md (slate)
  B: "#E07B53", // setup B: /init file (orange)
  C: "#58A6FF", // setup C: minimal hand-written (blue)
  green: "#3FB950",
  red: "#F85149",
  yellow: "#E3B341",
  blue: "#58A6FF",
};

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const SETUP = {
  A: { name: "No CLAUDE.md", short: "No file", color: "#7C8BA3" },
  B: { name: "/init CLAUDE.md", short: "/init (48 lines)", color: "#E07B53" },
  C: { name: "Minimal CLAUDE.md", short: "Minimal (9 lines)", color: "#58A6FF" },
} as const;
export type SetupId = keyof typeof SETUP;
