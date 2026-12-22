import { AnimatePresence, motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type PopoverPlacement = "down-start" | "down-end" | "up-start";

interface PopoverProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Visual classes only (width, padding, max-height, overflow). */
  className?: string;
  /**
   * down-start: below the anchor, aligned to the inline-start edge.
   * down-end:   below the anchor, aligned to the inline-end edge.
   * up-start:   above the anchor (sidebar bottom bar), inset 10px from start.
   */
  placement?: PopoverPlacement;
}

/**
 * A floating panel rendered in a portal with fixed positioning. Being
 * outside the (transformed, draggable) task rows and scroll containers
 * means it can never be clipped or painted over by neighboring rows,
 * and it flips/clamps itself to stay inside the window.
 *
 * The anchor is the Popover's parent element (a `relative` wrapper).
 */
export function Popover({
  open,
  onClose,
  children,
  className = "",
  placement = "down-start",
}: PopoverProps) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: -9999, left: -9999 });
  const [ready, setReady] = useState(false);

  const place = useCallback(() => {
    const anchor = markerRef.current?.parentElement;
    const panel = panelRef.current;
    if (!anchor || !panel) return;
    const a = anchor.getBoundingClientRect();
    // Use the layout size, not getBoundingClientRect — the entry spring
    // animation starts scaled at 0.95 which would skew the positioning.
    const pw = panel.offsetWidth;
    const ph = panel.offsetHeight;
    const isRtl =
      getComputedStyle(document.documentElement).direction === "rtl";
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;

    let left: number;
    let top: number;

    if (placement === "up-start") {
      const inset = 10;
      left = isRtl ? a.right - inset - pw : a.left + inset;
      top = a.top - 8 - ph;
      if (top < 8) top = 8;
    } else {
      const alignEnd = placement === "down-end";
      if (isRtl) {
        left = alignEnd ? a.left : a.right - pw;
      } else {
        left = alignEnd ? a.right - pw : a.left;
      }
      top = a.bottom + gap;
      // Flip above the anchor when there isn't room below.
      if (top + ph > vh - 8) top = a.top - gap - ph;
      if (top < 8) top = 8;
    }

    left = Math.min(Math.max(8, left), Math.max(8, vw - pw - 8));
    setPos((prev) =>
      prev.top === top && prev.left === left ? prev : { top, left },
    );
    setReady(true);
  }, [placement]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    const panel = panelRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && panel
        ? new ResizeObserver(() => place())
        : null;
    if (panel && observer) observer.observe(panel);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      observer?.disconnect();
    };
  }, [open, place]);

  /* Close on an outside press or Escape. Presses on the anchor wrapper
   * are left to the trigger button's own toggle handler. */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (markerRef.current?.parentElement?.contains(target)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <>
      <span ref={markerRef} className="hidden" aria-hidden />
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                initial={{ opacity: 0, scale: 0.95, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 5 }}
                transition={{ type: "spring", stiffness: 480, damping: 34 }}
                style={{
                  position: "fixed",
                  top: pos.top,
                  left: pos.left,
                  visibility: ready ? "visible" : "hidden",
                }}
                className={`z-[80] rounded-2xl border border-hairline bg-card shadow-soft ${className}`}
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
