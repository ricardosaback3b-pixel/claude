import React from "react";
import { Composition } from "remotion";
import { Relogio } from "./Video";
import { Mascote } from "./Mascote";
export const Root: React.FC = () => (
  <>
  <Composition id="Mascote" component={Mascote} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Relogio" component={Relogio} durationInFrames={1622} fps={30} width={1080} height={1920} />
  </>
);
