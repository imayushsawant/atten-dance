import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '@/lib/api';
import type { Subject, AttendanceRecord } from '@/lib/api';
import {
  BookOpenIcon,
  FlaskConicalIcon,
  HistoryIcon,
  TrashIcon,
  CheckIcon,
  CloseIcon,
} from '@/components/icons';
import { cn } from '@/lib/utils';
import { AppDialog } from '@/components/app-dialog';
import { SearchIcon } from '@/components/icons';
import { format } from 'date-fns';

export interface HistoryPageProps {
  injectedSubjects?: Subject[];
  injectedRecords?: AttendanceRecord[];
  onDeleteRecord?: (id: string) => void;
  isDemo?: boolean;
  hideHeader?: boolean;
}

export default function HistoryPage({
  injectedSubjects,
  injectedRecords,
  onDeleteRecord,
  isDemo,
  hideHeader,
}: HistoryPageProps = {}) {
  const [subjects, setSubjects] = useState<Subject[]>(injectedSubjects || []);
  const [records, setRecords] = useState<AttendanceRecord[]>(injectedRecords || []);
  const [loading, setLoading] = useState(!injectedSubjects);
  const [noSemester, setNoSemester] = useState(false);
  const [semesterId, setSemesterId] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const initSubjectId = searchParams.get('subjectId');

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    injectedSubjects && injectedSubjects.length > 0 ? injectedSubjects[0].id : null
  );
  const [selectedType, setSelectedType] = useState<'lecture' | 'lab'>('lecture');
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    if (injectedSubjects && injectedRecords) {
      setSubjects(injectedSubjects);
      setRecords(injectedRecords);
      if (!selectedSubjectId && injectedSubjects.length > 0) {
        setSelectedSubjectId(injectedSubjects[0].id);
        setSelectedType(injectedSubjects[0].hasLecture ? 'lecture' : 'lab');
      }
      setLoading(false);
      return;
    }
    loadData();
  }, [injectedSubjects, injectedRecords]);

  async function loadData() {
    try {
      const active = await api.semesters.getActive();
      if (!active) {
        setNoSemester(true);
        setLoading(false);
        return;
      }
      setSemesterId(active.id);
      setSubjects(active.subjects || []);
      
      const allRecords = await api.attendance.getBySemester(active.id);
      setRecords(allRecords);

      if (active.subjects && active.subjects.length > 0) {
        const targetId = initSubjectId && active.subjects.find(s => s.id === initSubjectId) 
          ? initSubjectId 
          : active.subjects[0].id;
        
        setSelectedSubjectId(targetId);
        const targetSubj = active.subjects.find(s => s.id === targetId);
        setSelectedType(targetSubj?.hasLecture ? 'lecture' : 'lab');
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (isDemo && onDeleteRecord) {
      onDeleteRecord(id);
      setRecords(prev => prev.filter(r => r.id !== id));
      return;
    }
    try {
      await api.attendance.delete(id);
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch {
      // ignore
    }
  }

  const selectedSubject = useMemo(() => {
    return subjects.find(s => s.id === selectedSubjectId) || null;
  }, [subjects, selectedSubjectId]);

  const filteredRecords = useMemo(() => {
    if (!selectedSubjectId) return [];
    return records
      .filter(r => r.subjectId === selectedSubjectId && r.type === selectedType)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, selectedSubjectId, selectedType]);

  const search = query.trim().toLowerCase();
  const visibleRecords = search
    ? filteredRecords.filter(record => {
        const dateLabel = format(new Date(record.date + 'T00:00:00'), 'EEEE, MMMM d, yyyy').toLowerCase();
        const status = record.status === 'attended' ? 'present attended' : 'bunked skipped';
        return dateLabel.includes(search) || record.date.includes(search) || status.includes(search);
      })
    : filteredRecords;

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-9 w-56 rounded shimmer" />
        </div>
        <div className="h-12 rounded-xl shimmer" />
        <div className="h-64 rounded-xl shimmer" />
      </div>
    );
  }

  if (noSemester) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center max-w-md mx-auto py-12">
        <h1 className="font-heading text-2xl font-normal text-text-primary mb-2">
          History Unavailable
        </h1>
        <p className="text-sm text-text-secondary">
          Create or select an active semester first.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-8 max-w-4xl mx-auto", hideHeader && "space-y-6 max-w-none")}>
      {/* Header */}
      {!hideHeader && (
        <div>
          <h1 className="font-heading text-3xl font-normal text-text-primary mt-1">
            Attendance log verification
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Inspect individual logged sessions, cross-check class dates, and remove mistaken entries.
          </p>
        </div>
      )}

      <div className="app-tab-strip" role="group" aria-label="Subject">
        {subjects.map(subject => (
          <button
            key={subject.id}
            type="button"
            aria-pressed={selectedSubjectId === subject.id}
            onClick={() => {
              setSelectedSubjectId(subject.id);
              setSelectedType(subject.hasLecture ? 'lecture' : 'lab');
            }}
          >
            {subject.name}
          </button>
        ))}
      </div>

      {/* Subject Ledger Container */}
      {selectedSubject && (
        <div className="app-panel dashboard-table-panel">
          <div className="p-5">
            <div>
              <h2 className="font-heading text-xl font-normal text-text-primary mt-0.5">
                {selectedSubject.name}
              </h2>
              <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                <span>Conducted: <strong className="text-text-primary font-medium">{filteredRecords.length}</strong></span>
                <span>•</span>
                <span>Attended: <strong className="text-ok font-medium">{filteredRecords.filter(r => r.status === 'attended').length}</strong></span>
                <span>•</span>
                <span>Skipped: <strong className="text-risk font-medium">{filteredRecords.filter(r => r.status === 'skipped').length}</strong></span>
              </div>
            </div>
            
          </div>
          <div className="table-toolbar flex flex-wrap items-center gap-3 px-5 pb-4">
            <div className="app-tab-strip" role="group" aria-label="Session type">
              <button type="button" onClick={() => setSelectedType('lecture')} aria-pressed={selectedType === 'lecture'} disabled={!selectedSubject.hasLecture}>
                <BookOpenIcon size={15} aria-hidden="true" /> Lectures
              </button>
              <button type="button" onClick={() => setSelectedType('lab')} aria-pressed={selectedType === 'lab'} disabled={!selectedSubject.hasLab}>
                <FlaskConicalIcon size={15} aria-hidden="true" /> Labs
              </button>
            </div>
            <label className="search-control">
              <SearchIcon aria-hidden="true" />
              <input type="search" aria-label="Search records" placeholder="Search by date or status" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
          </div>

          {/* Records Table */}
          {visibleRecords.length === 0 ? (
            <div className="text-center m-5 py-12 rounded-lg border border-border-subtle border-dashed bg-panel/20">
              <HistoryIcon className="h-8 w-8 text-text-muted mx-auto mb-2 opacity-50" />
              <p className="font-heading text-base font-normal text-text-primary">{search ? 'No matching records' : 'No records logged'}</p>
              <p className="text-xs text-text-muted mt-0.5">
                {search ? 'Try a different date or status.' : 'No attendance sessions recorded for ' + selectedType + 's yet.'}
              </p>
            </div>
          ) : (
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Attendance history table">
              <table className="app-table">
                <thead>
                  <tr className="border-b border-border-subtle text-[11px] font-semibold tracking-[0.18em] text-text-muted uppercase">
                    <th className="py-3 pr-4 font-semibold">Date Logged</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 pl-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {visibleRecords.map(record => {
                    const isAttended = record.status === 'attended';
                    return (
                      <tr key={record.id} className="hover:bg-panel/40 transition-colors">
                        <td className="py-3.5 pr-4 font-medium text-text-primary">
                          {format(new Date(record.date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="status-badge" data-tone={isAttended ? 'positive' : 'negative'}>
                            {isAttended ? <CheckIcon className="h-3 w-3" /> : <CloseIcon className="h-3 w-3" />}
                            {isAttended ? 'Present' : 'Bunked'}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <button
                            onClick={() => isDemo ? handleDelete(record.id) : setPendingDelete(record.id)}
                            className="icon-button icon-button-quiet hover:text-risk"
                            aria-label="Delete record"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {pendingDelete && (
        <AppDialog title="Delete attendance record?" onClose={() => setPendingDelete(null)}>
          <p className="text-text-secondary">This removes the session from your attendance totals.</p>
          <div className="app-dialog-footer">
            <button type="button" className="app-button" onClick={() => setPendingDelete(null)}>Cancel</button>
            <button type="button" className="app-button app-button-danger" onClick={() => {
              void handleDelete(pendingDelete);
              setPendingDelete(null);
            }}>Delete record</button>
          </div>
        </AppDialog>
      )}
    </div>
  );
}
