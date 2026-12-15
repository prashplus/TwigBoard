import type { Ticket } from '../../types';
import { TicketGroup } from '../TicketGroup';

interface Props {
  tickets: Ticket[];
  onTransition: (key: string, status: string) => void;
}

export function ProjectView({ tickets, onTransition }: Props) {
  const nonDone = tickets.filter(t => t.bucket !== 'recent_done');

  const byProject = new Map<string, Ticket[]>();
  for (const t of nonDone) {
    const key = t.project_key;
    const group = byProject.get(key) ?? [];
    group.push(t);
    byProject.set(key, group);
  }

  const entries = [...byProject.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div>
      {entries.map(([proj, items]) => (
        <TicketGroup
          key={proj}
          title={`${proj} \u2014 ${items[0]?.project_name ?? proj}`}
          tickets={items}
          onTransition={onTransition}
        />
      ))}
      {entries.length === 0 && (
        <p className="text-sm text-center py-12" style={{ color: 'var(--color-text-muted)' }}>
          No tickets found. Try syncing first.
        </p>
      )}
    </div>
  );
}
