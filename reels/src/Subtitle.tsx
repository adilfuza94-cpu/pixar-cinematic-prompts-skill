import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Soʻzma-soʻz chiqadigan subtitr (ekranning pastki qismida).
// Har bir soʻz ovozda aytilgan paytda paydo boʻladi va sariq bilan belgilanadi.
export const Subtitle: React.FC<{ words: { word: string; at: number }[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        bottom: 300,
        left: 80,
        right: 80,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "10px 18px",
      }}
    >
      {words.map(({ word, at }, i) => {
        const start = Math.round(at * fps);
        const next = i + 1 < words.length ? Math.round(words[i + 1].at * fps) : start + 18;
        const pop = spring({ frame: frame - start, fps, config: { damping: 14, mass: 0.6 } });
        const isActive = frame >= start && frame < next;
        return (
          <span
            key={i}
            style={{
              fontFamily: "Inter, 'Segoe UI', Arial, sans-serif",
              fontSize: 54,
              fontWeight: 800,
              padding: "8px 20px",
              borderRadius: 16,
              color: isActive ? "#111" : "#fff",
              background: isActive ? "#ffe14d" : "rgba(0,0,0,0.45)",
              opacity: interpolate(pop, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px) scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
