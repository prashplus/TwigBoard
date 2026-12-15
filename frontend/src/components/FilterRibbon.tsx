import { Filter } from 'lucide-react';
import type { Filters } from '../types';

export interface ActiveFilters {
  project: string;
  release: string;
  sprint: string;
  priority: string;
  status_category: string;
  unscheduled_only: boolean;
}

interface Props {
  filters: Filters | null;
  active: ActiveFilters;
  onChange: (f: ActiveFilters) => void;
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
      className="text-xs px-2.5 py-1.5 rounded-md border cursor-pointer outline-none"
      style={{
        background: value ? 'var(--color-accent)' : 'var(--color-bg-secondary)',
        color: value ? 'white' : 'var(--color-text-secondary)',
        borderColor: value ? 'var(--color-accent)' : 'var(--color-border)',
      }}
    >
      <option value="">{label}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function FilterRibbon({ filters, active, onChange }: Props) {
  if (!filters) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b overflow-x-auto"
      style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-secondary)' }}>
      <Filter size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />

      <Pill
        label="Project"
        value={active.project}
        options={filters.projects.map(p => p.key)}
        onSelect={v => onChange({ ...active, project: v })}
      />
      <Pill
        label="Release"
        value={active.release}
        options={filters.releases}
        onSelect={v => onChange({ ...active, release: v })}
      />
      <Pill
        label="Sprint"
        value={active.sprint}
        options={filters.sprints.map(s => s.name)}
        onSelect={v => onChange({ ...active, sprint: v })}
      />
      <Pill
        label="Priority"
        value={active.priority}
        options={filters.priorities}
        onSelect={v => onChange({ ...active, priority: v })}
      />
      <Pill
        label="Status"
        value={active.status_category}
        options={['To Do', 'In Progress', 'Done']}
        onSelect={v => onChange({ ...active, status_category: v })}
      />

      <label className="flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap"
        style={{ color: 'var(--color-text-secondary)' }}>
        <input
          type="checkbox"
          checked={active.unscheduled_only}
          onChange={e => onChange({ ...active, unscheduled_only: e.target.checked })}
          className="rounded"
        />
        Unscheduled
      </label>

      {Object.values(active).some(v => v && v !== false) && (
        <button
          onClick={() => onChange({
            project: '', release: '', sprint: '', priority: '',
            status_category: '', unscheduled_only: false,
          })}
          className="text-xs px-2 py-1 rounded-md transition-colors"
          style={{ color: 'var(--color-accent)' }}
        >
          Clear all
        </button>
      )}
    </div>
  );
}
