import { ExternalLink, ArrowUp, ArrowDown, Minus, AlertTriangle, GripVertical } from 'lucide-react';
import { useMemo, useState, useRef, useCallback } from 'react';
import type { Ticket } from '../../types';

interface Props {
  tickets: Ticket[];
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

// Column definitions with status category mapping
const COLUMNS = [
  { id: 'todo',        label: 'To Do',        category: 'To Do',       color: '#94a3b8', bg: 'rgba(148,163,184,0.08)' },
  { id: 'in_progress', label: 'In Progress',   category: 'In Progress', color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  { id: 'done',        label: 'Done',          category: 'Done',        color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
] as const;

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

function KanbanCard({ ticket, onDragStart }: {
  ticket: Ticket;
  onDragStart: (e: React.DragEvent, ticket: Ticket) => void;
}) {
  const pri = PRIORITY_CONFIG[ticket.priority] ?? { icon: Minus, color: '#6b7280', bg: 'rgba(107,114,128,0.1)' };
  const PriorityIcon = pri.icon;

  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, ticket)}
      className="group rounded-lg p-3 cursor-grab active:cursor-grabbing animate-fade-in"
      style={{
        background: 'var(--color-bg-secondary)',
        boxShadow: 'var(--shadow-card)',
        border: '1px solid var(--color-border-subtle)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
      }}
    >
      {/* Top row: key + priority + link */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div
            className="flex items-center justify-center w-5 h-5 rounded shrink-0"
            style={{ background: pri.bg }}
          >
            <PriorityIcon size={11} style={{ color: pri.color }} />
          </div>
          <a
            href={ticket.browse_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-mono font-bold no-underline"
            style={{ color: 'var(--color-accent)' }}
            onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
            onClick={e => e.stopPropagation()}
            title={`Open ${ticket.key} in Jira`}
          >
            {ticket.key}
          </a>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical size={12} style={{ color: 'var(--color-text-muted)' }} />
          {ticket.browse_url && (
            <a
              href={ticket.browse_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-5 h-5 rounded"
              style={{ color: 'var(--color-text-muted)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-accent)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; }}
              onClick={e => e.stopPropagation()}
              title="Open in Jira"
            >
              <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>

      {/* Summary */}
      <p className="text-xs leading-relaxed mb-2 line-clamp-2" style={{ color: 'var(--color-text)' }}>
        {ticket.summary}
      </p>

      {/* Bottom row: meta */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-muted)' }}
        >
          {ticket.project_key}
        </span>
        {ticket.fix_versions.map(v => (
          <span
            key={v}
            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
            style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
          >
            {v}
          </span>
        ))}
        {ticket.issue_type && (
          <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
            {ticket.issue_type}
          </span>
        )}
        <div className="flex-1" />
        <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
          {timeAgo(ticket.updated_at)}
        </span>
      </div>
    </div>
  );
}

function KanbanColumn({ column, tickets, count, onDrop, onDragStart, dragOverCol }: {
  column: typeof COLUMNS[number];
  tickets: Ticket[];
  count: number;
  onDrop: (e: React.DragEvent, targetCategory: string) => void;
  onDragStart: (e: React.DragEvent, ticket: Ticket) => void;
  dragOverCol: string | null;
}) {
  const isOver = dragOverCol === column.id;

  return (
    <div
      className="flex flex-col min-w-[280px] max-w-[400px] flex-1 rounded-xl"
      style={{
        background: column.bg,
        border: isOver ? `2px dashed ${column.color}` : '2px solid transparent',
      }}
      onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
      onDrop={e => onDrop(e, column.category)}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: column.color }}
        />
        <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
          {column.label}
        </span>
        <span
          className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-full"
          style={{ background: 'var(--color-bg-secondary)', color: 'var(--color-text-muted)', boxShadow: 'var(--shadow-sm)' }}
        >
          {count}
        </span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2 px-2.5 pb-3 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 290px)' }}>
        {tickets.map(t => (
          <KanbanCard key={`${t.key}-${t.synced_for}`} ticket={t} onDragStart={onDragStart} />
        ))}
        {tickets.length === 0 && (
          <div
            className="flex items-center justify-center py-8 rounded-lg border-2 border-dashed"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            <span className="text-xs">No tickets</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function KanbanView({ tickets, onTransition }: Props) {
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const dragTicketRef = useRef<Ticket | null>(null);

  // Use all non-recent_done tickets (assigned + watching)
  const activeTickets = useMemo(
    () => tickets.filter(t => t.bucket !== 'recent_done'),
    [tickets],
  );

  // Group tickets by status_category, sorted by priority then updated
  const grouped = useMemo(() => {
    const priorityOrder: Record<string, number> = {
      'Highest': 0, 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3, 'Lowest': 4,
    };
    const sort = (arr: Ticket[]) =>
      [...arr].sort((a, b) => {
        const pa = priorityOrder[a.priority] ?? 5;
        const pb = priorityOrder[b.priority] ?? 5;
        if (pa !== pb) return pa - pb;
        return (b.updated_at ?? '').localeCompare(a.updated_at ?? '');
      });

    return {
      todo: sort(activeTickets.filter(t => t.status_category === 'To Do')),
      in_progress: sort(activeTickets.filter(t => t.status_category === 'In Progress')),
      done: sort(activeTickets.filter(t => t.status_category === 'Done')),
    };
  }, [activeTickets]);

  const handleDragStart = useCallback((e: React.DragEvent, ticket: Ticket) => {
    dragTicketRef.current = ticket;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', ticket.key);
    // Slight delay to allow the drag image to render
    requestAnimationFrame(() => {
      const target = e.target as HTMLElement;
      target.style.opacity = '0.4';
    });
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    setDragOverCol(null);
    dragTicketRef.current = null;
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetCategory: string) => {
    e.preventDefault();
    setDragOverCol(null);
    const ticket = dragTicketRef.current;
    if (!ticket) return;
    if (ticket.status_category === targetCategory) return;

    // Map category to a target status name for transition
    const statusMap: Record<string, string> = {
      'To Do': 'To Do',
      'In Progress': 'In Progress',
      'Done': 'Done',
    };
    const targetStatus = statusMap[targetCategory];
    if (targetStatus) {
      onTransition(ticket.key, targetStatus);
    }
    dragTicketRef.current = null;
  }, [onTransition]);

  const handleDragOverColumn = useCallback((colId: string) => {
    setDragOverCol(colId);
  }, []);

  return (
    <div
      className="flex gap-4 overflow-x-auto pb-4"
      onDragEnd={handleDragEnd}
    >
      {COLUMNS.map(col => (
        <div
          key={col.id}
          className="flex-1 min-w-0"
          onDragOver={() => handleDragOverColumn(col.id)}
        >
          <KanbanColumn
            column={col}
            tickets={grouped[col.id]}
            count={grouped[col.id].length}
            onDrop={handleDrop}
            onDragStart={handleDragStart}
            dragOverCol={dragOverCol}
          />
        </div>
      ))}
    </div>
  );
}
