import type { HealthStatus, SyncStats, Ticket, Filters } from '../types';

const BASE = '/api';

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, init);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json();
}

export const api = {
  health: () => json<HealthStatus>('/health'),

  sync: (user?: string) => {
    const qs = user ? '?' + new URLSearchParams({ user }).toString() : '';
    return json<SyncStats>(`/sync${qs}`, { method: 'POST' });
  },

  tickets: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return json<Ticket[]>(`/tickets${qs}`);
  },

  filters: () => json<Filters>('/filters'),

  transition: (key: string, targetStatus: string) =>
    json<{ ok: boolean; key: string; new_status: string }>(
      `/tickets/${key}/transition?target_status=${encodeURIComponent(targetStatus)}`,
      { method: 'POST' },
    ),
};
