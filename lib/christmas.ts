export type DensityTier = "mobile" | "tablet" | "desktop";

export const christmasEase = [0.16, 1, 0.3, 1] as const;

export const christmasTheme = {
  enabled: true,
  colors: {
    forest: "#0b2e21",
    evergreen: "#103a2a",
    pine: "#1d4d38",
    gold: "#e6c15a",
    goldSoft: "#f0cf6d",
    champagne: "#f7e7b0",
    red: "#b3232b",
    redSoft: "#e0484f",
    snow: "#ffffff",
    frost: "#cfe0ee",
  },
  snowfall: {
    density: {
      mobile: 26,
      tablet: 48,
      desktop: 88,
    } satisfies Record<DensityTier, number>,
    maxDpr: 2,
    goldChance: 0.06,
  },
  stars: {
    count: {
      mobile: 6,
      tablet: 10,
      desktop: 14,
    } satisfies Record<DensityTier, number>,
    proximityRadius: 150,
    clickRadius: 72,
  },
  cursorTrail: {
    minDistance: 28,
    minInterval: 45,
  },
  sparkles: {
    maxParticles: 90,
  },
  transition: {
    exitDuration: 0.26,
    enterDuration: 0.52,
    ease: christmasEase,
  },
} as const;

export function getDensityTier(width: number): DensityTier {
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}
