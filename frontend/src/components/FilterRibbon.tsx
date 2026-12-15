import { SlidersHorizontal, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import type { Filters } from '../types';

export interface ActiveFilters {
  project: string;
  release: string;
  sprint: string;
  priority: string;
  status_category: string;
  unscheduled_only: boolean;
  assignee: string;
  synced_for: string;
}

interface Props {
  filters: Filters | null;
  active: ActiveFilters;
  onChange: (f: ActiveFilters) => void;
  onSyncUser: (user: string) => void;
  syncing: boolean;
}

function Pill({ label, value, options, onSelect }: {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={e => onSelect(e.target.value)}
      className="text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer outline-none appearance-none pr-6 whitespace-nowrap"
      style={{
        background: value ? 'var(--color-accent)' : 'var(--color-bg-elevated)',
        color: value ? 'white' : 'var(--color-text-secondary)',
        borderColor: value ? 'var(--color-accent)' : 'var(--color-border)',
        boxShadow: value ? '0 2px 6px rgba(99, 102, 241, 0.25)' : 'var(--shadow-sm)',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='${value ? 'white' : '%2394a3b8'}' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 6px center',
      }}
    >
      <option value="">{label}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function FilterRibbon({ filters, active, onChange, onSyncUser, syncing }: Props) {
  const [addUserInput, setAddUserInput] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);

  if (!filters) return null;

  const handleAddUser = () => {
    const val = addUserInput.trim();
    if (val) {
      onSyncUser(val);
      setAddUserInput('');
      setShowAddUser(false);
    }
  };

  const hasActive = Object.values(active).some(v => v && v !== false);

  return (
    <div
      className="flex items-center gap-2 px-5 py-2.5 overflow-x-auto"
      style={{ background: 'var(--color-bg)' }}
    >
      <SlidersHorizontal size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />

      <Pill label="User" value={active.synced_for} options={filters.synced_for_users}
        onSelect={v => onChange({ ...active, synced_for: v })} />

      {showAddUser ? (
        <form onSubmit={e => { e.preventDefault(); handleAddUser(); }} className="flex items-center gap-1.5">
          <input
            autoFocus
            value={addUserInput}
            onChange={e => setAddUserInput(e.target.value)}
            placeholder="email or name..."
            className="text-xs px-3 py-1.5 rounded-full border outline-none w-40"
            style={{
              background: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-accent)',
              color: 'var(--color-text)',
              boxShadow: '0 0 0 3px var(--color-accent-soft)',
            }}
          />
          <button type="submit" disabled={syncing || !addUserInput.trim()}
            className="text-xs font-medium px-3 py-1.5 rounded-full text-white disabled:opacity-40 cursor-pointer"
            style={{ background: 'var(--color-accent)' }}>
            {syncing ? 'Syncing...' : 'Sync'}
          </button>
          <button type="button"
            onClick={() => { setShowAddUser(false); setAddUserInput(''); }}
            className="p-1 rounded-full cursor-pointer"
            style={{ color: 'var(--color-text-muted)' }}>
            <X size={14} />
          </button>
        </form>
      ) : (
        <button onClick={() => setShowAddUser(true)}
          className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer"
          style={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-muted)',
            background: 'var(--color-bg-elevated)',
            boxShadow: 'var(--shadow-sm)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-accent)'; e.currentTarget.style.color = 'var(--color-accent)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
        >
          <UserPlus size={12} /> Add user
        </button>
      )}

      <div className="w-px h-4 mx-0.5" style={{ background: 'var(--color-border)' }} />

      <Pill label="Assignee" value={active.assignee} options={filters.users}
        onSelect={v => onChange({ ...active, assignee: v })} />
      <Pill label="Project" value={active.project} options={filters.projects.map(p => p.key)}
        onSelect={v => onChange({ ...active, project: v })} />
      <Pill label="Release" value={active.release} options={filters.releases}
        onSelect={v => onChange({ ...active, release: v })} />
      <Pill label="Sprint" value={active.sprint} options={filters.sprints.map(s => s.name)}
        onSelect={v => onChange({ ...active, sprint: v })} />
      <Pill label="Priority" value={active.priority} options={filters.priorities}
        onSelect={v => onChange({ ...active, priority: v })} />
      <Pill label="Status" value={active.status_category} options={['To Do', 'In Progress', 'Done']}
        onSelect={v => onChange({ ...active, status_category: v })} />

      <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap select-none"
        style={{ color: 'var(--color-text-secondary)' }}>
        <input type="checkbox" checked={active.unscheduled_only}
          onChange={e => onChange({ ...active, unscheduled_only: e.target.checked })}
          className="rounded accent-[var(--color-accent)]" />
        Unscheduled
      </label>

      {hasActive && (
        <button onClick={() => onChange({
          project: '', release: '', sprint: '', priority: '',
          status_category: '', unscheduled_only: false, assignee: '', synced_for: '',
        })}
          className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer"
          style={{ color: 'var(--color-danger)', background: 'rgba(239, 68, 68, 0.08)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'; }}
        >
          <X size={12} /> Clear
        </button>
      )}
    </div>
  );
}
