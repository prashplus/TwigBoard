import type { Ticket } from '../../types';
import { TicketGroup } from '../TicketGroup';

interface Props {
  tickets: Ticket[];
  onTransition: (key: string, status: string) => void;
}

export function ReleaseView({ tickets, onTransition }: Props) {
  const nonDone = tickets.filter(t => t.bucket !== 'recent_done');

  // Group by fix version
  const byRelease = new Map<string, Ticket[]>();
  for (const t of nonDone) {
    if (t.fix_versions.length === 0) {
      const group = byRelease.get('Unscheduled') ?? [];
      group.push(t);
      byRelease.set('Unscheduled', group);
    } else {
      for (const v of t.fix_versions) {
        const group = byRelease.get(v) ?? [];
        group.push(t);
        byRelease.set(v, group);
      }
    }
  }

  // Sort: named releases first (alpha), Unscheduled last
  const entries = [...byRelease.entries()].sort((a, b) => {
    if (a[0] === 'Unscheduled') return 1;
    if (b[0] === 'Unscheduled') return -1;
    return a[0].localeCompare(b[0]);
  });

  return (
    <div>
      {entries.map(([release, items]) => {
        const done = items.filter(t => t.status_category === 'Done').length;
        const badge = `${done}/${items.length} done`;
        return (
          <TicketGroup
            key={release}
            title={release}
            tickets={items}
            badge={badge}
            onTransition={onTransition}
          />
        );
      })}
      {entries.length === 0 && (
        <p className="text-sm text-center py-12" style={{ color: 'var(--color-text-muted)' }}>
          No tickets found. Try syncing first.
        </p>
      )}
    </div>
  );
}
