import { Composition } from "remotion";
import { MotivationReel } from "./MotivationReel";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config";
import { Episode, episodeFrames } from "./stickman/episode";
import { ISLOM_01, LESSON } from "./stickman/episodes";
import { StickmanEpisode } from "./stickman/StickmanEpisode";

// Yangi qism qoʻshish: episodes.ts da Episode yozing va shu roʻyxatga qoʻshing
const EPISODES: [string, Episode][] = [
  ["StickmanLesson", LESSON], // 30 s, motivatsion
  ["Islom01", ISLOM_01], // ~40 s, "Qiyinchilik bilan birga osonlik bor"
];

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
    {EPISODES.map(([id, ep]) => (
      <Composition
        key={id}
        id={id}
        component={StickmanEpisode}
        defaultProps={{ ep }}
        durationInFrames={episodeFrames(ep, 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
