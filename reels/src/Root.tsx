import { Composition } from "remotion";
import { MotivationReel } from "./MotivationReel";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config";
import { StickmanLesson } from "./stickman/StickmanLesson";
import { TOTAL as STICKMAN_FRAMES } from "./stickman/config";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MotivationReel"
      component={MotivationReel}
      durationInFrames={TOTAL_FRAMES} // 15 s × 30 fps = 450
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="StickmanLesson"
      component={StickmanLesson}
      durationInFrames={STICKMAN_FRAMES} // 30 s × 30 fps = 900
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
