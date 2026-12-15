"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { christmasTheme, christmasEase } from "@/lib/christmas";
import { useChristmasTheme } from "./christmas-theme-provider";
import { useChristmasSparkles } from "./christmas-sparkle-effect";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { reducedMotion } = useChristmasTheme();
  const { burst } = useChristmasSparkles();
  const firstRender = useRef(true);
  const [navigated, setNavigated] = useState(false);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    setNavigated(true);

    if (reducedMotion) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    burst(width * 0.5, height * 0.16, {
      count: 7,
      speed: 78,
      size: 5.5,
      life: 0.95,
      gravity: 70,
      colors: ["gold", "champagne", "white"],
    });
    burst(width * 0.16, height * 0.28, {
      count: 4,
      speed: 55,
      size: 4.5,
      life: 0.8,
      gravity: 60,
      colors: ["gold", "champagne"],
    });
    burst(width * 0.84, height * 0.26, {
      count: 4,
      speed: 55,
      size: 4.5,
      life: 0.8,
      gravity: 60,
      colors: ["gold", "white"],
    });
  }, [pathname, reducedMotion, burst]);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          className="christmas-page"
          initial={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 16, scale: 0.997 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: -12,
                  scale: 0.997,
                  transition: {
                    duration: christmasTheme.transition.exitDuration,
                    ease: christmasEase,
                  },
                }
          }
          transition={{
            duration: reducedMotion ? 0.01 : christmasTheme.transition.enterDuration,
            ease: christmasEase,
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {navigated && !reducedMotion && (
          <motion.div
            key={pathname}
            aria-hidden="true"
            className="christmas-transition-glow"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.16, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.72, times: [0, 0.32, 1], ease: "easeInOut" }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
