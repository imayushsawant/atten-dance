-- Run before deploying the community routes. Existing semesters start at
-- stage 0 (opening invitation). New copies are created at stage 2 (done).
ALTER TABLE semesters
  ADD COLUMN IF NOT EXISTS community_prompt integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS listing jsonb;
