"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { christmasTheme } from "@/lib/christmas";
import { useChristmasTheme } from "./christmas-theme-provider";

export type SparkleColor = "gold" | "champagne" | "white" | "red";

export type SparkleOptions = {
  count?: number;
  speed?: number;
  size?: number;
  life?: number;
  gravity?: number;
  colors?: SparkleColor[];
};

type SparkleApi = {
  burst: (x: number, y: number, options?: SparkleOptions) => void;
  trail: (x: number, y: number) => void;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  spin: number;
  sprite: HTMLCanvasElement;
};

const noop = () => undefined;
const fallback: SparkleApi = { burst: noop, trail: noop };
const SparkleContext = createContext<SparkleApi>(fallback);

const palette: Record<SparkleColor, string> = {
  gold: "230,193,90",
  champagne: "247,231,176",
  white: "255,255,255",
  red: "224,72,79",
};

function makeSparkSprite(color: SparkleColor) {
  const size = 36;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const half = size / 2;
  const rgb = palette[color];
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.22, `rgba(${rgb},0.95)`);
  gradient.addColorStop(0.6, `rgba(${rgb},0.28)`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  context.globalCompositeOperation = "lighter";
  context.strokeStyle = "rgba(255,255,255,0.55)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(half, 3);
  context.lineTo(half, size - 3);
  context.moveTo(3, half);
  context.lineTo(size - 3, half);
  context.stroke();

  return canvas;
}

export function useChristmasSparkles() {
  return useContext(SparkleContext);
}

export function ChristmasSparkleProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<SparkleApi>(fallback);
  const { reducedMotion } = useChristmasTheme();
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const sprites: Record<SparkleColor, HTMLCanvasElement> = {
      gold: makeSparkSprite("gold"),
      champagne: makeSparkSprite("champagne"),
      white: makeSparkSprite("white"),
      red: makeSparkSprite("red"),
    };

    const particles: Particle[] = [];
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let last = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      context.clearRect(0, 0, width, height);

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.life -= dt;

        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }

        particle.vy += particle.gravity * dt;
        particle.vx *= Math.max(0, 1 - 1.8 * dt);
        particle.vy *= Math.max(0, 1 - 0.9 * dt);
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.rotation += particle.spin * dt;

        const progress = particle.life / particle.maxLife;
        const alpha = Math.min(1, progress * 1.8);
        const drawSize = particle.size * (0.55 + progress * 0.65);

        context.save();
        context.globalAlpha = alpha;
        context.globalCompositeOperation = "lighter";
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.drawImage(
          particle.sprite,
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize,
        );
        context.restore();
      }

      if (particles.length === 0) {
        running = false;
        raf = 0;
        last = 0;
        return;
      }

      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const emit = (x: number, y: number, options: SparkleOptions = {}) => {
      if (reducedRef.current) return;

      const count = Math.max(1, options.count ?? 8);
      const speed = options.speed ?? 110;
      const size = options.size ?? 6;
      const life = options.life ?? 0.9;
      const gravity = options.gravity ?? 90;
      const colors = options.colors ?? (["gold", "champagne", "white"] as SparkleColor[]);
      const maxParticles = christmasTheme.sparkles.maxParticles;

      for (let index = 0; index < count; index += 1) {
        if (particles.length >= maxParticles) particles.shift();

        const angle = Math.random() * Math.PI * 2;
        const velocity = speed * (0.25 + Math.random() * 0.95);
        const lifetime = life * (0.65 + Math.random() * 0.6);
        const color = colors[Math.floor(Math.random() * colors.length)] ?? "gold";

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - speed * 0.2,
          size: size * (0.6 + Math.random() * 0.8),
          life: lifetime,
          maxLife: lifetime,
          gravity,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 4,
          sprite: sprites[color],
        });
      }

      start();
    };

    apiRef.current = {
      burst: (x, y, options) => emit(x, y, options),
      trail: (x, y) =>
        emit(x, y, {
          count: 1,
          speed: 26,
          size: 3.2,
          life: 0.55,
          gravity: -14,
          colors: ["gold", "champagne", "white"],
        }),
    };

    resize();

    const onResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      resize();
    };

    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) window.cancelAnimationFrame(raf);
      particles.length = 0;
      apiRef.current = fallback;
      context.clearRect(0, 0, width, height);
    };
  }, []);

  const api = useMemo<SparkleApi>(
    () => ({
      burst: (x, y, options) => apiRef.current.burst(x, y, options),
      trail: (x, y) => apiRef.current.trail(x, y),
    }),
    [],
  );

  return (
    <SparkleContext.Provider value={api}>
      <canvas ref={canvasRef} className="christmas-sparkles" aria-hidden="true" />
      {children}
    </SparkleContext.Provider>
  );
}
