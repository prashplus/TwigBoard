export interface Ticket {
  key: string;
  project_key: string;
  project_name: string;
  summary: string;
  issue_type: string;
  status: string;
  status_category: string;
  priority: string;
  assignee: string;
  reporter: string;
  fix_versions: string[];
  sprint_name: string;
  sprint_state: string;
  due_date: string | null;
  updated_at: string | null;
  browse_url: string;
  bucket: string;
  synced_for: string;
}

export interface HealthStatus {
  twg_installed: boolean;
  auth_ok: boolean;
  auth_message: string;
  last_sync_at: string | null;
  ticket_count: number;
  twg_site: string;
  mock_mode: boolean;
}

export interface SyncStats {
  added: number;
  updated: number;
  removed: number;
  total: number;
  duration_ms: number;
  errors: string[];
}

export interface Filters {
  projects: { key: string; name: string }[];
  releases: string[];
  sprints: { name: string; state: string }[];
  statuses: string[];
  priorities: string[];
  users: string[];
  synced_for_users: string[];
}

export type TabId = 'focus' | 'kanban' | 'release' | 'project' | 'watching' | 'standup';
