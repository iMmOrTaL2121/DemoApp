import type { ReactNode } from 'react';
import { Film } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="state-container" role="status">
      <div className="state-icon-wrap">{icon ?? <Film size={26} />}</div>
      <h2 className="state-title">{title}</h2>
      <p className="state-message">{message}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
