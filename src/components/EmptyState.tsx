import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Calm, spacious empty state. */
export function EmptyState({
  icon,
  title,
  sub,
}: {
  icon: ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center gap-2 px-6 py-24 text-center"
    >
      <div className="grid h-12 w-12 place-items-center rounded-2xl border border-hairline bg-card text-ink-faint shadow-soft">
        {icon}
      </div>
      <div className="mt-2 text-[15px] font-bold text-ink" dir="auto">
        {title}
      </div>
      <div className="max-w-[300px] text-[12.5px] leading-relaxed text-ink-faint" dir="auto">
        {sub}
      </div>
    </motion.div>
  );
}
