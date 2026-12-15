import { ExternalLink, ArrowUpCircle, ArrowDownCircle, MinusCircle, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { Ticket } from '../types';

interface Props {
  ticket: Ticket;
  onTransition: (key: string, status: string) => void;
}

const PRIORITY_ICONS: Record<string, { icon: typeof ArrowUpCircle; color: string }> = {
  'Highest': { icon: ArrowUpCircle, color: '#dc2626' },
  'Critical': { icon: ArrowUpCircle, color: '#dc2626' },
  'High': { icon: ArrowUpCircle, color: '#f97316' },
  'Medium': { icon: MinusCircle, color: '#eab308' },
  'Low': { icon: ArrowDownCircle, color: '#3b82f6' },
  'Lowest': { icon: ArrowDownCircle, color: '#6b7280' },
};

const STATUS_COLORS: Record<string, string> = {
  'To Do': '#94a3b8',
  'In Progress': '#3b82f6',
  'Done': '#22c55e',
};

function timeAgo(iso: string | null): string {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export function TicketCard({ ticket, onTransition }: Props) {
  const [showTransition, setShowTransition] = useState(false);
  const pri = PRIORITY_ICONS[ticket.priority] ?? { icon: MinusCircle, color: '#6b7280' };
  const PriorityIcon = pri.icon;
  const statusColor = STATUS_COLORS[ticket.status_category] ?? '#94a3b8';

  const transitionOptions = ticket.status_category === 'To Do'
    ? ['In Progress']
    : ticket.status_category === 'In Progress'
      ? ['Done', 'To Do']
      : ['To Do', 'In Progress'];

  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b transition-colors group"
      style={{ borderColor: 'var(--color-border)' }}
      onMouseEnter={() => {}} onMouseLeave={() => setShowTransition(false)}>

      <PriorityIcon size={16} style={{ color: pri.color, marginTop: 2, flexShrink: 0 }} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono font-semibold"
            style={{ color: 'var(--color-accent)' }}>
            {ticket.key}
          </span>
          <span className="text-xs px-1.5 py-0.5 rounded font-medium"
            style={{
              background: `${statusColor}20`,
              color: statusColor,
            }}>
            {ticket.status}
          </span>
          {ticket.sprint_name && (
            <span className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}>
              {ticket.sprint_name}
            </span>
          )}
          {ticket.fix_versions.map(v => (
            <span key={v} className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: '#dbeafe', color: '#1e40af' }}>
              {v}
            </span>
          ))}
        </div>
        <p className="text-sm mt-0.5 truncate" style={{ color: 'var(--color-text)' }}>
          {ticket.summary}
        </p>
        <div className="flex items-center gap-2 mt-1 text-xs"
          style={{ color: 'var(--color-text-muted)' }}>
          <span>{ticket.project_key}</span>
          <span>&middot;</span>
          <span>{ticket.issue_type}</span>
          {ticket.assignee && ticket.bucket !== 'assigned' && (
            <>
              <span>&middot;</span>
              <span>{ticket.assignee}</span>
            </>
          )}
          {ticket.due_date && (
            <>
              <span>&middot;</span>
              <span>Due {ticket.due_date}</span>
            </>
          )}
          <span>&middot;</span>
          <span>{timeAgo(ticket.updated_at)}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="relative">
          <button
            onClick={() => setShowTransition(!showTransition)}
            className="flex items-center gap-0.5 px-2 py-1 text-xs rounded-md border transition-colors"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
              background: 'var(--color-bg-secondary)',
            }}>
            Move <ChevronDown size={12} />
          </button>
          {showTransition && (
            <div className="absolute right-0 top-full mt-1 py-1 rounded-md border shadow-lg z-10 min-w-28"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              {transitionOptions.map(s => (
                <button
                  key={s}
                  onClick={() => { onTransition(ticket.key, s); setShowTransition(false); }}
                  className="block w-full text-left px-3 py-1.5 text-xs transition-colors"
                  style={{ color: 'var(--color-text)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-bg-tertiary)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {ticket.browse_url && (
          <a href={ticket.browse_url} target="_blank" rel="noopener noreferrer"
            className="p-1 rounded-md transition-colors"
            style={{ color: 'var(--color-text-muted)' }}>
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
