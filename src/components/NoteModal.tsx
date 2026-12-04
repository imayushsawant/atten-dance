import { useState, useEffect, useId, useMemo } from 'react';
import { AppDialog } from '@/components/app-dialog';
import {
  SaveIcon,
  TrashIcon,
} from '@/components/icons';
import { format, differenceInCalendarDays } from 'date-fns';
import { cn } from '@/lib/utils';

const MAX_NOTE_LENGTH = 200;

type NoteModalProps = {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  formattedDate?: string;
  initialEndDate?: string | null;
  initialContent: string;
  noteId?: string;
  onSave: (content: string, startDate: string, endDate: string) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
};

export default function NoteModal({
  isOpen,
  onClose,
  date,
  initialEndDate,
  initialContent,
  onSave,
  onDelete,
}: NoteModalProps) {
  const [text, setText] = useState(initialContent);
  const [startDate, setStartDate] = useState(date);
  const [endDate, setEndDate] = useState(initialEndDate || date);
  const [saving, setSaving] = useState(false);
  const fieldId = useId();

  useEffect(() => {
    if (isOpen) {
      setText(initialContent);
      setStartDate(date);
      setEndDate(initialEndDate && initialEndDate >= date ? initialEndDate : date);
    }
  }, [isOpen, date, initialEndDate, initialContent]);


  const durationDays = useMemo(() => {
    try {
      const start = new Date(startDate + 'T00:00:00');
      const end = new Date(endDate + 'T00:00:00');
      const diff = differenceInCalendarDays(end, start);
      return Math.max(1, diff + 1);
    } catch {
      return 1;
    }
  }, [startDate, endDate]);

  const dateRangeSummary = useMemo(() => {
    try {
      const start = new Date(startDate + 'T00:00:00');
      const end = new Date(endDate + 'T00:00:00');
      if (startDate === endDate) {
        return `${format(start, 'EEE, MMMM d, yyyy')} • 1 day`;
      }
      return `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')} • ${durationDays} ${durationDays === 1 ? 'day' : 'days'}`;
    } catch {
      return '';
    }
  }, [startDate, endDate, durationDays]);

  function handleStartDateChange(newStart: string) {
    setStartDate(newStart);
    if (endDate < newStart) {
      setEndDate(newStart);
    }
  }

  function handleEndDateChange(newEnd: string) {
    if (newEnd < startDate) {
      setEndDate(startDate);
    } else {
      setEndDate(newEnd);
    }
  }

  if (!isOpen) return null;

  const charCount = text.length;
  const isOverLimit = charCount > MAX_NOTE_LENGTH;
  const hasChanges =
    text.trim() !== initialContent.trim() ||
    startDate !== date ||
    endDate !== (initialEndDate || date);
  const canSave = Boolean(startDate && endDate) && text.trim().length > 0 && !isOverLimit && (hasChanges || initialContent.trim().length === 0);

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSave(text.trim(), startDate, endDate);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) return;
    setSaving(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canSave && !saving) {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <AppDialog title="Record a note" onClose={onClose} onKeyDown={handleKeyDown}>
      <p className="app-meta mb-4">{dateRangeSummary}</p>
      <div className="form-pair grid grid-cols-2 gap-3 mb-4">
        <label>
          <span className="field-label">Start date</span>
          <input className="w-full" type="date" value={startDate} onChange={(event) => handleStartDateChange(event.target.value)} />
        </label>
        <label>
          <span className="field-label">End date</span>
          <input className="w-full" type="date" min={startDate} value={endDate} onChange={(event) => handleEndDateChange(event.target.value)} />
        </label>
      </div>
      <label htmlFor={fieldId} className="field-label">Note</label>
      <textarea
        id={fieldId}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Add note details for this day…"
        maxLength={MAX_NOTE_LENGTH + 10}
        aria-invalid={isOverLimit}
        aria-describedby={fieldId + '-count'}
        className="w-full min-h-28"
      />
      <div className="mt-2 flex justify-between gap-2">
        <p className="app-meta">Ctrl+Enter to save</p>
        <p id={fieldId + '-count'} className={cn('app-meta tabular-nums', isOverLimit && 'text-risk')}>{charCount}/{MAX_NOTE_LENGTH}</p>
      </div>
      <div className="app-dialog-footer">
        {onDelete && initialContent.trim() && (
          <button type="button" onClick={handleDelete} disabled={saving} className="app-button app-button-danger mr-auto">
            <TrashIcon aria-hidden="true" /> Delete
          </button>
        )}
        <button type="button" onClick={onClose} className="app-button">Cancel</button>
        <button type="button" onClick={handleSave} disabled={!canSave || saving} className="app-button app-button-primary">
          <SaveIcon aria-hidden="true" /> {saving ? 'Saving…' : 'Save note'}
        </button>
      </div>
    </AppDialog>
  );
}
