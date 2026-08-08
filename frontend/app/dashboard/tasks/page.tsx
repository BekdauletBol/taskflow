"use client";

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import TaskForm from "@/components/tasks/TaskForm";
import TaskDetail from "@/components/tasks/TaskDetail";
import { Badge } from "@/components/ui/Badge";
import { STATUS_COLORS, STATUS_LABELS, PRIORITY_COLORS, PRIORITY_LABELS } from "@/lib/utils";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import { Plus, Filter, CheckSquare, Loader2 } from "lucide-react";

export default function TasksPage() {
  const { data: projects } = useProjects();
  const [filters, setFilters] = useState<{ project_id?: string; status?: TaskStatus; priority?: TaskPriority }>({});
  const { data: tasks, isLoading } = useTasks(filters);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Task | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Tasks</h1>
          <p className="text-slate-400 text-sm mt-1">{tasks?.length ?? 0} tasks</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Filter size={14} className="text-slate-500" />
        <select
          className="form-select w-auto"
          value={filters.project_id || ""}
          onChange={(e) => setFilters({ ...filters, project_id: e.target.value || undefined })}
        >
          <option value="">All Projects</option>
          {projects?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <select
          className="form-select w-auto"
          value={filters.status || ""}
          onChange={(e) => setFilters({ ...filters, status: (e.target.value as TaskStatus) || undefined })}
        >
          <option value="">All Statuses</option>
          {(["todo","in_progress","in_review","done"] as TaskStatus[]).map(s => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>

        <select
          className="form-select w-auto"
          value={filters.priority || ""}
          onChange={(e) => setFilters({ ...filters, priority: (e.target.value as TaskPriority) || undefined })}
        >
          <option value="">All Priorities</option>
          {(["low","medium","high","critical"] as TaskPriority[]).map(p => (
            <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
          ))}
        </select>
      </div>

      {/* Task list */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-400" size={28} />
        </div>
      )}

      {!isLoading && (!tasks || tasks.length === 0) && (
        <div className="flex flex-col items-center justify-center py-24 glass rounded-2xl">
          <CheckSquare size={48} className="text-slate-600 mb-4" />
          <h3 className="text-lg font-semibold text-slate-400 mb-2">No tasks found</h3>
          <p className="text-slate-500 text-sm mb-6">
            {Object.values(filters).some(Boolean) ? "Try adjusting your filters" : "Create your first task"}
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> New Task
          </button>
        </div>
      )}

      <div className="space-y-2">
        {tasks?.map((task) => (
          <div
            key={task.id}
            onClick={() => setSelected(task)}
            className="glass glass-hover rounded-xl p-4 cursor-pointer flex items-center gap-4"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{task.title}</p>
              {task.description && (
                <p className="text-xs text-slate-500 truncate mt-0.5">{task.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
              <Badge className={STATUS_COLORS[task.status]}>{STATUS_LABELS[task.status]}</Badge>
              <Badge className={PRIORITY_COLORS[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
            </div>
          </div>
        ))}
      </div>

      {showForm && <TaskForm onClose={() => setShowForm(false)} />}
      {selected && <TaskDetail task={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
