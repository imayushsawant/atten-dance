import { Router } from 'express';
import { randomUUID } from 'crypto';
import { and, desc, eq, isNotNull, sql } from 'drizzle-orm';
import * as queries from '../db/queries.js';
import { claimCommunityPrompt, createPersonalSemester, listSemestersWithCommunity, publishSemester, unlistSemester } from '../db/community.js';
import { db } from '../db/index.js';
import { semesterCommunities, semesters, users } from '../db/schema.js';
import { readClassDetails } from '../lib/community-semester.js';

const router = Router();

router.get('/community', async (req, res) => {
  const rows = await db.select({
    listing: semesters.listing,
    classDetails: semesterCommunities.classDetails,
    creator: users.name,
    mine: eq(semesters.userId, req.user!.id),
  }).from(semesters).innerJoin(users, eq(users.id, semesters.userId))
    .leftJoin(semesterCommunities, eq(semesterCommunities.id, semesters.communityId))
    .where(isNotNull(semesters.listing)).orderBy(desc(semesters.createdAt));
  res.json(rows.map(({ listing, classDetails, creator, mine }) => ({
    ...listing, semesterNumber: classDetails?.semesterNumber ?? listing?.semesterNumber, creator, mine,
  })));
});

router.post('/community/prompt', async (req, res) => {
  res.json(await claimCommunityPrompt(req.user!.id, req.body?.attendanceSaved === true));
});

router.param('id', async (req, res, next, id) => {
  const semester = await queries.getSemesterById(id);
  if (semester?.userId !== req.user!.id) return res.status(404).json({ error: 'Semester not found' });
  res.locals.semester = semester;
  next();
});

router.put('/:id/prompt', async (req, res) => {
  const stage = req.body?.stage;
  if (stage !== 1 && stage !== 2) return res.status(400).json({ error: 'Invalid prompt stage' });
  await db.update(semesters).set({ communityPrompt: sql`greatest(${semesters.communityPrompt}, ${stage})` })
    .where(and(eq(semesters.id, req.params.id), eq(semesters.userId, req.user!.id)));
  res.json({ ok: true });
});

router.put('/:id/listing', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const details = readClassDetails(req.body);
  if (!name || name.length > 120 || !details) {
    return res.status(400).json({ error: 'Enter a semester name, college or campus, department, graduation year, and official semester number.' });
  }
  const result = await publishSemester(req.user!.id, req.params.id, name, details, {
    existingListingId: typeof req.body.existingListingId === 'string' ? req.body.existingListingId : undefined,
    confirmNew: req.body.confirmNew === true,
  });
  if (result.kind === 'error') return res.status(400).json({ error: result.message });
  res.json(result);
});

router.delete('/:id/listing', async (req, res) => {
  await unlistSemester(req.user!.id, req.params.id);
  res.json({ ok: true });
});

// GET /api/semesters — list all for current user
router.get('/', async (req, res) => {
  const data = await listSemestersWithCommunity(req.user!.id);
  res.json(data);
});

// GET /api/semesters/active — get the active semester with subjects
router.get('/active', async (req, res) => {
  const semester = await queries.getActiveSemester(req.user!.id);
  if (!semester) {
    return res.json(null);
  }
  const semSubjects = await queries.getSubjectsBySemester(semester.id);
  res.json({ ...semester, subjects: semSubjects });
});

// GET /api/semesters/:id — get one with subjects
router.get('/:id', async (req, res) => {
  const semester = res.locals.semester;
  const semSubjects = await queries.getSubjectsBySemester(semester.id);
  res.json({ ...semester, subjects: semSubjects });
});

