const API_BASE = '/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function requestErrorMessage(error: unknown, fallback: string, showValidation = false) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return "You're offline. Reconnect and try again.";
  }
  if (error instanceof TypeError) return "Couldn't connect to Atten-Dance. Check your connection and try again.";
  if (error instanceof ApiError && error.status === 401) return 'Your session has expired. Sign in and try again.';
  if (showValidation && error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return error.message;
  }
  return fallback;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiError(error.error || `HTTP ${res.status}`, res.status);
  }
  return res.json();
}

// ─── Types ───────────────────────────────────────────────
export type CalculationMethod = 'total_sessions' | 'split_average';

export type ClassDetails = { college: string; department: string; year: string; semesterNumber: number };
export type ListingFields = ClassDetails & { name: string };
export type Listing = Omit<ListingFields, 'semesterNumber'> & Pick<Semester, 'threshold' | 'calculationMethod'> & {
  id: string;
  semesterNumber?: number;
  subjects: Pick<Subject, 'name' | 'hasLecture' | 'hasLab'>[];
};
export type CommunitySemester = Listing & { creator: string; mine: boolean };
export type ListingCandidate = Pick<Listing, 'id' | 'name' | 'college' | 'department' | 'year'>;
type Publication = { kind: 'published' | 'matched'; listingId: string }
  | { kind: 'review'; candidates: ListingCandidate[] };

export function communityListingPath(id: string) {
  return `/community?listing=${encodeURIComponent(id)}`;
}

export function classDetailsFromForm(form: FormData): ClassDetails {
  return {
    college: String(form.get('college') ?? ''), department: String(form.get('department') ?? ''),
    year: String(form.get('year') ?? ''), semesterNumber: Number(form.get('semesterNumber')),
  };
}

export type Semester = {
  id: string;
  name: string;
  isActive: boolean;
  threshold: number;
  calculationMethod: CalculationMethod;
  createdAt: string;
  subjects?: Subject[];
  listing?: Listing | null;
  community?: { classDetails: ClassDetails | null; listingId: string | null };
};

export type Subject = {
  id: string;
  semesterId: string;
  name: string;
  hasLecture: boolean;
  hasLab: boolean;
};

export type AttendanceRecord = {
  id: string;
  subjectId: string;
  semesterId: string;
  type: 'lecture' | 'lab';
  status: 'attended' | 'skipped';
  date: string;
  orderIndex: number;
  createdAt: string;
};

