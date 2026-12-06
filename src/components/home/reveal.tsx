"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the animation starts. */
  delay?: number;
  /** Distance in pixels the content travels up into place. */
  distance?: number;
};

/**
 * A small Motion wrapper for scroll-triggered entrances. It is a Client
 * Component so Server Components can stay server-rendered and simply pass
 * their markup as children.
 */
export function Reveal({ children, className, delay = 0, distance = 22 }: RevealProps) {
  const reduceMotion = useReducedMotion();

  // Keep the rendered tree the same on the server and the client. The server
  // cannot know the OS motion preference, so swapping elements after hydration
  // would mismatch; `useReducedMotion` only shortens the transition instead.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
