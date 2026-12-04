import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Thumb1, Thumb2, Thumb3 } from "./thumbs";
import { ThumbA, ThumbB, ThumbC } from "./thumbs2";
import { Short, shortFrames } from "./Short";
import { SHORTS } from "./shorts";
import { Main, TOTAL } from "./Main";
import { FPS, H, W } from "./theme";

const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ captions: true }} />
    <Still id="Thumb1" component={Thumb1} width={1280} height={720} />
    <Still id="Thumb2" component={Thumb2} width={1280} height={720} />
    <Still id="Thumb3" component={Thumb3} width={1280} height={720} />
    {SHORTS.map((s) => (
      <Composition key={s.id} id={s.id} component={Short} durationInFrames={shortFrames(s.ids)} fps={FPS} width={1080} height={1920}
        defaultProps={{ ids: s.ids, title: s.title, kicker: s.kicker }} />
    ))}
    <Still id="ThumbA" component={ThumbA} width={1280} height={720} />
    <Still id="ThumbB" component={ThumbB} width={1280} height={720} />
    <Still id="ThumbC" component={ThumbC} width={1280} height={720} />
  </>
);

registerRoot(Root);
