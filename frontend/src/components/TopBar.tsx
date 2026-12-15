import { RefreshCw, Search, Sun, Moon, Globe } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { HealthStatus } from '../types';

interface Props {
  health: HealthStatus | null;
  syncing: boolean;
  search: string;
  dark: boolean;
  onSync: () => void;
  onSearchChange: (v: string) => void;
  onToggleDark: () => void;
}

function timeAgo(iso: string | null): string {
  if (!iso) return 'never';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function TopBar({ health, syncing, search, dark, onSync, onSearchChange, onToggleDark }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') inputRef.current?.blur();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-50 flex items-center gap-3 px-4 py-2.5 border-b"
      style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
      <h1 className="text-lg font-bold whitespace-nowrap" style={{ color: 'var(--color-accent)' }}>
        Twig Board
      </h1>

      {health && (
        <span className="hidden sm:flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}>
          <Globe size={12} />
          {health.twg_site}
        </span>
      )}

      <span className="text-xs whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>
        Synced {timeAgo(health?.last_sync_at ?? null)}
        {health ? ` \u00B7 ${health.ticket_count} tickets` : ''}
      </span>

      <div className="flex-1" />

      <div className="relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--color-text-muted)' }} />
        <input
          ref={inputRef}
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search tickets... ( / )"
          className="pl-8 pr-3 py-1.5 text-sm rounded-md border outline-none w-48 sm:w-64 transition-colors"
          style={{
            background: 'var(--color-bg-secondary)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        />
      </div>

      <button
        onClick={onSync}
        disabled={syncing}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md text-white transition-colors disabled:opacity-50"
        style={{ background: 'var(--color-accent)' }}
      >
        <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
        Sync
      </button>

      <button onClick={onToggleDark} className="p-1.5 rounded-md transition-colors"
        style={{ color: 'var(--color-text-secondary)' }}>
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
