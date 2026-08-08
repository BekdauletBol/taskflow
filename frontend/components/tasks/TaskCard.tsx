"use client";

import { Badge } from "@/components/ui/Badge";
import { PRIORITY_COLORS, PRIORITY_LABELS, formatDate } from "@/lib/utils";
import type { Task } from "@/lib/types";
import { Calendar, AlertCircle } from "lucide-react";

interface Props {
  task: Task;
  onClick?: () => void;
}

export default function TaskCard({ task, onClick }: Props) {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done";

  return (
    <div className="kanban-card" onClick={onClick}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-slate-200 leading-snug line-clamp-2 flex-1">{task.title}</p>
        {isOverdue && <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />}
      </div>

      {task.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between gap-2">
        <Badge className={PRIORITY_COLORS[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
        {task.due_date && (
          <span className={`flex items-center gap-1 text-xs ${isOverdue ? "text-red-400" : "text-slate-500"}`}>
            <Calendar size={11} />
            {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
}
