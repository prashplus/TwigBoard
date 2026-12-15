import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { Ticket, HealthStatus, SyncStats, Filters } from '../types';

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [filters, setFilters] = useState<Filters | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const h = await api.health();
      setHealth(h);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to check health');
    }
  }, []);

  const fetchTickets = useCallback(async (params?: Record<string, string>) => {
    setLoading(true);
    try {
      const t = await api.tickets(params);
      setTickets(t);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFilters = useCallback(async () => {
    try {
      const f = await api.filters();
      setFilters(f);
    } catch {
      // Filters are non-critical
    }
  }, []);

  const sync = useCallback(async (user?: string): Promise<SyncStats | null> => {
    setSyncing(true);
    try {
      const stats = await api.sync(user);
      await Promise.all([fetchTickets(), fetchFilters(), fetchHealth()]);
      return stats;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sync failed');
      return null;
    } finally {
      setSyncing(false);
    }
  }, [fetchTickets, fetchFilters, fetchHealth]);

  const transition = useCallback(async (key: string, status: string) => {
    try {
      await api.transition(key, status);
      await fetchTickets();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Transition failed');
    }
  }, [fetchTickets]);

  useEffect(() => {
    fetchHealth();
    fetchTickets();
    fetchFilters();
  }, [fetchHealth, fetchTickets, fetchFilters]);

  return {
    tickets, health, filters, loading, syncing, error,
    fetchTickets, sync, transition, fetchHealth,
  };
}
