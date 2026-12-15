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
    <div className="mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-1 py-2 text-sm font-semibold cursor-pointer select-none"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <ChevronRight
          size={16}
          className="transition-transform duration-200"
          style={{
            transform: open ? 'rotate(90deg)' : undefined,
            color: 'var(--color-text-muted)',
          }}
        />
        <span>{title}</span>
        <span
          className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full"
          style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-muted)' }}
        >
          {tickets.length}
        </span>
        {badge && (
          <span
            className="text-[11px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}
          >
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div className="flex flex-col gap-2 ml-1">
          {tickets.map(t => (
            <TicketCard key={`${t.key}-${t.synced_for}`} ticket={t} onTransition={onTransition} />
          ))}
        </div>
      )}
    </div>
  );
}
