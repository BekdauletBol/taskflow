import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";

interface TaskFilters {
  project_id?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

function buildQuery(filters: TaskFilters) {
  const params = new URLSearchParams();
  if (filters.project_id) params.set("project_id", filters.project_id);
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  const q = params.toString();
  return q ? `?${q}` : "";
}

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => api.get<Task[]>(`/api/v1/tasks/${buildQuery(filters)}`),
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      project_id: string;
      due_date?: string;
      assignee_id?: string;
    }) => api.post<Task>("/api/v1/tasks/", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useUpdateTask(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Task>) => api.patch<Task>(`/api/v1/tasks/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/v1/tasks/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useReorderTasks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: { task_id: string; position: number }[]) =>
      api.post<Task[]>("/api/v1/tasks/reorder", { items }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
