import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTickets } from './hooks/useTickets';
import { TopBar } from './components/TopBar';
import { StatusBanner } from './components/StatusBanner';
import { FilterRibbon, type ActiveFilters } from './components/FilterRibbon';
import { TabNav } from './components/TabNav';
import { FocusView } from './components/views/FocusView';
import { ReleaseView } from './components/views/ReleaseView';
import { ProjectView } from './components/views/ProjectView';
import { WatchingView } from './components/views/WatchingView';
import { StandupView } from './components/views/StandupView';
import type { TabId } from './types';
import { Loader2 } from 'lucide-react';

const EMPTY_FILTERS: ActiveFilters = {
  project: '', release: '', sprint: '', priority: '',
  status_category: '', unscheduled_only: false,
};

export default function App() {
  const { tickets, health, filters, loading, syncing, error, fetchTickets, sync, transition } = useTickets();
  const [tab, setTab] = useState<TabId>('focus');
  const [search, setSearch] = useState('');
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>(EMPTY_FILTERS);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  // Build API filter params from active filters + search
  const fetchParams = useMemo(() => {
    const p: Record<string, string> = {};
    if (activeFilters.project) p.project = activeFilters.project;
    if (activeFilters.release) p.release = activeFilters.release;
    if (activeFilters.sprint) p.sprint = activeFilters.sprint;
    if (activeFilters.priority) p.priority = activeFilters.priority;
    if (activeFilters.status_category) p.status_category = activeFilters.status_category;
    if (activeFilters.unscheduled_only) p.unscheduled_only = 'true';
    if (search) p.search = search;
    return p;
  }, [activeFilters, search]);

  // Re-fetch when filters change
  useEffect(() => {
    fetchTickets(Object.keys(fetchParams).length > 0 ? fetchParams : undefined);
  }, [fetchParams, fetchTickets]);

  // Client-side search within already fetched results (for instant feel)
  const filteredTickets = useMemo(() => {
    if (!search) return tickets;
    const q = search.toLowerCase();
    return tickets.filter(
      t => t.summary.toLowerCase().includes(q) || t.key.toLowerCase().includes(q)
    );
  }, [tickets, search]);

  const counts = useMemo(() => {
    const all = filteredTickets;
    return {
      focus: all.filter(t => t.bucket === 'assigned').length,
      release: all.filter(t => t.bucket !== 'recent_done').length,
      project: all.filter(t => t.bucket !== 'recent_done').length,
      watching: all.filter(t => t.bucket === 'watching').length,
      standup: all.filter(t => t.bucket === 'recent_done' || (t.bucket === 'assigned' && t.status_category === 'In Progress')).length,
    } as Record<TabId, number>;
  }, [filteredTickets]);

  const handleSearchChange = useCallback((v: string) => {
    setSearch(v);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      <TopBar
        health={health}
        syncing={syncing}
        search={search}
        dark={dark}
        onSync={sync}
        onSearchChange={handleSearchChange}
        onToggleDark={() => setDark(d => !d)}
      />
      <StatusBanner health={health} />
      <FilterRibbon filters={filters} active={activeFilters} onChange={setActiveFilters} />
      <TabNav active={tab} onChange={setTab} counts={counts} />

      {error && (
        <div className="px-4 py-2 text-sm" style={{ color: 'var(--color-danger)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-text-muted)' }} />
        </div>
      ) : (
        <main>
          {tab === 'focus' && <FocusView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'release' && <ReleaseView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'project' && <ProjectView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'watching' && <WatchingView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'standup' && <StandupView tickets={filteredTickets} onTransition={transition} />}
        </main>
      )}

      {!loading && filteredTickets.length === 0 && (
        <div className="text-center py-16">
          <p className="text-sm mb-2" style={{ color: 'var(--color-text-muted)' }}>
            No tickets to display.
          </p>
          <button
            onClick={sync}
            className="text-sm px-4 py-2 rounded-md text-white"
            style={{ background: 'var(--color-accent)' }}
          >
            Sync Now
          </button>
        </div>
      )}
    </div>
  );
}
