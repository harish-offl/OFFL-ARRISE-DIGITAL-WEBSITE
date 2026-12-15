"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { christmasTheme } from "@/lib/christmas";
import { useChristmasTheme } from "./christmas-theme-provider";
import { useChristmasSparkles } from "./christmas-sparkle-effect";

type StarHue = "gold" | "champagne" | "white" | "red";

type Star = {
  id: number;
  x: number;
  y: number;
  size: number;
  hue: StarHue;
  floatDuration: number;
  floatDelay: number;
  twinkleDuration: number;
  twinkleDelay: number;
  rotate: number;
};

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function position() {
  const edge = Math.random() < 0.72;

  if (edge) {
    if (Math.random() < 0.5) {
      return {
        x: Math.random() < 0.5 ? random(2, 16) : random(84, 98),
        y: random(6, 94),
      };
    }
    return {
      x: random(6, 94),
      y: Math.random() < 0.5 ? random(4, 18) : random(82, 96),
    };
  }

  return { x: random(8, 92), y: random(10, 90) };
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => {
    const roll = Math.random();
    const hue: StarHue =
      roll < 0.52 ? "gold" : roll < 0.78 ? "champagne" : roll < 0.94 ? "white" : "red";
    const spot = position();

    return {
      id: index,
      x: spot.x,
      y: spot.y,
      size:
        hue === "red"
          ? random(8, 12)
          : hue === "white"
            ? random(6, 11)
            : random(7, 14),
      hue,
      floatDuration: random(9, 18),
      floatDelay: -random(0, 12),
      twinkleDuration: random(3.5, 7),
      twinkleDelay: -random(0, 6),
      rotate: random(-14, 14),
    };
  });
}

export function InteractiveStarField() {
  const { enabled, reducedMotion, isTouch, tier, lowPower } = useChristmasTheme();
  const { burst } = useChristmasSparkles();
  const [stars, setStars] = useState<Star[]>([]);
  const refs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (!enabled) {
      setStars([]);
      return;
    }

    const base = christmasTheme.stars.count[tier];
    setStars(createStars(Math.max(4, Math.round(base * (lowPower ? 0.65 : 1)))));
  }, [enabled, tier, lowPower]);

  useEffect(() => {
    if (!enabled || reducedMotion || isTouch || stars.length === 0) return;

    let raf = 0;
    let pending = false;
    let pointerX = -9999;
    let pointerY = -9999;

    const updateProximity = () => {
      pending = false;
      const radius = christmasTheme.stars.proximityRadius;

      for (const element of refs.current) {
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.hypot(pointerX - centerX, pointerY - centerY);
        const proximity = distance < radius ? 1 - distance / radius : 0;
        element.style.setProperty("--p", proximity.toFixed(3));
      }
    };

    const schedule = () => {
      if (pending) return;
      pending = true;
      raf = window.requestAnimationFrame(updateProximity);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      schedule();
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      schedule();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      let nearest: { x: number; y: number; distance: number } | null = null;

      for (const element of refs.current) {
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);

        if (!nearest || distance < nearest.distance) {
          nearest = { x: centerX, y: centerY, distance };
        }
      }

      if (nearest && nearest.distance <= christmasTheme.stars.clickRadius) {
        burst(nearest.x, nearest.y, {
          count: 9,
          speed: 120,
          size: 6,
          life: 0.85,
          gravity: 130,
          colors: ["gold", "champagne", "white", "red"],
        });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);

      for (const element of refs.current) {
        element?.style.removeProperty("--p");
      }
    };
  }, [enabled, reducedMotion, isTouch, stars.length, burst]);

  if (stars.length === 0) return null;

  return (
    <div className="christmas-star-field" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={star.id}
          ref={(element) => {
            refs.current[index] = element;
          }}
          className={`christmas-star christmas-star--${star.hue}`}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              "--xmas-star-size": `${star.size}px`,
              "--xmas-star-float-duration": `${star.floatDuration}s`,
              "--xmas-star-float-delay": `${star.floatDelay}s`,
              "--xmas-star-twinkle-duration": `${star.twinkleDuration}s`,
              "--xmas-star-twinkle-delay": `${star.twinkleDelay}s`,
              "--xmas-star-rotate": `${star.rotate}deg`,
            } as CSSProperties
          }
        >
          <span className="christmas-star__halo" />
          <span className="christmas-star__core" />
        </span>
      ))}
    </div>
  );
}
