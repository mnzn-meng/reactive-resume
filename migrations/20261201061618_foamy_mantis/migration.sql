-- The Apply and Messages tabs are gone, and their records go with them: saved form answers and reply drafts
-- (career_artifact), the follow-up reminder schedules that only Messages used, and the workspace keys those tabs
-- wrote. Reusable wording lived in its own table, dropped below.

DELETE FROM "career_artifact" WHERE "data"->>'kind' IN ('answers', 'reply');--> statement-breakpoint
DELETE FROM "career_schedule" WHERE "kind" = 'follow-up';--> statement-breakpoint
UPDATE "career_workspace" SET "data" = "data" - 'answers' - 'message' - 'checklist';--> statement-breakpoint

DROP TABLE "career_answer";--> statement-breakpoint
ALTER TABLE "career_workspace" DROP COLUMN "submission_review";
