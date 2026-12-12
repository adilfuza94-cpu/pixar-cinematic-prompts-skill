import { Composition } from "remotion";
import { MotivationReel } from "./MotivationReel";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MotivationReel"
    component={MotivationReel}
    durationInFrames={TOTAL_FRAMES} // 15 s × 30 fps = 450
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
