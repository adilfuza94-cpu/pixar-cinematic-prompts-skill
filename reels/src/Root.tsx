import { Composition } from "remotion";
import { MotivationReel } from "./MotivationReel";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config";
import { episodeFrames } from "./stickman/episode";
import { EPISODES } from "./stickman/episodes";
import { StickmanEpisode } from "./stickman/StickmanEpisode";

// Yangi qism qoʻshish: src/stickman/episodes.ts da Episode yozing va EPISODES roʻyxatiga qoʻshing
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
    {Object.entries(EPISODES).map(([id, ep]) => (
      <Composition
        key={id}
        id={id}
        component={StickmanEpisode}
        defaultProps={{ id }}
        durationInFrames={episodeFrames(ep, 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
