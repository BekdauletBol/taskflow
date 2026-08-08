"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useCreateProject } from "@/hooks/useProjects";
import { PROJECT_COLORS } from "@/lib/utils";

interface Props {
  onClose: () => void;
}

export default function ProjectForm({ onClose }: Props) {
  const createProject = useCreateProject();
  const [form, setForm] = useState({ name: "", description: "", color: PROJECT_COLORS[0] });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Project name is required"); return; }
    try {
      await createProject.mutateAsync(form);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  };

  return (
    <Modal title="New Project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Name *</label>
          <input
            className="form-input"
            placeholder="Project name..."
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
          />
        </div>

        <div>
          <label className="form-label">Description</label>
          <textarea
            className="form-input resize-none"
            rows={3}
            placeholder="Optional description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div>
          <label className="form-label">Color</label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm({ ...form, color })}
                className="w-8 h-8 rounded-full transition-all"
                style={{
                  background: color,
                  outline: form.color === color ? `3px solid ${color}` : "none",
                  outlineOffset: "2px",
                  transform: form.color === color ? "scale(1.15)" : "scale(1)",
                }}
              />
            ))}
          </div>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={createProject.isPending}>
            {createProject.isPending ? "Creating..." : "Create Project"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
