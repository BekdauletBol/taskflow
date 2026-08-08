"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTasks } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import TaskForm from "@/components/tasks/TaskForm";
import TaskDetail from "@/components/tasks/TaskDetail";
import TaskCard from "@/components/tasks/TaskCard";
import { STATUS_LABELS } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Task, TaskStatus } from "@/lib/types";
import { Plus, Loader2 } from "lucide-react";

const COLUMNS: { status: TaskStatus; color: string }[] = [
  { status: "todo", color: "#94a3b8" },
  { status: "in_progress", color: "#6366f1" },
  { status: "in_review", color: "#f59e0b" },
  { status: "done", color: "#10b981" },
];

function KanbanColumn({
  status,
  color,
  tasks,
  onTaskClick,
  onNewTask,
  onDrop,
}: {
  status: TaskStatus;
  color: string;
  tasks: Task[];
  onTaskClick: (t: Task) => void;
  onNewTask: () => void;
  onDrop: (taskId: string, newStatus: TaskStatus) => void;
}) {
  const [draggingOver, setDraggingOver] = useState(false);

  return (
    <div
      className={`kanban-column transition-all ${draggingOver ? "border-indigo-500/40 bg-indigo-500/5" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDraggingOver(true); }}
      onDragLeave={() => setDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDraggingOver(false);
        const taskId = e.dataTransfer.getData("task-id");
        if (taskId) onDrop(taskId, status);
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/60 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: color }} />
          <span className="text-sm font-semibold text-slate-300">{STATUS_LABELS[status]}</span>
          <span className="text-xs text-slate-500">{tasks.length}</span>
        </div>
        <button onClick={onNewTask} className="btn-ghost p-1">
          <Plus size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("task-id", task.id)}
          >
            <TaskCard task={task} onClick={() => onTaskClick(task)} />
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-600">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const qc = useQueryClient();
  const { data: projects } = useProjects();
  const [projectId, setProjectId] = useState<string>("");
  const { data: allTasks, isLoading } = useTasks(projectId ? { project_id: projectId } : {});
  const [showForm, setShowForm] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");
  const [selected, setSelected] = useState<Task | null>(null);

  const handleDrop = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await api.patch(`/api/v1/tasks/${taskId}`, { status: newStatus });
      qc.invalidateQueries({ queryKey: ["tasks"] });
    } catch {}
  };

  const tasksByStatus = (status: TaskStatus) =>
    (allTasks || []).filter((t) => t.status === status);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-indigo-400" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-5 flex flex-col" style={{ height: "calc(100vh - 120px)" }}>
      <div className="flex items-center justify-between flex-wrap gap-3 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Kanban Board</h1>
          <p className="text-slate-400 text-sm mt-1">Drag and drop tasks to update status</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="form-select w-auto"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">All Projects</option>
            {projects?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button
            onClick={() => { setDefaultStatus("todo"); setShowForm(true); }}
            className="btn-primary"
          >
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 flex-1 min-h-0">
        {COLUMNS.map(({ status, color }) => (
          <KanbanColumn
            key={status}
            status={status}
            color={color}
            tasks={tasksByStatus(status)}
            onTaskClick={setSelected}
            onNewTask={() => { setDefaultStatus(status); setShowForm(true); }}
            onDrop={handleDrop}
          />
        ))}
      </div>

      {showForm && (
        <TaskForm
          onClose={() => setShowForm(false)}
          defaultProjectId={projectId || undefined}
          defaultStatus={defaultStatus}
        />
      )}
      {selected && <TaskDetail task={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
