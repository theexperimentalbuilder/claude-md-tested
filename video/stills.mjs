// Renders one still per shot part (midpoint) for review: node stills.mjs [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const vo = JSON.parse(fs.readFileSync("src/vo.json", "utf8"));
const parts = JSON.parse(fs.readFileSync("parts.json", "utf8")); // {vo01:[0.3,0.4,0.3],...}
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const comp = await selectComposition({ serveUrl, id: "Main", inputProps: { captions: true } });
fs.mkdirSync("out/stills", { recursive: true });
let at = 0;
const jobs = [];
for (const v of vo) {
  const MIN = { vo28: 9 };
  const frames = Math.round(Math.max((v.audio_s ?? v.est_s - 0.7) + 0.7, MIN[v.id] ?? 0) * 30);
  const ws = parts[v.id] || [1]; const tot = ws.reduce((a, b) => a + b, 0);
  let p = 0;
  ws.forEach((w, i) => { const len = Math.round((w / tot) * frames); jobs.push([`${v.id}-${i}`, at + p + Math.round(len * 0.8)]); p += len; });
  at += frames;
}
const only = process.argv[2] ? process.argv[2].split(",") : null;
for (const [name, frame] of jobs) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  await renderStill({ composition: comp, serveUrl, output: `out/stills/${name}.jpg`, frame, imageFormat: "jpeg", scale: 0.5, inputProps: { captions: true } });
  console.log(name, frame);
}
