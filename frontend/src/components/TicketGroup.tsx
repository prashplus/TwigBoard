import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { Ticket } from '../types';
import { TicketCard } from './TicketCard';

interface Props {
  title: string;
  tickets: Ticket[];
  defaultOpen?: boolean;
  badge?: string;
  onTransition: (key: string, status: string) => void;
}

export function TicketGroup({ title, tickets, defaultOpen = true, badge, onTransition }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  if (tickets.length === 0) return null;

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-4 py-2 text-sm font-semibold transition-colors"
        style={{ color: 'var(--color-text-secondary)', background: 'var(--color-bg-secondary)' }}
      >
        <ChevronRight
          size={14}
          className="transition-transform"
          style={{ transform: open ? 'rotate(90deg)' : undefined }}
        />
        {title}
        <span className="text-xs font-normal px-1.5 py-0.5 rounded-full"
          style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-muted)' }}>
          {tickets.length}
        </span>
        {badge && (
          <span className="text-xs font-normal px-1.5 py-0.5 rounded"
            style={{ background: '#dbeafe', color: '#1e40af' }}>
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div>
          {tickets.map(t => (
            <TicketCard key={t.key} ticket={t} onTransition={onTransition} />
          ))}
        </div>
      )}
    </div>
  );
}
