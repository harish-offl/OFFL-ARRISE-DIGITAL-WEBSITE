"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { christmasTheme, getDensityTier, type DensityTier } from "@/lib/christmas";

type ChristmasContextValue = {
  enabled: boolean;
  reducedMotion: boolean;
  isTouch: boolean;
  tier: DensityTier;
  lowPower: boolean;
  ready: boolean;
};

const defaultValue: ChristmasContextValue = {
  enabled: christmasTheme.enabled,
  reducedMotion: false,
  isTouch: false,
  tier: "desktop",
  lowPower: false,
  ready: false,
};

const ChristmasContext = createContext<ChristmasContextValue>(defaultValue);

export function useChristmasTheme() {
  return useContext(ChristmasContext);
}

export function ChristmasThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ChristmasContextValue>(defaultValue);
  const frameRef = useRef(0);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const noHoverQuery = window.matchMedia("(hover: none)");
    const nav = navigator as Navigator & { deviceMemory?: number };

    const cores = nav.hardwareConcurrency;
    const memory = nav.deviceMemory;
    const lowPower =
      (typeof cores === "number" && cores > 0 && cores <= 4) ||
      (typeof memory === "number" && memory <= 4);

    const update = () => {
      frameRef.current = 0;
      setState({
        enabled: christmasTheme.enabled,
        reducedMotion: motionQuery.matches,
        isTouch: !finePointerQuery.matches || noHoverQuery.matches,
        tier: getDensityTier(window.innerWidth),
        lowPower,
        ready: true,
      });
    };

    const schedule = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("resize", schedule, { passive: true });
    motionQuery.addEventListener?.("change", schedule);
    finePointerQuery.addEventListener?.("change", schedule);
    noHoverQuery.addEventListener?.("change", schedule);

    document.documentElement.classList.add("christmas-theme");
    document.documentElement.dataset.christmas = "on";

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", schedule);
      motionQuery.removeEventListener?.("change", schedule);
      finePointerQuery.removeEventListener?.("change", schedule);
      noHoverQuery.removeEventListener?.("change", schedule);
    };
  }, []);

  return <ChristmasContext.Provider value={state}>{children}</ChristmasContext.Provider>;
}
