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
import { KanbanView } from './components/views/KanbanView';
import type { TabId } from './types';
import { Loader2 } from 'lucide-react';

const EMPTY_FILTERS: ActiveFilters = {
  project: '', release: '', sprint: '', priority: '',
  status_category: '', unscheduled_only: false,
  assignee: '', synced_for: '',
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

  const fetchParams = useMemo(() => {
    const p: Record<string, string> = {};
    if (activeFilters.project) p.project = activeFilters.project;
    if (activeFilters.release) p.release = activeFilters.release;
    if (activeFilters.sprint) p.sprint = activeFilters.sprint;
    if (activeFilters.priority) p.priority = activeFilters.priority;
    if (activeFilters.status_category) p.status_category = activeFilters.status_category;
    if (activeFilters.unscheduled_only) p.unscheduled_only = 'true';
    if (activeFilters.assignee) p.assignee = activeFilters.assignee;
    if (activeFilters.synced_for) p.synced_for = activeFilters.synced_for;
    if (search) p.search = search;
    return p;
  }, [activeFilters, search]);

  useEffect(() => {
    fetchTickets(Object.keys(fetchParams).length > 0 ? fetchParams : undefined);
  }, [fetchParams, fetchTickets]);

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
      kanban: all.filter(t => t.bucket !== 'recent_done').length,
      release: all.filter(t => t.bucket !== 'recent_done').length,
      project: all.filter(t => t.bucket !== 'recent_done').length,
      watching: all.filter(t => t.bucket === 'watching').length,
      standup: all.filter(t => t.bucket === 'recent_done' || (t.bucket === 'assigned' && t.status_category === 'In Progress')).length,
    } as Record<TabId, number>;
  }, [filteredTickets]);

  const handleSearchChange = useCallback((v: string) => {
    setSearch(v);
  }, []);

  const handleSyncUser = useCallback(async (user: string) => {
    await sync(user);
  }, [sync]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      <TopBar
        health={health}
        syncing={syncing}
        search={search}
        dark={dark}
        onSync={() => sync()}
        onSearchChange={handleSearchChange}
        onToggleDark={() => setDark(d => !d)}
      />
      <StatusBanner health={health} />
      <FilterRibbon filters={filters} active={activeFilters} onChange={setActiveFilters} onSyncUser={handleSyncUser} syncing={syncing} />
      <TabNav active={tab} onChange={setTab} counts={counts} />

      {error && (
        <div
          className="flex items-center gap-2 mx-5 mt-3 px-4 py-2.5 text-sm rounded-lg"
          style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            color: 'var(--color-danger)',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 size={28} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
          <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Loading tickets...</span>
        </div>
      ) : (
        <main
          className="max-w-[1800px] mx-auto px-5 py-4 rounded-t-xl"
          style={{ background: 'var(--color-bg-secondary)', minHeight: 'calc(100vh - 180px)' }}
        >
          {tab === 'focus' && <FocusView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'kanban' && <KanbanView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'release' && <ReleaseView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'project' && <ProjectView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'watching' && <WatchingView tickets={filteredTickets} onTransition={transition} />}
          {tab === 'standup' && <StandupView tickets={filteredTickets} onTransition={transition} />}
        </main>
      )}

      {!loading && filteredTickets.length === 0 && (
        <div className="text-center py-20">
          <div className="text-4xl mb-4">
            {search ? '🔍' : '📋'}
          </div>
          <p className="text-sm mb-1 font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {search ? 'No matching tickets' : 'No tickets to display'}
          </p>
          <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
            {search ? 'Try a different search term' : 'Sync to pull your latest Jira tickets'}
          </p>
          {!search && (
            <button
              onClick={() => sync()}
              className="text-sm font-semibold px-5 py-2.5 rounded-lg text-white cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-hover))',
                boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
              }}
            >
              Sync Now
            </button>
          )}
        </div>
      )}
    </div>
  );
}
