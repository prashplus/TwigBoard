import type { Ticket } from '../../types';
import { TicketGroup } from '../TicketGroup';

interface Props {
  tickets: Ticket[];
  onTransition: (key: string, status: string) => void;
}

export function FocusView({ tickets, onTransition }: Props) {
  const assigned = tickets.filter(t => t.bucket === 'assigned');

  const inProgress = assigned.filter(t => t.status_category === 'In Progress');
  const activeSprint = assigned.filter(
    t => t.status_category === 'To Do' && (t.sprint_state === 'active' || t.fix_versions.length > 0)
  );
  const backlog = assigned.filter(
    t => t.status_category === 'To Do' && t.sprint_state !== 'active' && t.fix_versions.length === 0
  );

  return (
    <div>
      <TicketGroup
        title="In Progress / Blocked"
        tickets={inProgress}
        onTransition={onTransition}
      />
      <TicketGroup
        title="Up Next (Active Sprint / Upcoming Release)"
        tickets={activeSprint}
        onTransition={onTransition}
      />
      <TicketGroup
        title="Backlog / Unscheduled"
        tickets={backlog}
        defaultOpen={false}
        onTransition={onTransition}
      />
    </div>
  );
}
