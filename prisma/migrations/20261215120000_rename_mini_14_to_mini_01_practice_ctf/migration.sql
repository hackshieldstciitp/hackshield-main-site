-- Rename mini-14 ("Mini CTF #14: OAuth & Web Infiltration") to mini-01 ("Practice CTF")
-- safely without violating the mini_sprint_registrations foreign key.
INSERT INTO "mini_sprints" (
  "id", "title", "status", "status_color", "starts_at", "ends_at",
  "duration_minutes", "challenge_count", "difficulty", "format", "reward",
  "description", "registration_open", "created_at", "updated_at"
)
SELECT
  'mini-01',
  'Practice CTF',
  "status",
  "status_color",
  "starts_at",
  "ends_at",
  "duration_minutes",
  "challenge_count",
  "difficulty",
  "format",
  "reward",
  "description",
  "registration_open",
  "created_at",
  now()
FROM "mini_sprints"
WHERE "id" = 'mini-14'
ON CONFLICT ("id") DO UPDATE
SET "title" = 'Practice CTF',
    "updated_at" = now();

UPDATE "mini_sprint_registrations"
SET "sprint_id" = 'mini-01'
WHERE "sprint_id" = 'mini-14'
  AND NOT EXISTS (
    SELECT 1
    FROM "mini_sprint_registrations" existing
    WHERE existing."sprint_id" = 'mini-01'
      AND existing."email_normalized" = "mini_sprint_registrations"."email_normalized"
  );

DELETE FROM "mini_sprints"
WHERE "id" = 'mini-14';

UPDATE "mini_sprints"
SET "title" = 'Practice CTF',
    "updated_at" = now()
WHERE "id" = 'mini-01';
