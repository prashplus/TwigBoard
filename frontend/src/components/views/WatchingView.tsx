import type { Ticket } from '../../types';
import { TicketGroup } from '../TicketGroup';

interface Props {
  tickets: Ticket[];
  onTransition: (key: string, status: string) => void;
}

export function WatchingView({ tickets, onTransition }: Props) {
  const watching = tickets.filter(t => t.bucket === 'watching');

  const byAssignee = new Map<string, Ticket[]>();
  for (const t of watching) {
    const assignee = t.assignee || 'Unassigned';
    const group = byAssignee.get(assignee) ?? [];
    group.push(t);
    byAssignee.set(assignee, group);
  }

  const entries = [...byAssignee.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div>
      {entries.map(([assignee, items]) => (
        <TicketGroup
          key={assignee}
          title={`Assigned to: ${assignee}`}
          tickets={items}
          onTransition={onTransition}
        />
      ))}
      {entries.length === 0 && (
        <p className="text-sm text-center py-12" style={{ color: 'var(--color-text-muted)' }}>
          No watched or reported tickets waiting on others.
        </p>
      )}
    </div>
  );
}
