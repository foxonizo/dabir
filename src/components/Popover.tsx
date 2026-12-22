import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useClickOutside } from "./useClickOutside";

interface PopoverProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Positioning classes for the absolutely placed panel (e.g. "bottom-full mb-2 start-0"). */
  className?: string;
}

/**
 * A small floating panel — used by chip menus, settings and stats.
 * The parent supplies a `relative` anchor and positioning classes.
 */
export function Popover({ open, onClose, children, className = "" }: PopoverProps) {
  const ref = useClickOutside<HTMLDivElement>(onClose, open);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.95, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 5 }}
          transition={{ type: "spring", stiffness: 480, damping: 34 }}
          className={`absolute z-50 rounded-2xl border border-hairline bg-card p-1.5 shadow-soft ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
