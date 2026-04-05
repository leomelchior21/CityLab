import { HandLandmarkPoint } from "@/types/citylab";
import { cn } from "@/lib/utils";

const connections = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [0, 9, 10, 11, 12],
  [0, 13, 14, 15, 16],
  [0, 17, 18, 19, 20],
];

function mirrorX(value: number) {
  return (1 - value) * 100;
}

type HandLandmarksOverlayProps = {
  landmarks: HandLandmarkPoint[];
  status: string;
  className?: string;
  mode?: "card" | "full";
};

export function HandLandmarksOverlay({
  landmarks,
  status,
  className,
  mode = "card",
}: HandLandmarksOverlayProps) {
  if (mode === "full") {
    return (
      <div className={cn("pointer-events-none absolute inset-0", className)}>
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {connections.map((chain, chainIndex) => (
            <polyline
              key={chainIndex}
              fill="none"
              stroke="rgba(160,228,255,0.14)"
              strokeWidth="0.35"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={chain
                .map((pointIndex) => {
                  const point = landmarks[pointIndex];
                  if (!point) {
                    return "0,0";
                  }

                  return `${mirrorX(point.x)},${point.y * 100}`;
                })
                .join(" ")}
            />
          ))}
          {landmarks.map((point, index) => (
            <circle
              key={index}
              cx={mirrorX(point.x)}
              cy={point.y * 100}
              r={index === 8 || index === 4 ? 0.55 : 0.38}
              fill={index === 8 || index === 4 ? "rgba(255,255,255,0.32)" : "rgba(160,228,255,0.18)"}
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "pointer-events-none w-[128px] rounded-[24px] border border-white/10 bg-slate-950/55 p-3 backdrop-blur-md",
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-white/46">
        <span>Hand</span>
        <span>{status}</span>
      </div>
      <svg viewBox="0 0 100 100" className="h-24 w-full">
        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          rx="18"
          fill="rgba(255,255,255,0.02)"
          stroke="rgba(255,255,255,0.06)"
        />
        {connections.map((chain, chainIndex) => (
          <polyline
            key={chainIndex}
            fill="none"
            stroke="rgba(125, 224, 255, 0.85)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={chain
              .map((pointIndex) => {
                const point = landmarks[pointIndex];
                if (!point) {
                  return "0,0";
                }

                return `${mirrorX(point.x)},${point.y * 100}`;
              })
              .join(" ")}
          />
        ))}
        {landmarks.map((point, index) => (
          <circle
            key={index}
            cx={mirrorX(point.x)}
            cy={point.y * 100}
            r={index === 8 || index === 4 ? 2.5 : 1.6}
            fill={index === 8 || index === 4 ? "#ffffff" : "#7de0ff"}
          />
        ))}
      </svg>
    </div>
  );
}
