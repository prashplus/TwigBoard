import { ExternalLink, ArrowUp, ArrowDown, Minus, ChevronDown, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import type { Ticket } from '../types';

interface Props {
  ticket: Ticket;
  onTransition: (key: string, status: string) => void;
}

const PRIORITY_CONFIG: Record<string, { icon: typeof ArrowUp; color: string; bg: string }> = {
  'Highest':  { icon: AlertTriangle, color: '#dc2626', bg: 'rgba(220,38,38,0.1)' },
  'Critical': { icon: AlertTriangle, color: '#dc2626', bg: 'rgba(220,38,38,0.1)' },
  'High':     { icon: ArrowUp, color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  'Medium':   { icon: Minus, color: '#eab308', bg: 'rgba(234,179,8,0.1)' },
  'Low':      { icon: ArrowDown, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  'Lowest':   { icon: ArrowDown, color: '#6b7280', bg: 'rgba(107,114,128,0.1)' },
};

const STATUS_STYLES: Record<string, { color: string; bg: string }> = {
  'To Do':       { color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
  'In Progress': { color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  'Done':        { color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
};

function timeAgo(iso: string | null): string {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export function TicketCard({ ticket, onTransition }: Props) {
  const [showTransition, setShowTransition] = useState(false);
  const pri = PRIORITY_CONFIG[ticket.priority] ?? { icon: Minus, color: '#6b7280', bg: 'rgba(107,114,128,0.1)' };
  const PriorityIcon = pri.icon;
  const statusStyle = STATUS_STYLES[ticket.status_category] ?? STATUS_STYLES['To Do'];

  const transitionOptions = ticket.status_category === 'To Do'
    ? ['In Progress']
    : ticket.status_category === 'In Progress'
      ? ['Done', 'To Do']
      : ['To Do', 'In Progress'];

  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 rounded-lg group cursor-default animate-fade-in"
      style={{
        background: 'var(--color-bg-secondary)',
        boxShadow: 'var(--shadow-card)',
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-card)'; setShowTransition(false); }}
    >
      {/* Priority indicator */}
      <div
        className="flex items-center justify-center w-7 h-7 rounded-md mt-0.5 shrink-0"
        style={{ background: pri.bg }}
        title={ticket.priority}
      >
        <PriorityIcon size={14} style={{ color: pri.color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Top row: key + badges */}
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <a
            href={ticket.browse_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono font-bold no-underline"
            style={{ color: 'var(--color-accent)' }}
            onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
            title={`Open ${ticket.key} in Jira`}
          >
            {ticket.key}
          </a>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: statusStyle.bg, color: statusStyle.color }}
          >
            {ticket.status}
          </span>
          {ticket.fix_versions.map(v => (
            <span
              key={v}
              className="text-[11px] font-medium px-2 py-0.5 rounded-full"
              style={{
                background: 'var(--color-accent-soft)',
                color: 'var(--color-accent)',
              }}
            >
              {v}
            </span>
          ))}
          {ticket.sprint_name && (
            <span
              className="text-[11px] px-2 py-0.5 rounded-full"
              style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}
            >
              {ticket.sprint_name}
            </span>
          )}
        </div>

        {/* Summary */}
        <p className="text-sm leading-snug mb-1.5 line-clamp-2" style={{ color: 'var(--color-text)' }}>
          {ticket.summary}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
          <span
            className="font-medium px-1.5 py-0.5 rounded"
            style={{ background: 'var(--color-bg-tertiary)' }}
          >
            {ticket.project_key}
          </span>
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

      {/* Actions (visible on hover) */}
      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1">
        {/* Transition dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowTransition(!showTransition)}
            className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md border cursor-pointer"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
              background: 'var(--color-bg-elevated)',
              boxShadow: 'var(--shadow-sm)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-accent)'; e.currentTarget.style.color = 'var(--color-accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
          >
            Move <ChevronDown size={11} />
          </button>
          {showTransition && (
            <div
              className="absolute right-0 top-full mt-1.5 py-1 rounded-lg border z-20 min-w-[120px] animate-fade-in"
              style={{
                background: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              {transitionOptions.map(s => (
                <button
                  key={s}
                  onClick={() => { onTransition(ticket.key, s); setShowTransition(false); }}
                  className="block w-full text-left px-3 py-2 text-xs font-medium cursor-pointer"
                  style={{ color: 'var(--color-text)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-soft)'; e.currentTarget.style.color = 'var(--color-accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text)'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* External link */}
        {ticket.browse_url && (
          <a
            href={ticket.browse_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-7 h-7 rounded-md"
            style={{ color: 'var(--color-text-muted)', background: 'var(--color-bg-elevated)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-border)' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-accent)'; e.currentTarget.style.borderColor = 'var(--color-accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.borderColor = 'var(--color-border)'; }}
            title={`Open in Jira`}
          >
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </div>
  );
}
