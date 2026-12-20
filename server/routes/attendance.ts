import { Router } from 'express';
import { randomUUID } from 'crypto';
import * as queries from '../db/queries.js';
import type { NewAttendanceRecord } from '../db/schema.js';

const router = Router();

// GET /api/attendance/:semesterId — all records for a semester
router.get('/:semesterId', async (req, res) => {
  const records = await queries.getAttendanceBySemester(req.params.semesterId);
  res.json(records);
});

// GET /api/attendance/:semesterId/date/:date — records for a specific date
router.get('/:semesterId/date/:date', async (req, res) => {
  const records = await queries.getAttendanceByDate(req.params.semesterId, req.params.date);
  res.json(records);
});

// PUT /api/attendance/reorder — update order of records for a date
router.put('/reorder', async (req, res) => {
  const { recordIds } = req.body;
  if (!recordIds || !Array.isArray(recordIds)) {
    return res.status(400).json({ error: 'recordIds array is required' });
  }

  const updated = await queries.reorderAttendanceRecords(recordIds);
  res.json(updated);
});

// POST /api/attendance — create a record
router.post('/', async (req, res) => {
  const { subjectId, type, status, date, orderIndex } = req.body;
  if (!subjectId || !type || !status || !date) {
    return res.status(400).json({ error: 'All fields required: subjectId, type, status, date' });
  }

  const record = await queries.createAttendanceRecord({
    id: randomUUID(),
    subjectId,
    type,
    status,
    date,
    orderIndex: typeof orderIndex === 'number' ? orderIndex : 0,
  });

  res.status(201).json(record);
});

// POST /api/attendance/bulk — create multiple records at once
router.post('/bulk', async (req, res) => {
  const { records } = req.body;
  if (!records || !Array.isArray(records)) {
    return res.status(400).json({ error: 'Records array required' });
  }

  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (records.some(r => !r || typeof r.subjectId !== 'string' ||
      (r.type !== 'lecture' && r.type !== 'lab') ||
      (r.status !== 'attended' && r.status !== 'skipped') ||
      typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) ||
      (r.id !== undefined && (typeof r.id !== 'string' || !uuid.test(r.id))))) {
    return res.status(400).json({ error: 'Invalid attendance record' });
  }
  const created = await queries.createAttendanceRecords(req.user!.id,
    records.map((r: Omit<NewAttendanceRecord, 'id'> & { id?: string }, idx: number) => ({
      id: r.id?.toLowerCase() ?? randomUUID(),
      subjectId: r.subjectId,
      type: r.type as 'lecture' | 'lab',
      status: r.status as 'attended' | 'skipped',
      date: r.date,
      orderIndex: typeof r.orderIndex === 'number' ? r.orderIndex : idx,
    }))
  );

  if (!created) return res.status(404).json({ error: 'One or more subjects could not be found' });
  res.status(201).json(created);
});

// DELETE /api/attendance/record/:id — delete a specific record
router.delete('/record/:id', async (req, res) => {
  const deleted = await queries.deleteAttendanceRecord(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Record not found' });
  res.json(deleted);
});

export default router;
