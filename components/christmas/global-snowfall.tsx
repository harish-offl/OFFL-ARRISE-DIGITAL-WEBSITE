"use client";

import { useEffect, useRef } from "react";
import { christmasTheme } from "@/lib/christmas";
import { useChristmasTheme } from "./christmas-theme-provider";

type SnowLayer = 0 | 1 | 2;

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  rotation: number;
  spin: number;
  sprite: HTMLCanvasElement;
};

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeDotSprite(core: string, edge: string) {
  const size = 24;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const half = size / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255,255,255,0.98)");
  gradient.addColorStop(0.32, `rgba(${core},0.82)`);
  gradient.addColorStop(0.68, `rgba(${edge},0.32)`);
  gradient.addColorStop(1, `rgba(${edge},0)`);

  context.fillStyle = gradient;
  context.beginPath();
  context.arc(half, half, half, 0, Math.PI * 2);
  context.fill();

  return canvas;
}

function makeFlakeSprite() {
  const size = 52;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const half = size / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.34, "rgba(240,248,255,0.6)");
  gradient.addColorStop(0.72, "rgba(178,206,230,0.2)");
  gradient.addColorStop(1, "rgba(178,206,230,0)");

  context.fillStyle = gradient;
  context.beginPath();
  context.arc(half, half, half, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(255,255,255,0.72)";
  context.lineWidth = Math.max(1, size * 0.026);
  context.lineCap = "round";

  for (let index = 0; index < 6; index += 1) {
    context.save();
    context.translate(half, half);
    context.rotate((Math.PI / 3) * index);
    const length = half * 0.62;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -length);
    context.stroke();
    context.beginPath();
    context.moveTo(0, -length * 0.58);
    context.lineTo(length * 0.2, -length * 0.78);
    context.stroke();
    context.beginPath();
    context.moveTo(0, -length * 0.58);
    context.lineTo(-length * 0.2, -length * 0.78);
    context.stroke();
    context.restore();
  }

  return canvas;
}

export function GlobalSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { enabled, reducedMotion, tier, lowPower } = useChristmasTheme();

  useEffect(() => {
    if (!enabled || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const sprites = {
      small: makeDotSprite("236,246,255", "176,205,232"),
      medium: makeDotSprite("245,250,255", "168,200,228"),
      large: makeFlakeSprite(),
      gold: makeDotSprite("230,193,90", "214,170,64"),
    };

    let dpr = Math.min(window.devicePixelRatio || 1, christmasTheme.snowfall.maxDpr);
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let resizeFrame = 0;

    const baseCount = christmasTheme.snowfall.density[tier];
    const count = Math.max(10, Math.round(baseCount * (lowPower ? 0.62 : 1)));

    const createFlake = (): Flake => {
      const layerRoll = Math.random();
      const layer: SnowLayer = layerRoll < 0.58 ? 0 : layerRoll < 0.88 ? 1 : 2;
      const isGold = Math.random() < christmasTheme.snowfall.goldChance;

      if (layer === 0) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: random(0.5, 1.1),
          speed: random(10, 24),
          drift: random(-5, 5),
          sway: random(4, 12),
          swaySpeed: random(0.4, 0.9),
          phase: Math.random() * Math.PI * 2,
          alpha: random(0.35, 0.65),
          rotation: 0,
          spin: 0,
          sprite: isGold ? sprites.gold : sprites.small,
        };
      }

      if (layer === 1) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: random(1.2, 2.2),
          speed: random(20, 40),
          drift: random(-8, 8),
          sway: random(8, 20),
          swaySpeed: random(0.3, 0.8),
          phase: Math.random() * Math.PI * 2,
          alpha: random(0.3, 0.6),
          rotation: Math.random() * Math.PI * 2,
          spin: random(-0.4, 0.4),
          sprite: isGold ? sprites.gold : sprites.medium,
        };
      }

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: random(2.4, 3.8),
        speed: random(34, 62),
        drift: random(-12, 12),
        sway: random(14, 28),
        swaySpeed: random(0.2, 0.6),
        phase: Math.random() * Math.PI * 2,
        alpha: random(0.18, 0.4),
        rotation: Math.random() * Math.PI * 2,
        spin: random(-0.22, 0.22),
        sprite: isGold ? sprites.gold : sprites.large,
      };
    };

    const createFlakes = () => Array.from({ length: count }, createFlake);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = createFlakes();
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      context.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.phase += flake.swaySpeed * dt;
        flake.x += (flake.drift + Math.cos(flake.phase) * flake.sway) * dt;
        flake.y += flake.speed * dt;
        flake.rotation += flake.spin * dt;

        const buffer = flake.radius * 12;

        if (flake.y - buffer > height) {
          flake.y = -buffer - Math.random() * 40;
          flake.x = Math.random() * width;
        }

        if (flake.x < -buffer) {
          flake.x = width + buffer;
        } else if (flake.x > width + buffer) {
          flake.x = -buffer;
        }

        const drawSize = flake.radius * (flake.sprite === sprites.large ? 11 : 9);

        context.globalAlpha = flake.alpha;
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.rotation);
        context.drawImage(
          flake.sprite,
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize,
        );
        context.restore();
      }

      context.globalAlpha = 1;
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      last = 0;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        dpr = Math.min(window.devicePixelRatio || 1, christmasTheme.snowfall.maxDpr);
        resize();
      });
    };

    resize();
    start();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      stop();
      window.cancelAnimationFrame(resizeFrame);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      context.clearRect(0, 0, width, height);
    };
  }, [enabled, reducedMotion, tier, lowPower]);

  return <canvas ref={canvasRef} className="christmas-snowfall" aria-hidden="true" />;
}
