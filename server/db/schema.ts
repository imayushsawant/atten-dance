import { isNotNull } from 'drizzle-orm';
import { jsonb, pgTable, text, integer, boolean, timestamp, index, uniqueIndex } from 'drizzle-orm/pg-core';
import type { ClassDetails } from '../lib/community-semester.js';

// ─── BetterAuth Tables ───────────────────────────────────
export const users = pgTable('users', {
  id: text('user_id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  dob: timestamp('dob', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable('session', {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (table) => [
  index('session_user_id_idx').on(table.userId),
]);

export const account = pgTable('account', {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index('account_user_id_idx').on(table.userId),
]);

export const verification = pgTable('verification', {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── Semesters ───────────────────────────────────────────
export const semesterCommunities = pgTable('semester_communities', {
  id: text('id').primaryKey(),
  classKey: text('class_key').unique(),
  classDetails: jsonb('class_details').$type<ClassDetails>(),
  firstListedAt: timestamp('first_listed_at', { withTimezone: true }),
});

export const semesters = pgTable('semesters', {
  id: text('semester_id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  isActive: boolean('is_active').notNull().default(false),
  threshold: integer('threshold').notNull().default(75),
  calculationMethod: text('calculation_method', { enum: ['total_sessions', 'split_average'] })
    .notNull()
    .default('split_average'),
  communityPrompt: integer('community_prompt').notNull().default(0),
  communityPromptedAt: timestamp('community_prompted_at', { withTimezone: true }),
  communityId: text('community_id').references(() => semesterCommunities.id),
  listing: jsonb('listing').$type<{
    id: string;
    name: string;
    college: string;
    department: string;
    year: string;
    semesterNumber?: number;
    threshold: number;
    calculationMethod: 'total_sessions' | 'split_average';
    subjects: { name: string; hasLab: boolean; hasLecture: boolean }[];
  }>(),
  shareCode: text('share_code').unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('semesters_user_id_idx').on(table.userId),
  index('semesters_user_id_is_active_idx').on(table.userId, table.isActive),
  index('semesters_community_id_idx').on(table.communityId, table.userId),
  uniqueIndex('semesters_community_listing_idx').on(table.communityId).where(isNotNull(table.listing)),
]);

// ─── Subjects ────────────────────────────────────────────
export const subjects = pgTable('subjects', {
  id: text('subject_id').primaryKey(),
  semesterId: text('semester_id')
    .notNull()
    .references(() => semesters.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  hasLecture: boolean('has_lecture').notNull().default(true),
  hasLab: boolean('has_lab').notNull().default(false),
}, (table) => [
  index('subjects_semester_id_idx').on(table.semesterId),
]);

// ─── Attendance Records ──────────────────────────────────
export const attendanceRecords = pgTable('attendance_record', {
  id: text('record_id').primaryKey(),
  subjectId: text('subject_id')
    .notNull()
    .references(() => subjects.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['lecture', 'lab'] }).notNull(),
  status: text('status', { enum: ['attended', 'skipped'] }).notNull(),
  date: text('date').notNull(), // YYYY-MM-DD
  orderIndex: integer('order_index').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('attendance_record_subject_id_idx').on(table.subjectId),
  index('attendance_record_date_idx').on(table.date),
  index('attendance_record_subject_id_date_idx').on(table.subjectId, table.date),
]);

// ─── Settings ────────────────────────────────────────────
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

// ─── Notes ───────────────────────────────────────────────
export const notes = pgTable('notes', {
  id: text('note_id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: text('date').notNull(), // YYYY-MM-DD (start date)
  endDate: text('end_date'), // YYYY-MM-DD (end date for multi-day notes)
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('notes_user_id_date_idx').on(table.userId, table.date),
  index('notes_date_idx').on(table.date),
]);

// ─── Types ───────────────────────────────────────────────
export type Semester = typeof semesters.$inferSelect;
export type NewSemester = typeof semesters.$inferInsert;
export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;
export type AttendanceRecord = typeof attendanceRecords.$inferSelect;
export type NewAttendanceRecord = typeof attendanceRecords.$inferInsert;
export type Setting = typeof settings.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;
