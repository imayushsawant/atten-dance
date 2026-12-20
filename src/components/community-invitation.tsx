import { useEffect, useState } from 'react';
import { AppDialog } from '@/components/app-dialog';
import { api, type Semester } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

const labels = {
  college: 'College name',
  department: 'Department',
  year: 'Expected Graduation Year',
  name: 'Semester name',
} as const;

type Props = {
  semester: Semester;
  onClose: (changed: boolean) => void;
  reminder?: boolean;
};

export function ListingDialog({ semester, onClose, reminder }: Props) {
  const { data } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = semester.listing;
  const savedYear = current?.year ?? '';
  const currentYear = new Date().getFullYear();
  const graduationYears = Array.from({ length: 8 }, (_, index) => String(currentYear + index));

  async function save(form?: FormData) {
    setBusy(true);
    setError('');
    try {
      if (form) {
        await api.semesters.publish(semester.id, {
          name: String(form.get('name')),
          year: String(form.get('year')),
          department: String(form.get('department')),
          college: String(form.get('college')),
        });
      } else {
        await api.semesters.unlist(semester.id);
      }
      onClose(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save listing.');
      setBusy(false);
    }
  }

  return (
    <AppDialog title={current ? 'Manage community listing' : 'Share your semester with classmates?'}
      onClose={() => !busy && onClose(false)}>
      <p className="text-sm text-text-secondary mb-4">
        Signed-in students will see your name ({data?.user.name}), the details below and a copy of
        your current subjects and attendance settings. Your records and notes stay private.
      </p>
      <form onSubmit={event => { event.preventDefault(); void save(new FormData(event.currentTarget)); }}>
        <div className="grid gap-3">
          {(Object.keys(labels) as Array<keyof typeof labels>).map(key => (
            <label className="grid gap-1 text-sm" key={key}>
              {labels[key]}
              {key === 'year' ? (
                <select name={key} required defaultValue={savedYear}>
                  <option value="" disabled>Select a year</option>
                  {savedYear && !graduationYears.includes(savedYear) && (
                    <option value={savedYear}>{savedYear} (saved)</option>
                  )}
                  {graduationYears.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              ) : (
                <input type="text" name={key} required maxLength={120} pattern=".*\S.*"
                  defaultValue={current?.[key] ?? (key === 'name' ? semester.name : '')} />
              )}
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-muted">
          Your own semester stays unchanged. You can update or remove the listing in Semesters.
        </p>
        {error && <p role="alert" className="text-risk mt-2">{error}</p>}
        <div className="app-dialog-footer">
          {current && <button type="button" className="app-button app-button-danger" disabled={busy}
            onClick={() => void save()}>Unlist</button>}
          <button type="button" className="app-button" disabled={busy}
            onClick={() => onClose(false)}>{reminder ? 'Ask after logging' : 'Cancel'}</button>
          <button className="app-button app-button-primary" disabled={busy}>
            {current ? 'Update listing' : 'List semester'}
          </button>
        </div>
      </form>
    </AppDialog>
  );
}

export function CommunityInvitation() {
  const [invite, setInvite] = useState<{ semester: Semester; stage: 1 | 2 } | null>(null);

  useEffect(() => {
    let current = true;
    api.semesters.list().then(rows => {
      const semester = rows.find(row => row.isActive) ?? rows[0];
      if (current && semester?.communityPrompt === 0 && !semester.listing) {
        setInvite({ semester, stage: 1 });
      }
    }).catch(() => {});
    const afterSave = async () => {
      const semester = await api.semesters.getActive().catch(() => null);
      if (current && semester?.communityPrompt === 1 && !semester.listing) {
        setInvite({ semester, stage: 2 });
      }
    };
    window.addEventListener('attendance-saved', afterSave);
    return () => {
      current = false;
      window.removeEventListener('attendance-saved', afterSave);
    };
  }, []);

  if (!invite) return null;
  return <ListingDialog semester={invite.semester} reminder={invite.stage === 1} onClose={changed => {
    if (!changed) void api.semesters.dismiss(invite.semester.id, invite.stage).catch(() => {});
    setInvite(null);
  }} />;
}
