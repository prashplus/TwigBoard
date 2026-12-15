import type { Ticket } from '../../types';
import { TicketGroup } from '../TicketGroup';

interface Props {
  tickets: Ticket[];
  onTransition: (key: string, status: string) => void;
}

export function StandupView({ tickets, onTransition }: Props) {
  const active = tickets.filter(
    t => t.bucket === 'assigned' && t.status_category === 'In Progress'
  );
  const recentDone = tickets.filter(t => t.bucket === 'recent_done');
  const upNext = tickets.filter(
    t => t.bucket === 'assigned' && t.status_category === 'To Do' && t.sprint_state === 'active'
  );

  return (
    <div>
      <TicketGroup
        title="Currently Working On"
        tickets={active}
        onTransition={onTransition}
      />
      <TicketGroup
        title="Completed (Last 7 Days)"
        tickets={recentDone}
        onTransition={onTransition}
      />
      <TicketGroup
        title="Up Next (Active Sprint)"
        tickets={upNext}
        defaultOpen={false}
        onTransition={onTransition}
      />
      {active.length === 0 && recentDone.length === 0 && (
        <p className="text-sm text-center py-12" style={{ color: 'var(--color-text-muted)' }}>
          No standup data. Sync to load your recent work.
        </p>
      )}
    </div>
  );
}
