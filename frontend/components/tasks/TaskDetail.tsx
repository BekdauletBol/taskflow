"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { useUpdateTask, useDeleteTask } from "@/hooks/useTasks";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, formatDate, getInitials } from "@/lib/utils";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import { Calendar, Trash2, Edit3 } from "lucide-react";

interface Props {
  task: Task;
  onClose: () => void;
}

export default function TaskDetail({ task, onClose }: Props) {
  const updateTask = useUpdateTask(task.id);
  const deleteTask = useDeleteTask();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || "",
    status: task.status,
    priority: task.priority,
    due_date: task.due_date ? task.due_date.slice(0, 10) : "",
  });
  const [error, setError] = useState("");

  const handleSave = async () => {
    try {
      await updateTask.mutateAsync({
        ...form,
        due_date: form.due_date || undefined,
      });
      setEditing(false);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) return;
    await deleteTask.mutateAsync(task.id);
    onClose();
  };

  return (
    <Modal title={editing ? "Edit Task" : "Task Detail"} onClose={onClose}>
      <div className="space-y-4">
        {editing ? (
          <>
            <div>
              <label className="form-label">Title</label>
              <input
                className="form-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Description</label>
              <textarea
                className="form-input resize-none"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                >
                  {(["todo","in_progress","in_review","done"] as TaskStatus[]).map(s => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                >
                  {(["low","medium","high","critical"] as TaskPriority[]).map(p => (
                    <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-input"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1" disabled={updateTask.isPending}>
                {updateTask.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h3 className="text-lg font-semibold text-slate-100">{task.title}</h3>
              {task.description && <p className="text-slate-400 text-sm mt-2">{task.description}</p>}
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge className={STATUS_COLORS[task.status]}>{STATUS_LABELS[task.status]}</Badge>
              <Badge className={PRIORITY_COLORS[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
            </div>

            {task.due_date && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Calendar size={14} />
                <span>Due {formatDate(task.due_date)}</span>
              </div>
            )}

            {task.assignee && (
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}
                >
                  {getInitials(task.assignee.name)}
                </div>
                <span className="text-sm text-slate-400">{task.assignee.name}</span>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={handleDelete} className="btn-danger flex items-center gap-2">
                <Trash2 size={14} /> Delete
              </button>
              <button onClick={() => setEditing(true)} className="btn-primary flex-1 justify-center">
                <Edit3 size={14} /> Edit
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
