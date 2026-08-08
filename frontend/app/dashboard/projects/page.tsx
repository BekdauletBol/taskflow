"use client";

import { useState } from "react";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import ProjectForm from "@/components/projects/ProjectForm";
import { Plus, Folder, Trash2, CheckSquare, Loader2, MoreVertical } from "lucide-react";
import { PROJECT_STATUS_LABELS } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import type { Project } from "@/lib/types";

const STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  on_hold: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  completed: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  archived: "bg-slate-500/20 text-slate-400 border-slate-500/30",
};

function ProjectCard({ project, onDelete }: { project: Project; onDelete: (id: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="glass glass-hover rounded-xl p-5 relative group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${project.color}22` }}>
            <Folder size={18} style={{ color: project.color }} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">{project.name}</h3>
            <Badge className={STATUS_BADGE[project.status]}>
              {PROJECT_STATUS_LABELS[project.status]}
            </Badge>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="btn-ghost p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MoreVertical size={16} />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-8 z-10 rounded-lg py-1 w-36"
              style={{ background: "#0f172a", border: "1px solid rgba(99,102,241,0.2)" }}
            >
              <button
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                onClick={() => { setMenuOpen(false); onDelete(project.id); }}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {project.description && (
        <p className="text-sm text-slate-400 mb-4 line-clamp-2">{project.description}</p>
      )}

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <CheckSquare size={13} />
        <span>{project.task_count ?? 0} tasks</span>
        <div className="ml-auto w-5 h-5 rounded-full" style={{ background: project.color, opacity: 0.7 }} />
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const [showForm, setShowForm] = useState(false);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project and all its tasks?")) return;
    await deleteProject.mutateAsync(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Projects</h1>
          <p className="text-slate-400 text-sm mt-1">{projects?.length ?? 0} projects</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} /> New Project
        </button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-400" size={28} />
        </div>
      )}

      {!isLoading && (!projects || projects.length === 0) && (
        <div className="flex flex-col items-center justify-center py-24 glass rounded-2xl">
          <Folder size={48} className="text-slate-600 mb-4" />
          <h3 className="text-lg font-semibold text-slate-400 mb-2">No projects yet</h3>
          <p className="text-slate-500 text-sm mb-6">Create your first project to get started</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> Create Project
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {projects?.map((project) => (
          <ProjectCard key={project.id} project={project} onDelete={handleDelete} />
        ))}
      </div>

      {showForm && <ProjectForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
