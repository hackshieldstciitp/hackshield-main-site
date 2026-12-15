CREATE TABLE IF NOT EXISTS "ctf_archives" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "date_range" TEXT NOT NULL,
  "format" TEXT NOT NULL,
  "source" TEXT NOT NULL DEFAULT 'static',
  "sprint_id" TEXT,
  "registrations" INTEGER,
  "teams" TEXT,
  "href" TEXT,
  "leaderboard_href" TEXT,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "ctf_archives_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ctf_archives_sort_order_idx" ON "ctf_archives"("sort_order");

INSERT INTO "ctf_archives" (
  "id", "title", "category", "date_range", "format", "source", "sprint_id",
  "registrations", "teams", "href", "leaderboard_href", "sort_order"
) VALUES
  (
    'defend-the-village-2026',
    'Defend The Village — 2026',
    'Flagship CTF',
    'Dec 12, 2026 – Dec 13, 2026',
    '24-Hour Jeopardy',
    'flagship',
    NULL,
    NULL,
    NULL,
    '/ctf/defendthevillage',
    '/leaderboard',
    1
  ),
  (
    'mini-01',
    'Practice CTF',
    'Mini CTF',
    'Nov 10, 2026 – Nov 14, 2026',
    'Solo',
    'mini-sprint',
    'mini-01',
    NULL,
    'Solo',
    NULL,
    '/leaderboard',
    2
  ),
  (
    'rookie-ctf-2026',
    'Rookie CTF 2026',
    'Flagship CTF',
    'Jun 5, 2026 – Jun 6, 2026',
    'Jeopardy Style',
    'static',
    NULL,
    NULL,
    '100+',
    NULL,
    NULL,
    3
  )
ON CONFLICT ("id") DO UPDATE
SET "title" = EXCLUDED."title",
    "category" = EXCLUDED."category",
    "date_range" = EXCLUDED."date_range",
    "format" = EXCLUDED."format",
    "source" = EXCLUDED."source",
    "sprint_id" = EXCLUDED."sprint_id",
    "teams" = EXCLUDED."teams",
    "href" = EXCLUDED."href",
    "leaderboard_href" = EXCLUDED."leaderboard_href",
    "sort_order" = EXCLUDED."sort_order",
    "updated_at" = now();
