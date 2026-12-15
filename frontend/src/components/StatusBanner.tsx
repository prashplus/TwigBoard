import { AlertTriangle, Terminal } from 'lucide-react';
import type { HealthStatus } from '../types';

interface Props {
  health: HealthStatus | null;
}

export function StatusBanner({ health }: Props) {
  if (!health) return null;

  if (!health.twg_installed) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 text-sm"
        style={{ background: '#fef2f2', color: '#991b1b', borderBottom: '1px solid #fecaca' }}>
        <AlertTriangle size={18} />
        <div>
          <strong>twg CLI not found.</strong>{' '}
          Install it and authenticate before using Twig Board.
          <code className="ml-2 px-1.5 py-0.5 rounded text-xs"
            style={{ background: '#fee2e2' }}>
            npm install -g @anthropic/twg &amp;&amp; twg login
          </code>
        </div>
      </div>
    );
  }

  if (!health.auth_ok && !health.mock_mode) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 text-sm"
        style={{ background: '#fffbeb', color: '#92400e', borderBottom: '1px solid #fde68a' }}>
        <Terminal size={18} />
        <div>
          <strong>twg authentication required.</strong>{' '}
          {health.auth_message || 'Run the following command in your terminal:'}
          <code className="ml-2 px-1.5 py-0.5 rounded text-xs"
            style={{ background: '#fef3c7' }}>
            twg login --force
          </code>
        </div>
      </div>
    );
  }

  return null;
}
