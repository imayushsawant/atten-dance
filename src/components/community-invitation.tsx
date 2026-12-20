import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AppDialog } from '@/components/app-dialog';
import { CommunityClassFields } from '@/components/community-class-fields';
import { api, classDetailsFromForm, communityListingPath, requestErrorMessage, type ListingCandidate,
  type ListingFields, type Semester } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

type Props = { semester: Semester; onClose: (changed: boolean) => void };

export function ListingDialog({ semester, onClose }: Props) {
  const { data } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [review, setReview] = useState<{ fields: ListingFields; candidates: ListingCandidate[] }>();
  const [matchedId, setMatchedId] = useState<string>();
  const current = semester.listing;
  const classDetails = semester.community?.classDetails;
  const close = () => { if (!busy) onClose(Boolean(matchedId)); };

  async function save(fields?: ListingFields & { existingListingId?: string; confirmNew?: boolean }) {
    setBusy(true);
    setError('');
    try {
      if (!fields) {
        await api.semesters.unlist(semester.id);
      } else {
        const result = await api.semesters.publish(semester.id, fields);
        if (result.kind === 'review') {
          setReview({ fields, candidates: result.candidates });
          return;
        }
        if (result.kind === 'matched') {
          setMatchedId(result.listingId);
          setReview(undefined);
          return;
        }
      }
      onClose(true);
    } catch (err) {
      setError(requestErrorMessage(err, 'Could not save the community listing.', true));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppDialog title={current ? 'Manage community listing' : 'Contribute to the Community'} onClose={close}>
      {matchedId ? (
        <>
          <p className="text-sm text-text-secondary">Your semester already has a Community listing.</p>
          <div className="app-dialog-footer">
            <button type="button" className="app-button" onClick={close}>Done</button>
            <Link to={communityListingPath(matchedId)} className="app-button app-button-primary"
              onClick={() => onClose(true)}>View listing</Link>
          </div>
        </>
      ) : (
        <>
          <form hidden={Boolean(review)} onSubmit={event => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            void save({ ...(classDetails ?? classDetailsFromForm(form)), name: String(form.get('name')) });
          }}>
            <p className="text-sm text-text-secondary mb-4">
              Signed-in students can see your name ({data?.user.name}) and copy your subjects and attendance settings.
              Your records and notes stay private.
            </p>
            {classDetails ? (
              <p className="mb-3 text-sm text-text-secondary">
                {classDetails.college} · {classDetails.department} · Class of {classDetails.year} · Semester {classDetails.semesterNumber}
              </p>
            ) : <CommunityClassFields values={current ?? undefined} />}
            <label className="mt-3 grid gap-1 text-sm">
              Semester name
              <input type="text" name="name" required maxLength={120} pattern=".*\S.*" defaultValue={current?.name ?? semester.name} />
            </label>
            {error && !review && <p role="alert" className="text-risk mt-2">{error}</p>}
            <div className="app-dialog-footer">
              {current && <button type="button" className="app-button app-button-danger" disabled={busy}
                onClick={() => void save()}>Unlist</button>}
              <button type="button" className="app-button" disabled={busy} onClick={close}>Cancel</button>
              <button className="app-button app-button-primary" disabled={busy}>
                {current ? 'Update listing' : 'List semester'}
              </button>
            </div>
          </form>
          {review && (
            <>
              <p className="text-sm mb-3 text-text-secondary">Do any of these existing listings describe your semester?</p>
              <ul className="space-y-2">
                {review.candidates.map(candidate => (
                  <li key={candidate.id} className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link to={communityListingPath(candidate.id)} className="text-sm underline" target="_blank" rel="noopener">{candidate.name}</Link>
                      <p className="text-xs text-text-secondary">{candidate.college} · {candidate.department} · {candidate.year}</p>
                    </div>
                    <button type="button" className="app-button" disabled={busy}
                      onClick={() => void save({ ...review.fields, existingListingId: candidate.id })}>Use this listing</button>
                  </li>
                ))}
              </ul>
              {error && <p role="alert" className="text-risk mt-2">{error}</p>}
              <div className="app-dialog-footer">
                <button type="button" className="app-button" disabled={busy}
                  onClick={() => { setReview(undefined); setError(''); }}>Back</button>
                <button type="button" className="app-button app-button-primary" disabled={busy}
                  onClick={() => void save({ ...review.fields, confirmNew: true })}>List a different semester</button>
              </div>
            </>
          )}
        </>
      )}
    </AppDialog>
  );
}

export function CommunityInvitation() {
  const { pathname } = useLocation();
  const [invite, setInvite] = useState<{ semester: Semester; kind: 'initial' | 'reminder' } | null>(null);

  useEffect(() => {
    let current = true;
    const claim = (attendanceSaved: boolean) => {
      void api.semesters.claimCommunityPrompt(attendanceSaved).then(prompt => {
        if (current && prompt) setInvite(prompt);
      }).catch(() => {});
    };
    const afterSave = () => claim(true);
    const onDashboard = pathname === '/dashboard' ? window.setTimeout(() => claim(false), 0) : undefined;
    window.addEventListener('attendance-saved', afterSave);
    return () => {
      current = false;
      window.clearTimeout(onDashboard);
      window.removeEventListener('attendance-saved', afterSave);
    };
  }, [pathname]);

  useEffect(() => {
    if (invite?.kind !== 'reminder') return;
    const timer = window.setTimeout(() => setInvite(null), 12000);
    return () => window.clearTimeout(timer);
  }, [invite]);

  if (!invite) return null;
  if (invite.kind === 'reminder') {
    return (
      <div className="app-toast workspace-toast community-reminder">
        <span role="status">Your semester is still open for contributions.</span>
        <button type="button" className="underline" onClick={() => setInvite({ ...invite, kind: 'initial' })}>Contribute</button>
        <button type="button" className="underline" onClick={() => setInvite(null)}>Dismiss</button>
      </div>
    );
  }
  return <ListingDialog semester={invite.semester} onClose={() => setInvite(null)} />;
}