export type Note = {
  id: string;
  date: string;
  endDate?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type SubjectStats = {
  subjectId: string;
  subjectName: string;
  lecture: { attended: number; total: number; percentage: number };
  lab: { attended: number; total: number; percentage: number };
  combined: { attended: number; total: number; percentage: number };
  safeSkips: { lecture: number; lab: number; combined: number };
  recovery: { lecture: number; lab: number };
};

export type Analytics = {
  semester: Semester;
  subjects: Subject[];
  stats: SubjectStats[];
  overall: {
    attended: number;
    total: number;
    percentage: number;
    recovery: { combined: number; lecture: number; lab: number; combinations: { lecture: number; lab: number; resultingPercentage: number }[] };
    safeSkips: { lecture: number; lab: number; combinations: { lecture: number; lab: number; resultingPercentage: number }[] };
  };
  threshold: number;
};

export type TimeWindowAnalytics = Analytics & {
  startDate: string;
  endDate: string;
  daysWithRecords: number;
};

export type TargetResult = {
  target: number;
  overall: {
    current: number;
    sessionsNeeded: { combined: number; lecture: number; lab: number; combinations: { lecture: number; lab: number; resultingPercentage: number }[] };
  };
  results: {
    subjectId: string;
    subjectName: string;
    lecture: { current: number; sessionsNeeded: number };
    lab: { current: number; sessionsNeeded: number };
  }[];
};

// ─── Semesters ───────────────────────────────────────────

export const api = {
  semesters: {
    community: () => request<CommunitySemester[]>('/semesters/community'),
    publish: (id: string, fields: ListingFields & { existingListingId?: string; confirmNew?: boolean }) =>
      request<Publication>(`/semesters/${id}/listing`, { method: 'PUT', body: JSON.stringify(fields) }),
    unlist: (id: string) => request(`/semesters/${id}/listing`, { method: 'DELETE' }),
    claimCommunityPrompt: (attendanceSaved = false) =>
      request<{ kind: 'initial' | 'reminder'; semester: Semester } | null>('/semesters/community/prompt',
        { method: 'POST', body: JSON.stringify({ attendanceSaved }) }),
    list: () => request<Semester[]>('/semesters'),
    getActive: () => request<(Semester & { subjects: Subject[] }) | null>('/semesters/active'),
    get: (id: string) => request<Semester & { subjects: Subject[] }>(`/semesters/${id}`),
    create: (data: { name: string; subjects: Pick<Subject, 'name' | 'hasLecture' | 'hasLab'>[]; threshold?: number;
      calculationMethod?: CalculationMethod; classDetails?: ClassDetails; sourceListingId?: string }) =>
      request<Semester & { subjects: Subject[] }>('/semesters', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { name?: string; threshold?: number; calculationMethod?: CalculationMethod }) =>
      request<Semester>(`/semesters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    activate: (id: string) =>
      request<Semester>(`/semesters/${id}/activate`, { method: 'PUT' }),
    deactivate: (id: string) =>
      request<Semester>(`/semesters/${id}/deactivate`, { method: 'PUT' }),
    updateSubjects: (id: string, subjects: { id?: string; name: string; hasLecture: boolean; hasLab: boolean }[]) =>
      request<Subject[]>(`/semesters/${id}/subjects`, { method: 'PUT', body: JSON.stringify({ subjects }) }),
    share: (id: string) =>
      request<{ shareCode: string }>(`/semesters/${id}/share`, { method: 'PUT' }),
    import: (shareCode: string) =>
      request<Semester & { subjects: Subject[] }>('/semesters/import', { method: 'POST', body: JSON.stringify({ shareCode }) }),
    delete: (id: string) =>
      request<Semester>(`/semesters/${id}`, { method: 'DELETE' }),
  },

  attendance: {
    getBySemester: (semesterId: string) =>
      request<AttendanceRecord[]>(`/attendance/${semesterId}`),
    getByDate: (semesterId: string, date: string) =>
      request<AttendanceRecord[]>(`/attendance/${semesterId}/date/${date}`),
    create: (data: { subjectId: string; semesterId: string; type: string; status: string; date: string; orderIndex?: number }) =>
      request<AttendanceRecord>('/attendance', { method: 'POST', body: JSON.stringify(data) }),
    createBulk: (records: { id?: string; subjectId: string; semesterId: string; type: string; status: string; date: string; orderIndex?: number }[]) =>
      request<AttendanceRecord[]>('/attendance/bulk', { method: 'POST', body: JSON.stringify({ records }) }),
    reorder: (recordIds: string[]) =>
      request<AttendanceRecord[]>('/attendance/reorder', { method: 'PUT', body: JSON.stringify({ recordIds }) }),
    delete: (id: string) =>
      request<AttendanceRecord>(`/attendance/record/${id}`, { method: 'DELETE' }),
  },

  analytics: {
    get: (semesterId: string, threshold?: number) =>
      request<Analytics>(`/analytics/${semesterId}${threshold ? `?threshold=${threshold}` : ''}`),
    getTarget: (semesterId: string, target: number) =>
      request<TargetResult>(`/analytics/${semesterId}/target?target=${target}`),
    getTimeWindow: (semesterId: string, start: string, end: string, threshold?: number) =>
      request<TimeWindowAnalytics>(`/analytics/${semesterId}/time-window?start=${start}&end=${end}${threshold ? `&threshold=${threshold}` : ''}`),
  },

  settings: {
    get: () => request<Record<string, string>>('/settings'),
    update: (data: Record<string, string>) =>
      request<Record<string, string>>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
  },

  notes: {
    getByDate: (date: string) => request<Note | null>(`/notes/${date}`),
    getByRange: (start: string, end: string) => request<Note[]>(`/notes/range/${start}/${end}`),
    upsert: (
      date: string,
      content: string,
      options?: { startDate?: string; endDate?: string; noteId?: string }
    ) =>
      request<Note>(`/notes/${date}`, {
        method: 'PUT',
        body: JSON.stringify({ content, ...options }),
      }),
    delete: (date: string) =>
      request<Note>(`/notes/${date}`, { method: 'DELETE' }),
    deleteById: (id: string) =>
      request<Note>(`/notes/id/${id}`, { method: 'DELETE' }),
  },
};