// POST /api/semesters — create with subjects
router.post('/', async (req, res) => {
  const { name, subjects: subjectList, threshold, calculationMethod, sourceListingId } = req.body;
  if (!name || !subjectList || !Array.isArray(subjectList)) {
    return res.status(400).json({ error: 'Name and subjects array required' });
  }
  const details = readClassDetails(req.body.classDetails);
  if (req.body.classDetails != null && !details) {
    return res.status(400).json({ error: 'Check your class details.' });
  }
  if (sourceListingId !== undefined && (typeof sourceListingId !== 'string' || !sourceListingId)) {
    return res.status(400).json({ error: 'Invalid community listing.' });
  }
  const semester = await createPersonalSemester(req.user!.id, {
    name, threshold: threshold ?? 75, calculationMethod: calculationMethod ?? 'total_sessions',
    subjects: subjectList, classDetails: details ?? undefined, sourceListingId,
  });
  if (!semester) return res.status(404).json({ error: 'This community listing is no longer available.' });
  res.status(201).json(semester);
});

// PUT /api/semesters/:id — update semester name/threshold
router.put('/:id', async (req, res) => {
  const { name, threshold, calculationMethod } = req.body;
  const updated = await queries.updateSemester(req.params.id, { name, threshold, calculationMethod });
  if (!updated) return res.status(404).json({ error: 'Semester not found' });
  res.json(updated);
});

// PUT /api/semesters/:id/activate — set as active
router.put('/:id/activate', async (req, res) => {
  const result = await queries.setActiveSemester(req.user!.id, req.params.id);
  if (!result) return res.status(404).json({ error: 'Semester not found' });
  res.json(result);
});

// PUT /api/semesters/:id/deactivate — set as inactive
router.put('/:id/deactivate', async (req, res) => {
  const result = await queries.deactivateSemester(req.params.id);
  if (!result) return res.status(404).json({ error: 'Semester not found' });
  res.json(result);
});

// PUT /api/semesters/:id/subjects — replace subjects for a semester
router.put('/:id/subjects', async (req, res) => {
  const { subjects: subjectList } = req.body;
  if (!subjectList || !Array.isArray(subjectList)) {
    return res.status(400).json({ error: 'Subjects array required' });
  }

  const existing = await queries.getSubjectsBySemester(req.params.id);
  const existingIds = existing.map(s => s.id);
  
  const newIds = subjectList.filter((s: { id?: string }) => s.id).map((s: { id: string }) => s.id);
  
  // Delete subjects not in new list
  if (newIds.some((id: string) => !existingIds.includes(id))) {
    return res.status(400).json({ error: 'Unknown subject' });
  }
  const toDelete = existingIds.filter(id => !newIds.includes(id));
  for (const id of toDelete) {
    await queries.deleteSubject(id);
  }
  
  // Update or create
  for (const s of subjectList) {
    if (s.id) {
       await queries.updateSubject(s.id, { name: s.name, hasLecture: s.hasLecture, hasLab: s.hasLab });
    } else {
       await queries.createSubject({ id: randomUUID(), semesterId: req.params.id, name: s.name, hasLecture: s.hasLecture, hasLab: s.hasLab });
    }
  }

  res.json(await queries.getSubjectsBySemester(req.params.id));
});

// DELETE /api/semesters/:id — delete semester
router.delete('/:id', async (req, res) => {
  const deleted = await queries.deleteSemester(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Semester not found' });
  res.json(deleted);
});

// PUT /api/semesters/:id/share — get or generate a share code
router.put('/:id/share', async (req, res) => {
  let semester = res.locals.semester;
  
  if (!semester.shareCode) {
    const shareCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    semester = await queries.updateSemester(req.params.id, { shareCode });
  }
  
  res.json({ shareCode: semester.shareCode });
});

// POST /api/semesters/import — import a semester using a share code
router.post('/import', async (req, res) => {
  const { shareCode } = req.body;
  if (typeof shareCode !== 'string' || !shareCode.trim()) return res.status(400).json({ error: 'shareCode is required' });
  const semester = await createPersonalSemester(req.user!.id, { shareCode: shareCode.trim().toUpperCase() });
  if (!semester) return res.status(404).json({ error: 'Invalid share code' });
  res.status(201).json(semester);
});

export default router;
