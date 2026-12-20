import { AlertTriangleIcon } from '@/components/icons';

export function RequestError({ title, message, onRetry, disabled }: {
  title: string;
  message: string;
  onRetry?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="app-panel flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex min-w-0 items-start gap-3" role="alert">
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-risk" aria-hidden="true" />
        <div>
          <p className="font-medium text-text-primary">{title}</p>
          <p className="text-sm text-text-secondary">{message}</p>
        </div>
      </div>
      {onRetry && <button type="button" className="app-button" disabled={disabled} onClick={onRetry}>Try again</button>}
    </div>
  );
}
