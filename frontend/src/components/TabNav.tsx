import { Crosshair, Package, FolderKanban, Eye, MessageSquare } from 'lucide-react';
import type { TabId } from '../types';

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
  counts: Record<TabId, number>;
}

const TABS: { id: TabId; label: string; icon: typeof Crosshair }[] = [
  { id: 'focus', label: 'Focus Queue', icon: Crosshair },
  { id: 'release', label: 'By Release', icon: Package },
  { id: 'project', label: 'By Project', icon: FolderKanban },
  { id: 'watching', label: 'Watching', icon: Eye },
  { id: 'standup', label: 'Standup', icon: MessageSquare },
];

export function TabNav({ active, onChange, counts }: Props) {
  return (
    <nav className="flex border-b overflow-x-auto" style={{ borderColor: 'var(--color-border)' }}>
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2"
            style={{
              borderBottomColor: isActive ? 'var(--color-accent)' : 'transparent',
              color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              background: isActive ? 'var(--color-bg)' : 'transparent',
            }}
          >
            <Icon size={14} />
            {label}
            {counts[id] > 0 && (
              <span className="text-xs px-1.5 py-0.5 rounded-full"
                style={{
                  background: isActive ? 'var(--color-accent)' : 'var(--color-bg-tertiary)',
                  color: isActive ? 'white' : 'var(--color-text-muted)',
                }}>
                {counts[id]}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
