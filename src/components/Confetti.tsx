import { motion } from "framer-motion";
import { useMemo } from "react";

const CONFETTI_COLORS = [
  "var(--accent, #007aff)",
  "#34c759",
  "#ff9500",
  "#af52de",
  "#ff2d55",
  "#5ac8fa",
];

interface ConfettiProps {
  /** Called when the burst has finished, so the parent can unmount us. */
  onDone: () => void;
}

interface Particle {
  dx: number;
  dy: number;
  size: number;
  color: string;
  duration: number;
  rotate: number;
}

/**
 * A tiny celebratory burst — 14 soft particles fanning out from the
 * checkbox, gone in under a second. Never blocks interaction.
 */
export function Confetti({ onDone }: ConfettiProps) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.6;
        const dist = 22 + Math.random() * 26;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 6,
          size: 3 + Math.random() * 3,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          duration: 0.5 + Math.random() * 0.35,
          rotate: (Math.random() - 0.5) * 180,
        };
      }),
    [],
  );

  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-1/2 start-1/2 block rounded-full"
          style={{ width: p.size, height: p.size, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: p.dx,
            y: p.dy + 14,
            opacity: 0,
            scale: 0.3,
            rotate: p.rotate,
          }}
          transition={{ duration: p.duration, ease: "easeOut" }}
          onAnimationComplete={i === 0 ? onDone : undefined}
        />
      ))}
    </span>
  );
}
