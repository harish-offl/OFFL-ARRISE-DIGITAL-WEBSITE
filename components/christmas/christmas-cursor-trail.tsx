"use client";

import { useEffect } from "react";
import { christmasTheme } from "@/lib/christmas";
import { useChristmasTheme } from "./christmas-theme-provider";
import { useChristmasSparkles } from "./christmas-sparkle-effect";

export function ChristmasCursorTrail() {
  const { enabled, reducedMotion, isTouch } = useChristmasTheme();
  const { trail } = useChristmasSparkles();

  useEffect(() => {
    if (!enabled || reducedMotion || isTouch) return;

    const { minDistance, minInterval } = christmasTheme.cursorTrail;
    let lastX = -9999;
    let lastY = -9999;
    let lastTime = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      const now = performance.now();
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;

      if (now - lastTime < minInterval && dx * dx + dy * dy < minDistance * minDistance) {
        return;
      }

      lastX = event.clientX;
      lastY = event.clientY;
      lastTime = now;
      trail(event.clientX, event.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [enabled, reducedMotion, isTouch, trail]);

  return null;
}
