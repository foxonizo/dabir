import { Droppable } from "@hello-pangea/dnd";
import { AnimatePresence, motion } from "framer-motion";
import type { Task } from "../types";
import { TaskRow } from "./TaskRow";

interface TaskListProps {
  droppableId: string;
  tasks: Task[];
  /** Small group heading, e.g. "Overdue" or "Wednesday · December 24". */
  title?: string;
  titleClassName?: string;
  showList?: boolean;
  dimmed?: boolean;
}

/** A reorderable group of task rows. */
export function TaskList({
  droppableId,
  tasks,
  title,
  titleClassName = "text-ink-faint",
  showList = false,
  dimmed = false,
}: TaskListProps) {
  if (tasks.length === 0) return null;

  return (
    <section className="mb-1">
      {title && (
        <h3
          className={`px-3 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-wider ${titleClassName}`}
          dir="auto"
        >
          {title}
        </h3>
      )}
      <Droppable droppableId={droppableId}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            <AnimatePresence initial={false}>
              {tasks.map((task, i) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 12, transition: { duration: 0.18 } }}
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                >
                  <TaskRow
                    task={task}
                    index={i}
                    showList={showList}
                    dimmed={dimmed || !!task.completedAt}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  );
}
