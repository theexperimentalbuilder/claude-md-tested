import React from "react";
import { Composition, registerRoot } from "remotion";
import { Main, TOTAL } from "./Main";
import { FPS, H, W } from "./theme";

const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ captions: true }} />
  </>
);

registerRoot(Root);
