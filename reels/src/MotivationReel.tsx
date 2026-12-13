import { AbsoluteFill, Series } from "remotion";
import { SCENES, sceneFrames } from "./config";
import { SceneView } from "./SceneView";

export const MotivationReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Series>
      {SCENES.map((scene, i) => (
        <Series.Sequence key={i} durationInFrames={sceneFrames(scene)}>
          <SceneView scene={scene} isLast={i === SCENES.length - 1} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
