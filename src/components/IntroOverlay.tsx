import { useEffect, useState } from "react";
import { ClaudeCodeLogo } from "./claude-code-logo";

export function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 400);
    const fadeTimer = setTimeout(() => setFading(true), 2000);
    const doneTimer = setTimeout(() => {
      setVisible(false);
      onDone();
    }, 2800);
    return () => {
      clearInterval(dotsInterval);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
      style={{ opacity: fading ? 0 : 1, transition: "opacity 0.8s ease-out" }}
    >
      <ClaudeCodeLogo className="size-32" />

      <p className="text-muted-foreground text-xl font-medium tracking-wide text-center relative">
        Claude is cooking
        <span className="inline-block w-8 text-left text-orange-500 absolute right-0 translate-x-full">
          {dots}
        </span>
      </p>

      <div className="mt-8 flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-1 w-1 rounded-full bg-orange-500/40"
            style={{
              animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}
