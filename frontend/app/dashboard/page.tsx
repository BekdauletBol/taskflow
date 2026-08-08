"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_COLORS, PRIORITY_LABELS, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import {
  FolderKanban,
  CheckSquare,
  TrendingUp,
  Clock,
  BarChart3,
  Loader2,
} from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  glowClass,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  glowClass?: string;
  sub?: string;
}) {
  return (
    <div className={`glass rounded-xl p-5 ${glowClass}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-400">{label}</span>
        <div className="w-9 h-9 rounded-lg bg-indigo-500/15 flex items-center justify-center">
          <Icon size={18} className="text-indigo-400" />
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-100">{value}</div>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => api.get<DashboardStats>("/api/v1/dashboard/stats"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400">Failed to load dashboard.</p>
      </div>
    );
  }

  const statusEntries = Object.entries(stats.status_breakdown || {}) as [string, number][];
  const priorityEntries = Object.entries(stats.priority_breakdown || {}) as [string, number][];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-100">
          Good day, <span className="gradient-text">{user?.name?.split(" ")[0]}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">Here&apos;s what&apos;s happening with your projects.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={stats.total_projects} icon={FolderKanban} glowClass="stat-glow-purple" />
        <StatCard label="Total Tasks" value={stats.total_tasks} icon={CheckSquare} glowClass="stat-glow-blue" />
        <StatCard label="Completion Rate" value={`${stats.completion_rate}%`} icon={TrendingUp} glowClass="stat-glow-green" sub={`${stats.completed_tasks} done`} />
        <StatCard label="In Progress" value={stats.in_progress_tasks} icon={Clock} glowClass="stat-glow-orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status breakdown */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={18} className="text-indigo-400" />
            <h2 className="font-semibold text-slate-200">Tasks by Status</h2>
          </div>
          <div className="space-y-3">
            {statusEntries.map(([status, count]) => {
              const pct = stats.total_tasks ? Math.round((count / stats.total_tasks) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-slate-400">{STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status}</span>
                    <span className="text-sm text-slate-300 font-medium">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent tasks */}
        <div className="glass rounded-xl p-5">
          <h2 className="font-semibold text-slate-200 mb-5">Recent Activity</h2>
          <div className="space-y-3">
            {stats.recent_tasks.length === 0 && (
              <p className="text-slate-500 text-sm">No tasks yet.</p>
            )}
            {stats.recent_tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 py-2 border-b border-slate-800/50 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 truncate">{task.title}</p>
                  <p className="text-xs text-slate-500">{formatDate(task.updated_at)}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge className={`${STATUS_COLORS[task.status as keyof typeof STATUS_COLORS]} text-xs`}>
                    {STATUS_LABELS[task.status as keyof typeof STATUS_LABELS]}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority breakdown */}
      {priorityEntries.length > 0 && (
        <div className="glass rounded-xl p-5">
          <h2 className="font-semibold text-slate-200 mb-5">Priority Distribution</h2>
          <div className="flex flex-wrap gap-4">
            {priorityEntries.map(([priority, count]) => (
              <div key={priority} className="flex items-center gap-3 glass rounded-lg px-4 py-3 flex-1 min-w-32">
                <Badge className={PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS]}>
                  {PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] || priority}
                </Badge>
                <span className="text-xl font-bold text-slate-100">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
