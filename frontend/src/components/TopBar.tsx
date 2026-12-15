import { RefreshCw, Search, Sun, Moon, Zap, Clock } from 'lucide-react';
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
    <header
      className="sticky top-0 z-50 backdrop-blur-xl border-b"
      style={{
        background: dark
          ? 'rgba(9, 9, 11, 0.85)'
          : 'rgba(255, 255, 255, 0.8)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-center gap-4 px-5 py-3 max-w-[1800px] mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-hover))',
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
            }}
          >
            <Zap size={16} color="white" />
          </div>
          <h1 className="text-base font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
            Twig Board
          </h1>
        </div>

        {/* Sync status */}
        <div className="hidden md:flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          <Clock size={12} />
          <span>{timeAgo(health?.last_sync_at ?? null)}</span>
          {health && (
            <>
              <span style={{ color: 'var(--color-border)' }}>|</span>
              <span style={{ color: 'var(--color-text-secondary)' }}>{health.ticket_count} tickets</span>
            </>
          )}
        </div>

        <div className="flex-1" />

        {/* Search */}
        <div className="relative group">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-text-muted)' }}
          />
          <input
            ref={inputRef}
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search...  /"
            className="pl-9 pr-3 py-2 text-sm rounded-lg border outline-none w-44 sm:w-56 focus:w-72 transition-all duration-300"
            style={{
              background: 'var(--color-bg-tertiary)',
              borderColor: 'transparent',
              color: 'var(--color-text)',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = 'var(--color-accent)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--color-accent-soft)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>

        {/* Sync button */}
        <button
          onClick={onSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg text-white disabled:opacity-50 cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-hover))',
            boxShadow: syncing ? 'none' : '0 2px 8px rgba(99, 102, 241, 0.3)',
          }}
        >
          <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Syncing' : 'Sync'}
        </button>

        {/* Theme toggle */}
        <button
          onClick={onToggleDark}
          className="relative flex items-center justify-center w-9 h-9 rounded-lg cursor-pointer"
          style={{
            background: 'var(--color-bg-tertiary)',
            color: 'var(--color-text-secondary)',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-soft)'; e.currentTarget.style.color = 'var(--color-accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-bg-tertiary)'; e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
