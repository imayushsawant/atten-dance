import { ListingDialog } from '@/components/community-invitation';
import { useEffect, useState } from 'react';
import { AppDialog } from '@/components/app-dialog';
import { RequestError } from '@/components/request-error';
import { Link } from 'react-router';
import {
  PlusIcon,
  TrashIcon,
  CheckIcon,
  GraduationCapIcon,
  EditIcon,
  PowerIcon,
  ShareIcon,
  DownloadIcon,
  CopyIcon,
} from '@/components/icons';
import { ApiError, api, communityListingPath, requestErrorMessage } from '@/lib/api';
import type { Semester } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function SemesterList() {
  const [listing, setListing] = useState<Semester | null>(null);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState<{ message: string; retry: () => void } | null>(null);
  const [actionPending, setActionPending] = useState(false);
  const [endConfirmId, setEndConfirmId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadSemesters();
  }, []);

  async function loadSemesters(showLoading = true) {
    if (showLoading) setLoading(true);
    setLoadError('');
    try {
      const data = await api.semesters.list();
      setSemesters(data);
    } catch (error) {
      setLoadError(requestErrorMessage(error, 'The semester list is temporarily unavailable. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  async function runAction(action: () => Promise<void>, fallback: string) {
    if (actionPending) return;
    setActionPending(true);
    setActionError(null);
    try {
      await action();
    } catch (error) {
      setActionError({
        message: requestErrorMessage(error, fallback),
        retry: () => void runAction(action, fallback),
      });
    } finally {
      setActionPending(false);
    }
  }

  function handleActivate(id: string) {
    return runAction(async () => {
      await api.semesters.activate(id);
      await loadSemesters(false);
    }, 'Could not activate the semester. Please try again.');
  }

  async function handleDeactivate(id: string) {
    setEndConfirmId(null);
    await runAction(async () => {
      await api.semesters.deactivate(id);
      await loadSemesters(false);
    }, 'Could not end the semester. Please try again.');
  }

  async function handleDelete(id: string) {
    setDeleteConfirmId(null);
    await runAction(async () => {
      try {
        await api.semesters.delete(id);
      } catch (error) {
        // A retry can find that the first request already deleted the semester.
        if (!(error instanceof ApiError && error.status === 404)) throw error;
      }
      await loadSemesters(false);
    }, 'Could not delete the semester. Please try again.');
  }

  function handleShare(id: string) {
    return runAction(async () => {
      const res = await api.semesters.share(id);
      setShareCode(res.shareCode);
    }, 'Could not get the share code. Please try again.');
  }

  function closeImport() {
    setImportModalOpen(false);
    setImportCode('');
    setImportError('');
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!importCode.trim()) return;
    setImporting(true);
    setImportError('');
    try {
      await api.semesters.import(importCode.trim());
      setImportModalOpen(false);
      setImportCode('');
      await loadSemesters(false);
    } catch (error) {
      setImportError(requestErrorMessage(error, 'Could not import the semester. Please try again.', true));
    } finally {
      setImporting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto animate-fade-in">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-9 w-48 rounded shimmer" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 rounded-xl shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {listing && <ListingDialog semester={listing} onClose={changed => {
        setListing(null);
        if (changed) void loadSemesters();
      }} />}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-normal text-text-primary mt-1">
            Manage semesters
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Configure terms, active subjects, and target attendance thresholds.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3.5 py-2 text-xs font-medium text-text-secondary hover:bg-panel hover:text-text-primary transition-colors"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            Import
          </button>
          <Link
            to="/semesters/new"
            className="app-button app-button-primary"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            New Semester
          </Link>
        </div>
      </div>

      {actionError && <RequestError title="Semester action failed" message={actionError.message}
        onRetry={actionError.retry} disabled={actionPending} />}
      {loadError && <RequestError title="Could not load semesters" message={loadError}
        onRetry={() => void loadSemesters()} />}
      {loadError && semesters.length === 0 ? null : semesters.length === 0 ? (
        <div className="app-panel p-12 text-center">
          <GraduationCapIcon className="h-10 w-10 text-text-muted mx-auto mb-3 opacity-60" />
          <h2 className="font-heading text-xl font-normal text-text-primary mb-1">No semesters enrolled</h2>
          <p className="text-xs text-text-secondary mb-6">Create your first semester to begin logging attendance.</p>
          <Link
            to="/semesters/new"
            className="app-button app-button-primary"
          >
            <PlusIcon className="h-4 w-4" />
            Create Semester
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {semesters.map((sem) => (
            <div
              key={sem.id}
              className={cn(
                'app-panel p-5 transition-colors',
                sem.isActive && 'border-accent/40 dark:border-accent/40 bg-panel/30'
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
                      sem.isActive
                        ? 'bg-primary text-on-primary'
                        : 'bg-chip text-text-muted'
                    )}
                  >
                    <GraduationCapIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-medium text-text-primary">
                        {sem.name}
                      </h3>
                      {sem.isActive && (
                        <span className="status-badge" data-tone="positive">
                          Active
                        </span>
                      )}
                      <span className="status-badge shrink-0">
                        {sem.calculationMethod === 'total_sessions' ? 'Total Sessions' : '50 / 50 Split'}
                      </span>
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">
                      Target Threshold: {sem.threshold}%
                    </p>
                    {sem.community?.listingId && !sem.listing ? (
                      <Link className="mt-2 inline-block text-xs underline underline-offset-4"
                        to={communityListingPath(sem.community.listingId)}>View listing</Link>
                    ) : (
                      <button className="mt-2 text-xs underline underline-offset-4" onClick={() => setListing(sem)}>
                        {sem.listing ? 'Manage community listing' : 'List in community'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                  <button
                    onClick={() => handleShare(sem.id)}
                    disabled={actionPending}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 text-xs font-medium text-text-secondary hover:bg-panel hover:text-text-primary transition-colors"
                    title="Share semester"
                  >
                    <ShareIcon className="h-3.5 w-3.5" />
                    Share
                  </button>
                  <Link
                    to={`/semesters/${sem.id}/edit`}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 text-xs font-medium text-text-secondary hover:bg-panel hover:text-text-primary transition-colors"
                  >
                    <EditIcon className="h-3.5 w-3.5" />
                    Edit
                  </Link>

                  {sem.isActive ? (
                    <button
                      onClick={() => setEndConfirmId(sem.id)}
                      className="flex h-8 items-center gap-1.5 rounded-md border border-warn/30 bg-warn/10 px-2.5 text-xs font-medium text-warn hover:bg-warn/20 transition-colors"
                      title="End semester"
                    >
                      <PowerIcon className="h-3.5 w-3.5" />
                      End
                    </button>
                  ) : (
                    <button
                      onClick={() => handleActivate(sem.id)}
                      disabled={actionPending}
                      className="flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-card px-2.5 text-xs font-medium text-text-secondary hover:bg-ok-bg hover:text-ok transition-colors"
                    >
                      <CheckIcon className="h-3.5 w-3.5" />
                      Activate
                    </button>
                  )}

                  <button
                    onClick={() => setDeleteConfirmId(sem.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-text-muted hover:bg-risk-bg hover:text-risk transition-colors"
                    title="Delete semester"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {endConfirmId && (
        <AppDialog title="End semester?" onClose={() => setEndConfirmId(null)}>
          <p className="text-text-secondary">Ending the semester pauses attendance tracking. You can reactivate it at any time.</p>
          <div className="app-dialog-footer">
            <button type="button" onClick={() => setEndConfirmId(null)} className="app-button">Cancel</button>
            <button type="button" onClick={() => handleDeactivate(endConfirmId)} className="app-button app-button-primary">End semester</button>
          </div>
        </AppDialog>
      )}

      {deleteConfirmId && (
        <AppDialog title="Delete semester?" onClose={() => setDeleteConfirmId(null)}>
          <p className="text-text-secondary">This permanently removes the semester and all logged attendance records.</p>
          <div className="app-dialog-footer">
            <button type="button" onClick={() => setDeleteConfirmId(null)} className="app-button">Cancel</button>
            <button type="button" onClick={() => handleDelete(deleteConfirmId)} className="app-button app-button-danger">Delete permanently</button>
          </div>
        </AppDialog>
      )}

      {shareCode && (
        <AppDialog title="Share semester" onClose={() => setShareCode(null)}>
          <p className="text-text-secondary mb-4">Friends can use this code to copy your subject setup. Your attendance records stay private.</p>
          <div className="inset-panel flex items-center justify-between gap-3 p-3">
            <span className="font-mono text-xl font-bold tracking-widest">{shareCode}</span>
            <button
              type="button"
              className="app-button"
              onClick={async () => {
                await navigator.clipboard.writeText(shareCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
            </button>
          </div>
          <div className="app-dialog-footer">
            <button type="button" onClick={() => setShareCode(null)} className="app-button">Done</button>
          </div>
        </AppDialog>
      )}

      {importModalOpen && (
        <AppDialog title="Import semester" onClose={closeImport}>
          <p className="text-text-secondary mb-4">Enter a 6-character share code from a classmate to copy their subject setup.</p>
          <form onSubmit={handleImport}>
            <label className="field-label" htmlFor="semester-import-code">Share code</label>
            <input
              id="semester-import-code"
              type="text"
              autoComplete="off"
              placeholder="CODE"
              value={importCode}
              onChange={(event) => setImportCode(event.target.value.toUpperCase())}
              className="w-full font-mono tracking-widest"
              maxLength={6}
              required
            />
            {importError && <p className="mt-2 text-risk" role="alert">{importError}</p>}
            <div className="app-dialog-footer">
              <button type="button" onClick={closeImport} className="app-button">Cancel</button>
              <button type="submit" disabled={importing || !importCode.trim()} className="app-button app-button-primary">
                {importing ? 'Importing…' : 'Import'}
              </button>
            </div>
          </form>
        </AppDialog>
      )}
    </div>
  );
}
