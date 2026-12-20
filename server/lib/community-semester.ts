export type ClassDetails = {
  college: string;
  department: string;
  year: string;
  semesterNumber: number;
};

const REMINDER_DELAY = 7 * 24 * 60 * 60 * 1000;

export function readClassDetails(value: unknown): ClassDetails | null {
  if (!value || typeof value !== 'object') return null;
  const { college, department, year, semesterNumber } = value as Partial<ClassDetails>;
  if (typeof college !== 'string' || !college.trim() || college.trim().length > 120 ||
      typeof department !== 'string' || !department.trim() || department.trim().length > 120 ||
      typeof year !== 'string' || !/^[1-9]\d{3}$/.test(year) ||
      typeof semesterNumber !== 'number' || !Number.isInteger(semesterNumber) ||
      semesterNumber < 1 || semesterNumber > 99) return null;
  return { college: college.trim(), department: department.trim(), year, semesterNumber };
}

function normalize(value: string) {
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function classKey(details: ClassDetails) {
  return JSON.stringify([normalize(details.college), normalize(details.department), details.year, details.semesterNumber]);
}

export function isPossibleLegacyMatch(details: ClassDetails, listing: Pick<ClassDetails, 'college' | 'department' | 'year'>) {
  return normalize(listing.college) === normalize(details.college) &&
    normalize(listing.department) === normalize(details.department) &&
    (!/^[1-9]\d{3}$/.test(listing.year) || listing.year === details.year);
}

export function nextCommunityPrompt(
  status: 'listed' | 'unlisted' | 'unknown',
  history: { promptedAt: Date; stage: number } | undefined,
  attendanceSaved: boolean,
  now: Date,
) {
  if (status === 'listed') return null;
  if (!history) return { kind: 'initial', stage: status === 'unlisted' ? 1 : 2 } as const;
  if (status === 'unlisted' && history.stage === 1 && attendanceSaved &&
      now.getTime() - history.promptedAt.getTime() >= REMINDER_DELAY) {
    return { kind: 'reminder', stage: 2 } as const;
  }
  return null;
}
