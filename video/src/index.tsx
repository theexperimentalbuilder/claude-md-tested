import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Thumb1, Thumb2, Thumb3 } from "./thumbs";
import { Main, TOTAL } from "./Main";
import { FPS, H, W } from "./theme";

const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ captions: true }} />
    <Still id="Thumb1" component={Thumb1} width={1280} height={720} />
    <Still id="Thumb2" component={Thumb2} width={1280} height={720} />
    <Still id="Thumb3" component={Thumb3} width={1280} height={720} />
  </>
);

registerRoot(Root);
