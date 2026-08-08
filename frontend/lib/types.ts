export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type ProjectStatus = "active" | "on_hold" | "completed" | "archived";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  color: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
  task_count: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  position: number;
  project_id: string;
  assignee_id?: string;
  assignee?: User;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_projects: number;
  total_tasks: number;
  completed_tasks: number;
  in_progress_tasks: number;
  completion_rate: number;
  status_breakdown: Record<TaskStatus, number>;
  priority_breakdown: Record<TaskPriority, number>;
  recent_tasks: {
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    project_id: string;
    updated_at: string;
  }[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}
