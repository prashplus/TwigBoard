import { AlertTriangle, Terminal } from 'lucide-react';
import type { HealthStatus } from '../types';

interface Props {
  health: HealthStatus | null;
}

export function StatusBanner({ health }: Props) {
  if (!health) return null;
  if (health.twg_installed && health.auth_ok) return null;

  const message = !health.twg_installed
    ? 'twg CLI not found on PATH. Install it to sync with Jira.'
    : health.auth_message || 'twg authentication required.';

  const command = !health.twg_installed
    ? 'npm install -g @anthropic/twg'
    : 'twg login --force';

  return (
    <div
      className="flex items-center gap-3 px-5 py-3 mx-5 mt-3 rounded-lg"
      style={{
        background: 'rgba(239, 68, 68, 0.08)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
      }}
    >
      <AlertTriangle size={16} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
      <div className="flex-1">
        <p className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>
          {message}
        </p>
        <div
          className="flex items-center gap-2 mt-1.5 px-3 py-1.5 rounded-md text-xs font-mono w-fit"
          style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}
        >
          <Terminal size={12} />
          <code>{command}</code>
        </div>
      </div>
    </div>
  );
}
