import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, type CommunitySemester } from '@/lib/api';

function SemesterCard({ item }: { item: CommunitySemester }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [copyId, setCopyId] = useState('');
  const yearLabel = /^\d{4}$/.test(item.year) ? `Class of ${item.year}` : item.year;

  async function start() {
    setPending(true);
    setError('');
    try {
      const { name, threshold, calculationMethod, subjects } = item;
      let id = copyId;
      if (!id) {
        const copy = await api.semesters.create({ name, threshold, calculationMethod, subjects, sourceListingId: item.id });
        id = copy.id;
        setCopyId(id);
      }
      await api.semesters.activate(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to import your semester.');
      setPending(false);
    }
  }

  return (
    <article className="app-panel p-5 [overflow-wrap:anywhere]">
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <div>
          <p className="text-xs text-text-secondary">{item.college}</p>
          <h2 className="font-heading text-xl my-1">{item.name}</h2>
          <p className="text-sm text-text-secondary">{item.department} · {yearLabel}
            {item.semesterNumber && ` · Semester ${item.semesterNumber}`}
          </p>
        </div>
        <div className="sm:text-right sm:max-w-[35%]">
          <p className="text-xs text-text-muted">Created by</p>
          <p className="text-sm font-medium">{item.creator}{item.mine && ' (you)'}</p>
        </div>
      </div>
      <details className="mt-4 border-t border-border-strong pt-3 text-sm">
        <summary className="cursor-pointer font-medium">Preview {item.subjects.length} {item.subjects.length === 1 ? 'subject' : 'subjects'}</summary>
        <ul className="my-4 space-y-2">
          {item.subjects.map((subject, index) => (
            <li key={index} className="flex justify-between gap-3">
              {subject.name}
              <span className="text-text-secondary shrink-0">
                {[subject.hasLecture && 'Lecture', subject.hasLab && 'Lab'].filter(Boolean).join(' + ')}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-text-secondary">
          {item.threshold}% target · {item.calculationMethod === 'split_average' ? '50/50 split' : 'Total sessions'}
        </p>
        {item.mine ? <Link className="app-button mt-4" to="/semesters">Manage listing</Link> : (
          <>
            <p className="mt-3 text-xs text-text-secondary">Starting makes this copy your active semester. Your previous records stay in Semesters.</p>
            <div className="flex flex-wrap justify-end gap-2 mt-4">
              {!copyId && <button className="app-button" disabled={pending}
                onClick={() => navigate('/semesters/new', { state: { template: item } })}>Customize copy</button>}
              <button className="app-button app-button-primary" disabled={pending} onClick={start}>
                {pending ? 'Starting…' : copyId ? 'Retry activation' : 'Import and start'}
              </button>
            </div>
            {error && <p role="alert" className="text-risk mt-2">{error}</p>}
          </>
        )}
      </details>
    </article>
  );
}

export default function Community() {
  const [params] = useSearchParams();
  const listing = params.get('listing');
  const [items, setItems] = useState<CommunitySemester[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let current = true;
    api.semesters.community().then(rows => { if (current) setItems(rows); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, []);

  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = items?.filter(item => {
    if (listing) return item.id === listing;
    const text = [item.name, item.college, item.department, item.year, item.creator, item.semesterNumber,
      ...item.subjects.map(s => s.name)].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <header>
        <h1 className="font-heading text-3xl">Community semesters</h1>
        <p className="text-sm mt-1 text-text-secondary">Find your class and preview the subjects before starting your own copy.</p>
      </header>
      {listing ? <Link to="/community" className="text-sm underline">Browse all community semesters</Link>
        : <input type="search" className="app-field w-full" aria-label="Search community semesters"
        placeholder="Search college, department, semester or subject" value={query}
        onChange={event => setQuery(event.target.value)} />}
      {failed ? <p role="alert">Couldn’t load semesters. <button className="underline" onClick={() => window.location.reload()}>Try again</button></p>
        : !matches ? <p role="status">Loading semesters…</p>
        : !matches.length ? <p role="status">{listing ? 'This listing is no longer available.'
          : items?.length ? 'No matches. Try a shorter search.' : 'No semesters have been shared yet.'}</p>
        : matches.map(item => <SemesterCard key={item.id} item={item} />)}
      <Link to="/semesters" className="app-button">Share or manage your semesters</Link>
    </div>
  );
}
