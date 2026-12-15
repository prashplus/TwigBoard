import { Crosshair, Columns3, Package, FolderKanban, Eye, MessageSquare } from 'lucide-react';
import type { TabId } from '../types';

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
  counts: Record<TabId, number>;
}

const TABS: { id: TabId; label: string; icon: typeof Crosshair }[] = [
  { id: 'focus', label: 'Focus Queue', icon: Crosshair },
  { id: 'kanban', label: 'Kanban', icon: Columns3 },
  { id: 'release', label: 'By Release', icon: Package },
  { id: 'project', label: 'By Project', icon: FolderKanban },
  { id: 'watching', label: 'Watching', icon: Eye },
  { id: 'standup', label: 'Standup', icon: MessageSquare },
];

export function TabNav({ active, onChange, counts }: Props) {
  return (
    <nav
      className="flex gap-1 px-5 pt-2 pb-0 overflow-x-auto"
      style={{ background: 'var(--color-bg)' }}
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className="relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap rounded-t-lg cursor-pointer"
            style={{
              color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
              background: isActive ? 'var(--color-bg-secondary)' : 'transparent',
              boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
            }}
            onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'var(--color-bg-tertiary)'; } }}
            onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = 'transparent'; } }}
          >
            <Icon size={14} />
            <span>{label}</span>
            {counts[id] > 0 && (
              <span
                className="text-[11px] font-semibold tabular-nums min-w-[20px] text-center px-1.5 py-0.5 rounded-full"
                style={{
                  background: isActive ? 'var(--color-accent)' : 'var(--color-bg-tertiary)',
                  color: isActive ? 'white' : 'var(--color-text-muted)',
                }}
              >
                {counts[id]}
              </span>
            )}
            {isActive && (
              <div
                className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t-full"
                style={{ background: 'var(--color-accent)' }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
