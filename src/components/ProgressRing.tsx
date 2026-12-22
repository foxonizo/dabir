import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface ProgressRingProps {
  /** 0…1 */
  progress: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}

/**
 * Apple-Watch-style minimal ring. Smoothly springs to its new value
 * whenever a task is completed.
 */
export function ProgressRing({
  progress,
  size = 40,
  stroke = 3.5,
  children,
}: ProgressRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-hairline-strong"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-accent"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - p) }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </svg>
      {children && (
        <span className="absolute inset-0 grid place-items-center">{children}</span>
      )}
    </div>
  );
}
