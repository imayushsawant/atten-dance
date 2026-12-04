import { useId, useLayoutEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@/components/icons';

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
};

export function AppDialog({ title, onClose, children, onKeyDown }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={onKeyDown}
    >
      <header className="app-dialog-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button icon-button-quiet" onClick={onClose} aria-label="Close dialog">
          <CloseIcon aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>,
    document.body,
  );
}
