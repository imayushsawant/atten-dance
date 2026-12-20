import { randomUUID } from 'node:crypto';
import { and, desc, eq, isNotNull, isNull, ne, sql } from 'drizzle-orm';
import { classKey, isPossibleLegacyMatch, nextCommunityPrompt, type ClassDetails } from '../lib/community-semester.js';
import { db } from './index.js';
import { semesterCommunities, semesters, subjects, type NewSemester, type Semester } from './schema.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Community = typeof semesterCommunities.$inferSelect;
type Listing = NonNullable<Semester['listing']>;
type ListingCandidate = Pick<Listing, 'id' | 'name' | 'college' | 'department' | 'year'>;
type Publication = { kind: 'published' | 'matched'; listingId: string }
  | { kind: 'review'; candidates: ListingCandidate[] }
  | { kind: 'error'; message: string };

// Moving copies between communities and publishing must see the same membership.
function updateCommunity<T>(work: (tx: Transaction) => Promise<T>) {
  return db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(412068370, 2)`);
    return work(tx);
  });
}

function listingId(id: string) {
  return sql<boolean>`${semesters.listing}->>'id' = ${id}`;
}

const matchingListingId = sql<string | null>`(
  select member.listing->>'id' from semesters member
  where member.community_id = ${semesters.communityId} and member.listing is not null
)`;

export async function listSemestersWithCommunity(userId: string) {
  const rows = await db.select({
    semester: semesters,
    classDetails: semesterCommunities.classDetails,
    listingId: matchingListingId,
  }).from(semesters).leftJoin(semesterCommunities, eq(semesterCommunities.id, semesters.communityId))
    .where(eq(semesters.userId, userId)).orderBy(desc(semesters.createdAt));
  return rows.map(({ semester, classDetails, listingId }) => ({
    ...semester, community: { classDetails, listingId: listingId ?? semester.listing?.id ?? null },
  }));
}

async function getCommunity(tx: Transaction, id: string | null) {
  if (!id) return undefined;
  const [group] = await tx.select().from(semesterCommunities).where(eq(semesterCommunities.id, id));
  return group;
}

async function ensureCommunity(tx: Transaction, semester: Semester) {
  const current = await getCommunity(tx, semester.communityId);
  if (current) return current;
  const [group] = await tx.insert(semesterCommunities).values({
    id: randomUUID(), firstListedAt: semester.listing ? new Date() : null,
  }).returning();
  await tx.update(semesters).set({ communityId: group.id }).where(eq(semesters.id, semester.id));
  return group;
}

async function findClass(tx: Transaction, key: string) {
  const [group] = await tx.select().from(semesterCommunities).where(eq(semesterCommunities.classKey, key));
  return group;
}

async function getListing(tx: Transaction, communityId: string) {
  const [row] = await tx.select({ semesterId: semesters.id, listing: semesters.listing }).from(semesters)
    .where(and(eq(semesters.communityId, communityId), isNotNull(semesters.listing)));
  return row;
}

async function findLegacyListings(tx: Transaction, details: ClassDetails, exceptId: string) {
  const rows = await tx.select({ id: semesters.id, listing: semesters.listing }).from(semesters)
    .leftJoin(semesterCommunities, eq(semesterCommunities.id, semesters.communityId))
    .where(and(isNotNull(semesters.listing), isNull(semesterCommunities.classKey), ne(semesters.id, exceptId)));
  return rows.filter(row => row.listing && isPossibleLegacyMatch(details, row.listing));
}

async function joinCommunity(tx: Transaction, source: Community, target: Community) {
  if (source.id === target.id) return;
  await tx.update(semesters).set({ communityId: target.id }).where(eq(semesters.communityId, source.id));
  if (source.firstListedAt && (!target.firstListedAt || source.firstListedAt < target.firstListedAt)) {
    await tx.update(semesterCommunities).set({ firstListedAt: source.firstListedAt })
      .where(eq(semesterCommunities.id, target.id));
  }
  await tx.delete(semesterCommunities).where(eq(semesterCommunities.id, source.id));
}

type Setup = Pick<NewSemester, 'name' | 'threshold' | 'calculationMethod'> & {
  subjects: Listing['subjects'];
  classDetails?: ClassDetails;
  sourceListingId?: string;
};

export function createPersonalSemester(userId: string, source: Setup | { shareCode: string }) {
  return updateCommunity(async tx => {
    let setup: Setup;
    let group: Community | undefined;
    const importedByCode = 'shareCode' in source;
    if (importedByCode) {
      const [original] = await tx.select().from(semesters).where(eq(semesters.shareCode, source.shareCode)).for('update');
      if (!original) return null;
      group = await ensureCommunity(tx, original);
      setup = { ...original, subjects: await tx.select().from(subjects).where(eq(subjects.semesterId, original.id)) };
    } else {
      setup = source;
      if (setup.sourceListingId) {
        const [original] = await tx.select().from(semesters).where(listingId(setup.sourceListingId)).for('update');
        if (!original) return null;
        group = await ensureCommunity(tx, original);
      } else if (setup.classDetails) {
        const key = classKey(setup.classDetails);
        group = await findClass(tx, key);
        if (!group) {
          [group] = await tx.insert(semesterCommunities).values({
            id: randomUUID(), classKey: key, classDetails: setup.classDetails,
          }).returning();
        }
      }
    }

    const [priorSemester] = await tx.select({ id: semesters.id }).from(semesters)
      .where(eq(semesters.userId, userId)).limit(1);
    const [semester] = await tx.insert(semesters).values({
      id: randomUUID(), userId, name: setup.name, threshold: setup.threshold,
      calculationMethod: setup.calculationMethod, communityId: group?.id,
      isActive: !importedByCode && !priorSemester,
    }).returning();
    const createdSubjects = setup.subjects.length ? await tx.insert(subjects).values(setup.subjects.map(subject => ({
      id: randomUUID(), semesterId: semester.id, name: subject.name,
      hasLecture: subject.hasLecture ?? true, hasLab: subject.hasLab ?? false,
    }))).returning() : [];
    return { ...semester, subjects: createdSubjects };
  });
}

export function claimCommunityPrompt(userId: string, attendanceSaved: boolean) {
  return updateCommunity(async tx => {
    const [semester] = await tx.select().from(semesters)
      .where(and(eq(semesters.userId, userId), eq(semesters.isActive, true)))
      .orderBy(desc(semesters.createdAt)).limit(1);
    if (!semester || semester.listing) return null;
    const group = await getCommunity(tx, semester.communityId);
    if (group?.firstListedAt || (group && await getListing(tx, group.id))) return null;

    const historyFilter = group ? eq(semesters.communityId, group.id) : eq(semesters.id, semester.id);
    const [prior] = await tx.select({ promptedAt: semesters.communityPromptedAt, stage: semesters.communityPrompt })
      .from(semesters).where(and(eq(semesters.userId, userId), historyFilter, isNotNull(semesters.communityPromptedAt)))
      .orderBy(desc(semesters.communityPrompt), semesters.communityPromptedAt).limit(1);
    const now = new Date();
    const history = prior?.promptedAt ? { promptedAt: prior.promptedAt, stage: prior.stage } : undefined;
    let prompt = nextCommunityPrompt(group?.classDetails ? 'unlisted' : 'unknown', history, attendanceSaved, now);
    if (prompt && group?.classDetails && (await findLegacyListings(tx, group.classDetails, semester.id)).length) {
      prompt = nextCommunityPrompt('unknown', history, attendanceSaved, now);
    }
    if (!prompt) return null;

    const [claimed] = await tx.update(semesters).set({ communityPrompt: prompt.stage, communityPromptedAt: prior?.promptedAt ?? now })
      .where(and(eq(semesters.id, semester.id), eq(semesters.isActive, true))).returning({ id: semesters.id });
    if (!claimed) return null;
    return { kind: prompt.kind, semester: {
      ...semester, community: { classDetails: group?.classDetails ?? null, listingId: null },
    } };
  });
}

export function publishSemester(userId: string, id: string, name: string, details: ClassDetails,
  review: { existingListingId?: string; confirmNew: boolean }) {
  return updateCommunity<Publication>(async tx => {
    const [semester] = await tx.select().from(semesters).where(and(eq(semesters.id, id), eq(semesters.userId, userId))).for('update');
    if (!semester) return { kind: 'error', message: 'Semester not found.' };
    const key = classKey(details);
    const source = await getCommunity(tx, semester.communityId);
    if (source?.classKey && source.classKey !== key) {
      return { kind: 'error', message: 'This semester is already linked to different class details.' };
    }

    // An older listing already belongs to its share-code copies, before the class details are confirmed.
    const sourceListing = source && await getListing(tx, source.id);
    if (sourceListing?.listing && sourceListing.semesterId !== id) {
      return { kind: 'matched', listingId: sourceListing.listing.id };
    }

    let target = await findClass(tx, key);
    if (target && target.id !== source?.id) {
      const knownListing = await getListing(tx, target.id);
      if (knownListing?.listing && knownListing.semesterId !== id) {
        if (semester.listing) return { kind: 'error', message: 'This class already has a listing. Unlist this copy before linking it.' };
        if (source) await joinCommunity(tx, source, target);
        else await tx.update(semesters).set({ communityId: target.id }).where(eq(semesters.id, id));
        return { kind: 'matched', listingId: knownListing.listing.id };
      }
    }

    const legacy = semester.listing ? [] : await findLegacyListings(tx, details, id);
    const candidate = legacy.find(row => row.listing?.id === review.existingListingId);
    const [selection] = candidate ? await tx.select().from(semesters)
      .where(and(eq(semesters.id, candidate.id), isNotNull(semesters.listing))).for('update') : [];
    if (review.existingListingId && !selection) {
      return { kind: 'error', message: 'That listing changed. Check the class details again.' };
    }
    if (legacy.length && !selection && !review.confirmNew) {
      return { kind: 'review', candidates: legacy.map(row => {
        const { id, name, college, department, year } = row.listing!;
        return { id, name, college, department, year };
      }) };
    }

    const snapshot = selection ? null : await tx.select({ name: subjects.name, hasLecture: subjects.hasLecture, hasLab: subjects.hasLab })
      .from(subjects).where(eq(subjects.semesterId, id));
    if (snapshot && (!snapshot.length || snapshot.some(subject => !subject.name.trim() || !(subject.hasLecture || subject.hasLab)))) {
      return { kind: 'error', message: 'Check your semester subjects before listing.' };
    }

    const selectedGroup = selection && await ensureCommunity(tx, selection);
    const existingGroup = target ?? selectedGroup ?? source;
    if (existingGroup) {
      [target] = await tx.update(semesterCommunities).set({
        classKey: key, classDetails: existingGroup.classDetails ?? details,
        firstListedAt: existingGroup.firstListedAt ?? new Date(),
      }).where(eq(semesterCommunities.id, existingGroup.id)).returning();
    } else {
      [target] = await tx.insert(semesterCommunities).values({
        id: randomUUID(), classKey: key, classDetails: details, firstListedAt: new Date(),
      }).returning();
    }
    if (selectedGroup) await joinCommunity(tx, selectedGroup, target);
    if (source && source.id !== selectedGroup?.id) await joinCommunity(tx, source, target);

    const listing = snapshot && {
      id: semester.listing?.id ?? randomUUID(), name, ...(target.classDetails ?? details), subjects: snapshot,
      threshold: semester.threshold, calculationMethod: semester.calculationMethod,
    };
    await tx.update(semesters).set({ communityId: target.id, ...(listing ? { listing } : {}) }).where(eq(semesters.id, id));
    return listing ? { kind: 'published', listingId: listing.id }
      : { kind: 'matched', listingId: selection!.listing!.id };
  });
}

export function unlistSemester(userId: string, id: string) {
  return updateCommunity(async tx => {
    const [semester] = await tx.select().from(semesters).where(and(eq(semesters.id, id), eq(semesters.userId, userId))).for('update');
    if (!semester?.listing) return;
    const group = await ensureCommunity(tx, semester);
    await tx.update(semesterCommunities).set({ firstListedAt: group.firstListedAt ?? new Date() })
      .where(eq(semesterCommunities.id, group.id));
    await tx.update(semesters).set({ listing: null }).where(eq(semesters.id, id));
  });
}
