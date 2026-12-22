import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Confetti } from "./Confetti";

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  /** "md" for task rows, "sm" for subtasks / note to-dos. */
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

/**
 * The satisfying checkbox — a crisp spring pop, an animated check stroke
 * and a whisper of confetti when it snaps to done.
 */
export function Checkbox({
  checked,
  onToggle,
  size = "md",
  className = "",
  label,
}: CheckboxProps) {
  const [burst, setBurst] = useState(0);
  const prev = useRef(checked);

  useEffect(() => {
    if (!prev.current && checked) setBurst(Date.now());
    prev.current = checked;
  }, [checked]);

  const box = size === "md" ? "w-[21px] h-[21px] rounded-[7px]" : "w-4 h-4 rounded-[5px]";
  const checkScale = size === "md" ? 11 : 8.5;

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      animate={{ scale: checked ? [1, 1.22, 1] : 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 16 }}
      className={`relative grid shrink-0 place-items-center transition-colors duration-150 ${box} ${
        checked
          ? "border border-accent bg-accent"
          : "border border-hairline-strong bg-transparent hover:border-accent"
      } ${className}`}
    >
      <svg
        width={checkScale}
        height={checkScale}
        viewBox="0 0 12 12"
        fill="none"
        className="overflow-visible"
      >
        <motion.path
          d="M1.5 6.5 4.5 9.5 10.5 2.5"
          stroke="#fff"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          style={{ pathLength: 0 }}
        />
      </svg>
      {burst > 0 && checked && <Confetti key={burst} onDone={() => setBurst(0)} />}
    </motion.button>
  );
}
