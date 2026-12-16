CREATE TABLE "agent_actions" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"thread_id" text NOT NULL,
	"message_id" text,
	"resume_id" text,
	"kind" text NOT NULL,
	"status" text DEFAULT 'applied' NOT NULL,
	"title" text NOT NULL,
	"summary" text,
	"operations" jsonb NOT NULL,
	"snapshot_data" jsonb,
	"base_updated_at" timestamp with time zone NOT NULL,
	"applied_updated_at" timestamp with time zone NOT NULL,
	"reverted_at" timestamp with time zone,
	"revert_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_attachments" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"thread_id" text NOT NULL,
	"message_id" text,
	"storage_key" text NOT NULL,
	"filename" text NOT NULL,
	"media_type" text NOT NULL,
	"size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_messages" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"thread_id" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'completed' NOT NULL,
	"sequence" integer NOT NULL,
	"ui_message" jsonb NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_threads" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"ai_provider_id" text,
	"source_resume_id" text,
	"working_resume_id" text,
	"scope" text DEFAULT 'document' NOT NULL,
	"application_id" text,
	"title" text NOT NULL,
	"edits_proposed" integer DEFAULT 0 NOT NULL,
	"edits_accepted" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"active_run_id" text,
	"active_stream_id" text,
	"active_run_started_at" timestamp with time zone,
	"last_message_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_providers" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"label" text NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"fast_model" text,
	"capable_model" text,
	"base_url" text,
	"encrypted_api_key" text NOT NULL,
	"api_key_salt" text NOT NULL,
	"api_key_hash" text NOT NULL,
	"api_key_preview" text NOT NULL,
	"test_status" text DEFAULT 'untested' NOT NULL,
	"test_error" text,
	"test_error_kind" text,
	"user_disabled" boolean DEFAULT false NOT NULL,
	"last_tested_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"enabled" boolean DEFAULT false NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_request" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"operation_id" text NOT NULL,
	"action" text NOT NULL,
	"provider_id" text NOT NULL,
	"label" text NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"company" text NOT NULL,
	"role" text NOT NULL,
	"location" text,
	"salary" text,
	"status" text DEFAULT 'saved' NOT NULL,
	"lane_id" text,
	"closed_reason" text,
	"resume_id" text,
	"sent_resume_version_id" text,
	"sent_check_score" smallint,
	"source" text,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"source_url" text,
	"job_description" text,
	"posting_source" jsonb,
	"posting_file_url" text,
	"posting_file_name" text,
	"requirements" jsonb DEFAULT '[]' NOT NULL,
	"match_score" integer,
	"ai_metadata" jsonb,
	"notes" text,
	"resume_file_url" text,
	"resume_file_name" text,
	"follow_up_at" timestamp with time zone,
	"follow_up_date_only" boolean DEFAULT false NOT NULL,
	"follow_up_note" text,
	"contacts" jsonb DEFAULT '[]' NOT NULL,
	"activity" jsonb DEFAULT '[]' NOT NULL,
	"trashed_at" timestamp with time zone,
	"applied_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application_lane" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"category" text NOT NULL,
	"label" text,
	"color" text NOT NULL,
	"position" integer NOT NULL,
	"system_key" text,
	"closed_reason" text,
	"retired_at" timestamp with time zone,
	CONSTRAINT "application_lane_owner_id_unique" UNIQUE("user_id","id"),
	CONSTRAINT "application_lane_owner_system_unique" UNIQUE("user_id","system_key")
);
--> statement-breakpoint
CREATE TABLE "application_pipeline" (
	"user_id" text PRIMARY KEY,
	"revision" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "career_artifact" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"interview_id" text,
	"title" text NOT NULL,
	"data" jsonb NOT NULL,
	"evidence" jsonb NOT NULL,
	"job_id" text,
	"input_version" text NOT NULL,
	"ai_operation_id" text
);
--> statement-breakpoint
CREATE TABLE "career_fact" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"text" text NOT NULL,
	"category" text NOT NULL,
	"source" jsonb NOT NULL,
	"source_key" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"revisions" jsonb DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "career_job" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"schedule_id" text NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"lease" text,
	"lease_until" timestamp with time zone,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "career_notification" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"key" text NOT NULL,
	"notice" jsonb NOT NULL,
	"url" text,
	"read_at" timestamp with time zone,
	"emailed_at" timestamp with time zone,
	"email_attempted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "career_opportunity" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"url" text NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"company" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"snippet" text NOT NULL,
	"discovery_source" jsonb,
	"description" text DEFAULT '' NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"dismissed_at" timestamp with time zone,
	"tracked_application_id" text
);
--> statement-breakpoint
CREATE TABLE "career_profile" (
	"user_id" text PRIMARY KEY,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "career_schedule" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"interview_id" text,
	"kind" text NOT NULL,
	"query" text DEFAULT '' NOT NULL,
	"lead" text,
	"locale" text DEFAULT 'en-US' NOT NULL,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"email" boolean DEFAULT false NOT NULL,
	"next_run_at" timestamp with time zone NOT NULL,
	"last_queued_at" timestamp with time zone,
	"interval_days" integer,
	"ai_provider_id" text,
	"ai_provider_version" text
);
--> statement-breakpoint
CREATE TABLE "career_story" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "career_transcript" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"application_id" text,
	"original" text NOT NULL,
	"edited" text NOT NULL,
	"model" text NOT NULL,
	"ai_operation_id" text
);
--> statement-breakpoint
CREATE TABLE "career_workspace" (
	"application_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text DEFAULT 'credential' NOT NULL,
	"issuer" text,
	"user_id" text NOT NULL,
	"scope" text,
	"id_token" text,
	"password" text,
	"access_token" text,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jwks" (
	"id" text PRIMARY KEY,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"alg" text,
	"crv" text
);
--> statement-breakpoint
CREATE TABLE "passkey" (
	"id" text PRIMARY KEY,
	"name" text,
	"aaguid" text,
	"public_key" text NOT NULL,
	"credential_id" text NOT NULL,
	"counter" integer NOT NULL,
	"device_type" text NOT NULL,
	"backed_up" boolean DEFAULT false NOT NULL,
	"transports" text NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "released_username" (
	"username" text PRIMARY KEY,
	"user_id" text,
	"released_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"token" text NOT NULL UNIQUE,
	"ip_address" text,
	"user_agent" text,
	"impersonated_by" text,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"image" text,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"username" text NOT NULL UNIQUE,
	"display_username" text NOT NULL UNIQUE,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"locale" text,
	"last_active_at" timestamp with time zone,
	"role" text DEFAULT 'user',
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp(6) with time zone,
	"is_anonymous" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL UNIQUE,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "resume" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"ai_operation_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"is_locked" boolean DEFAULT false NOT NULL,
	"application_id" text,
	"trashed_at" timestamp with time zone,
	"auto_name" boolean DEFAULT false NOT NULL,
	"data" jsonb NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "resume_version" (
	"id" text PRIMARY KEY,
	"resume_id" text NOT NULL,
	"user_id" text NOT NULL,
	"data" jsonb NOT NULL,
	"ai_operation_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"kind" text DEFAULT 'auto' NOT NULL,
	"name" text,
	"session_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "resume_writing_review" (
	"resume_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"request_generation" integer DEFAULT 1 NOT NULL,
	"input_text" text,
	"passages" jsonb,
	"review" jsonb,
	"ai_operation_id" text,
	"requested_at" timestamp with time zone,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "storage_cleanup_job" (
	"id" text PRIMARY KEY,
	"owner_id" text NOT NULL,
	"storage_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"claim_token" text,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "storage_cleanup_job_owner_key_unique" UNIQUE("owner_id","storage_key")
);
--> statement-breakpoint
CREATE TABLE "web_access_credentials" (
	"user_id" text PRIMARY KEY,
	"provider" text NOT NULL,
	"encrypted_api_key" text NOT NULL,
	"test_result" jsonb,
	"last_tested_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ai_content_report" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"source" text NOT NULL,
	"reason" text NOT NULL,
	"content" text NOT NULL,
	"note" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "create_request" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"fingerprint" text NOT NULL,
	"application_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedback_comment" (
	"id" text PRIMARY KEY,
	"link_id" text NOT NULL,
	"user_id" text NOT NULL,
	"author_name" text NOT NULL,
	"body" text NOT NULL,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedback_event" (
	"id" text PRIMARY KEY,
	"link_id" text NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedback_link" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"resume_id" text NOT NULL,
	"label" text NOT NULL,
	"snapshot" jsonb NOT NULL,
	"resume_name" text NOT NULL,
	"allow_comments" boolean DEFAULT true NOT NULL,
	"application_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"last_viewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "agent_actions_thread_id_created_at_index" ON "agent_actions" ("thread_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "agent_actions_resume_id_index" ON "agent_actions" ("resume_id");--> statement-breakpoint
CREATE INDEX "agent_actions_message_id_index" ON "agent_actions" ("message_id");--> statement-breakpoint
CREATE INDEX "agent_actions_user_id_index" ON "agent_actions" ("user_id");--> statement-breakpoint
CREATE INDEX "agent_attachments_thread_id_index" ON "agent_attachments" ("thread_id");--> statement-breakpoint
CREATE INDEX "agent_attachments_message_id_index" ON "agent_attachments" ("message_id");--> statement-breakpoint
CREATE INDEX "agent_attachments_user_id_index" ON "agent_attachments" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_messages_thread_id_sequence_index" ON "agent_messages" ("thread_id","sequence");--> statement-breakpoint
CREATE INDEX "agent_messages_user_id_created_at_index" ON "agent_messages" ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "agent_threads_user_id_status_last_message_at_index" ON "agent_threads" ("user_id","status","last_message_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "agent_threads_working_resume_id_index" ON "agent_threads" ("working_resume_id");--> statement-breakpoint
CREATE INDEX "agent_threads_ai_provider_id_index" ON "agent_threads" ("ai_provider_id");--> statement-breakpoint
CREATE INDEX "agent_threads_source_resume_id_index" ON "agent_threads" ("source_resume_id");--> statement-breakpoint
CREATE INDEX "agent_threads_application_id_index" ON "agent_threads" ("application_id");--> statement-breakpoint
CREATE INDEX "ai_providers_user_id_enabled_index" ON "ai_providers" ("user_id","enabled");--> statement-breakpoint
CREATE INDEX "ai_providers_user_id_last_used_at_index" ON "ai_providers" ("user_id","last_used_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "ai_providers_user_id_created_at_index" ON "ai_providers" ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "ai_providers_user_id_index" ON "ai_providers" ("user_id") WHERE "is_default";--> statement-breakpoint
CREATE INDEX "ai_request_user_id_created_at_index" ON "ai_request" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "ai_request_user_id_operation_id_index" ON "ai_request" ("user_id","operation_id");--> statement-breakpoint
CREATE INDEX "application_user_id_index" ON "application" ("user_id");--> statement-breakpoint
CREATE INDEX "application_user_id_updated_at_index" ON "application" ("user_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "application_user_id_trashed_at_index" ON "application" ("user_id","trashed_at");--> statement-breakpoint
CREATE INDEX "application_user_id_lane_id_index" ON "application" ("user_id","lane_id");--> statement-breakpoint
CREATE INDEX "application_resume_id_index" ON "application" ("resume_id");--> statement-breakpoint
CREATE INDEX "application_sent_resume_version_id_index" ON "application" ("sent_resume_version_id");--> statement-breakpoint
CREATE INDEX "application_lane_user_id_index" ON "application_lane" ("user_id");--> statement-breakpoint
CREATE INDEX "career_artifact_user_id_application_id_created_at_index" ON "career_artifact" ("user_id","application_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "career_artifact_job_id_index" ON "career_artifact" ("job_id");--> statement-breakpoint
CREATE INDEX "career_artifact_application_id_index" ON "career_artifact" ("application_id");--> statement-breakpoint
CREATE INDEX "career_fact_user_id_application_id_status_index" ON "career_fact" ("user_id","application_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "career_fact_user_id_source_key_index" ON "career_fact" ("user_id","source_key");--> statement-breakpoint
CREATE INDEX "career_fact_application_id_index" ON "career_fact" ("application_id");--> statement-breakpoint
CREATE UNIQUE INDEX "career_job_schedule_id_due_at_index" ON "career_job" ("schedule_id","due_at");--> statement-breakpoint
CREATE INDEX "career_job_status_lease_until_index" ON "career_job" ("status","lease_until");--> statement-breakpoint
CREATE INDEX "career_job_user_id_index" ON "career_job" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "career_notification_user_id_key_index" ON "career_notification" ("user_id","key");--> statement-breakpoint
CREATE INDEX "career_notification_user_id_created_at_index" ON "career_notification" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "career_notification_application_id_index" ON "career_notification" ("application_id");--> statement-breakpoint
CREATE UNIQUE INDEX "career_opportunity_user_id_url_index" ON "career_opportunity" ("user_id","url");--> statement-breakpoint
CREATE INDEX "career_opportunity_tracked_application_id_index" ON "career_opportunity" ("tracked_application_id");--> statement-breakpoint
CREATE INDEX "career_schedule_enabled_next_run_at_index" ON "career_schedule" ("enabled","next_run_at");--> statement-breakpoint
CREATE INDEX "career_schedule_user_id_index" ON "career_schedule" ("user_id");--> statement-breakpoint
CREATE INDEX "career_schedule_application_id_index" ON "career_schedule" ("application_id");--> statement-breakpoint
CREATE INDEX "career_story_user_id_application_id_index" ON "career_story" ("user_id","application_id");--> statement-breakpoint
CREATE INDEX "career_story_application_id_index" ON "career_story" ("application_id");--> statement-breakpoint
CREATE INDEX "career_transcript_user_id_application_id_index" ON "career_transcript" ("user_id","application_id");--> statement-breakpoint
CREATE INDEX "career_transcript_application_id_index" ON "career_transcript" ("application_id");--> statement-breakpoint
CREATE INDEX "career_workspace_user_id_index" ON "career_workspace" ("user_id");--> statement-breakpoint
CREATE INDEX "account_user_id_index" ON "account" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "account_provider_id_account_id_unique" ON "account" ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "passkey_user_id_index" ON "passkey" ("user_id");--> statement-breakpoint
CREATE INDEX "session_token_user_id_index" ON "session" ("token","user_id");--> statement-breakpoint
CREATE INDEX "session_expires_at_index" ON "session" ("expires_at");--> statement-breakpoint
CREATE INDEX "session_user_id_index" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "user_created_at_index" ON "user" ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_email_lower_unique_idx" ON "user" (lower("email"));--> statement-breakpoint
CREATE INDEX "verification_identifier_index" ON "verification" ("identifier");--> statement-breakpoint
CREATE INDEX "resume_created_at_index" ON "resume" ("created_at");--> statement-breakpoint
CREATE INDEX "resume_user_id_updated_at_index" ON "resume" ("user_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "resume_trashed_at_index" ON "resume" ("trashed_at") WHERE "trashed_at" is not null;--> statement-breakpoint
CREATE INDEX "resume_application_id_index" ON "resume" ("application_id");--> statement-breakpoint
CREATE INDEX "resume_version_resume_id_created_at_index" ON "resume_version" ("resume_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "resume_version_session_unique" ON "resume_version" ("resume_id","session_id") WHERE "kind" = 'auto';--> statement-breakpoint
CREATE INDEX "resume_version_user_id_index" ON "resume_version" ("user_id");--> statement-breakpoint
CREATE INDEX "storage_cleanup_job_due_index" ON "storage_cleanup_job" ("status","next_attempt_at") WHERE "status" = 'pending';--> statement-breakpoint
CREATE INDEX "ai_content_report_reviewed_at_created_at_index" ON "ai_content_report" ("reviewed_at","created_at");--> statement-breakpoint
CREATE INDEX "create_request_user_id_index" ON "create_request" ("user_id");--> statement-breakpoint
CREATE INDEX "feedback_comment_link_id_created_at_index" ON "feedback_comment" ("link_id","created_at");--> statement-breakpoint
CREATE INDEX "feedback_comment_user_id_index" ON "feedback_comment" ("user_id");--> statement-breakpoint
CREATE INDEX "feedback_event_link_id_created_at_index" ON "feedback_event" ("link_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "feedback_event_user_id_index" ON "feedback_event" ("user_id");--> statement-breakpoint
CREATE INDEX "feedback_link_user_id_created_at_index" ON "feedback_link" ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "feedback_link_resume_id_index" ON "feedback_link" ("resume_id");--> statement-breakpoint
ALTER TABLE "agent_actions" ADD CONSTRAINT "agent_actions_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_actions" ADD CONSTRAINT "agent_actions_thread_id_agent_threads_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "agent_threads"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_actions" ADD CONSTRAINT "agent_actions_message_id_agent_messages_id_fkey" FOREIGN KEY ("message_id") REFERENCES "agent_messages"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_actions" ADD CONSTRAINT "agent_actions_resume_id_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resume"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_attachments" ADD CONSTRAINT "agent_attachments_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_attachments" ADD CONSTRAINT "agent_attachments_thread_id_agent_threads_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "agent_threads"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_attachments" ADD CONSTRAINT "agent_attachments_message_id_agent_messages_id_fkey" FOREIGN KEY ("message_id") REFERENCES "agent_messages"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_messages" ADD CONSTRAINT "agent_messages_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_messages" ADD CONSTRAINT "agent_messages_thread_id_agent_threads_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "agent_threads"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_threads" ADD CONSTRAINT "agent_threads_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "agent_threads" ADD CONSTRAINT "agent_threads_ai_provider_id_ai_providers_id_fkey" FOREIGN KEY ("ai_provider_id") REFERENCES "ai_providers"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_threads" ADD CONSTRAINT "agent_threads_source_resume_id_resume_id_fkey" FOREIGN KEY ("source_resume_id") REFERENCES "resume"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_threads" ADD CONSTRAINT "agent_threads_working_resume_id_resume_id_fkey" FOREIGN KEY ("working_resume_id") REFERENCES "resume"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "agent_threads" ADD CONSTRAINT "agent_threads_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ai_providers" ADD CONSTRAINT "ai_providers_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ai_request" ADD CONSTRAINT "ai_request_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "application" ADD CONSTRAINT "application_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "application" ADD CONSTRAINT "application_resume_id_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resume"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "application" ADD CONSTRAINT "application_sent_resume_version_id_resume_version_id_fkey" FOREIGN KEY ("sent_resume_version_id") REFERENCES "resume_version"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "application" ADD CONSTRAINT "application_lane_owner_fk" FOREIGN KEY ("user_id","lane_id") REFERENCES "application_lane"("user_id","id");--> statement-breakpoint
ALTER TABLE "application_lane" ADD CONSTRAINT "application_lane_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "application_pipeline" ADD CONSTRAINT "application_pipeline_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_artifact" ADD CONSTRAINT "career_artifact_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_artifact" ADD CONSTRAINT "career_artifact_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_artifact" ADD CONSTRAINT "career_artifact_job_id_career_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "career_job"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "career_fact" ADD CONSTRAINT "career_fact_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_fact" ADD CONSTRAINT "career_fact_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_job" ADD CONSTRAINT "career_job_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_job" ADD CONSTRAINT "career_job_schedule_id_career_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "career_schedule"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_notification" ADD CONSTRAINT "career_notification_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_notification" ADD CONSTRAINT "career_notification_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_opportunity" ADD CONSTRAINT "career_opportunity_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_opportunity" ADD CONSTRAINT "career_opportunity_tracked_application_id_application_id_fkey" FOREIGN KEY ("tracked_application_id") REFERENCES "application"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "career_profile" ADD CONSTRAINT "career_profile_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_schedule" ADD CONSTRAINT "career_schedule_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_schedule" ADD CONSTRAINT "career_schedule_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_schedule" ADD CONSTRAINT "career_schedule_ai_provider_id_ai_providers_id_fkey" FOREIGN KEY ("ai_provider_id") REFERENCES "ai_providers"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "career_story" ADD CONSTRAINT "career_story_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_story" ADD CONSTRAINT "career_story_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_transcript" ADD CONSTRAINT "career_transcript_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_transcript" ADD CONSTRAINT "career_transcript_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_workspace" ADD CONSTRAINT "career_workspace_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "career_workspace" ADD CONSTRAINT "career_workspace_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "passkey" ADD CONSTRAINT "passkey_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "resume" ADD CONSTRAINT "resume_application_id_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "application"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "resume" ADD CONSTRAINT "resume_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "resume_version" ADD CONSTRAINT "resume_version_resume_id_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resume"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "resume_version" ADD CONSTRAINT "resume_version_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "resume_writing_review" ADD CONSTRAINT "resume_writing_review_resume_id_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resume"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "resume_writing_review" ADD CONSTRAINT "resume_writing_review_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "web_access_credentials" ADD CONSTRAINT "web_access_credentials_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ai_content_report" ADD CONSTRAINT "ai_content_report_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "create_request" ADD CONSTRAINT "create_request_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_comment" ADD CONSTRAINT "feedback_comment_link_id_feedback_link_id_fkey" FOREIGN KEY ("link_id") REFERENCES "feedback_link"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_comment" ADD CONSTRAINT "feedback_comment_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_event" ADD CONSTRAINT "feedback_event_link_id_feedback_link_id_fkey" FOREIGN KEY ("link_id") REFERENCES "feedback_link"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_event" ADD CONSTRAINT "feedback_event_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_link" ADD CONSTRAINT "feedback_link_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "feedback_link" ADD CONSTRAINT "feedback_link_resume_id_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resume"("id") ON DELETE CASCADE;

-- Hand-written database objects from historical migrations (drizzle-kit emits tables/indexes only).
CREATE OR REPLACE FUNCTION "reserve_released_username"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF TG_OP = 'DELETE' THEN
		IF NOT OLD."is_anonymous" THEN
			DELETE FROM "released_username" WHERE "username" = OLD."username";
		END IF;
		RETURN OLD;
	END IF;
	IF NEW."username" IS DISTINCT FROM OLD."username" AND NOT OLD."is_anonymous" THEN
		INSERT INTO "released_username" ("username", "user_id", "released_at") VALUES (OLD."username", OLD."id", now())
		ON CONFLICT ("username") DO UPDATE SET "user_id" = EXCLUDED."user_id", "released_at" = now();
	END IF;
	RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "lock_username_claim"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
	old_name text;
	new_name text;
	locked_name text;
BEGIN
	IF TG_OP <> 'INSERT' THEN old_name := lower(OLD."username"); END IF;
	IF TG_OP <> 'DELETE' THEN new_name := lower(NEW."username"); END IF;
	-- Claims and releases share transaction locks; ordering avoids opposite-rename deadlocks.
	FOR locked_name IN SELECT DISTINCT name FROM unnest(ARRAY[old_name, new_name]) AS names(name)
		WHERE name IS NOT NULL ORDER BY name
	LOOP
		PERFORM pg_advisory_xact_lock(hashtextextended('username:' || locked_name, 0));
	END LOOP;
	IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
	IF (TG_OP = 'INSERT' OR new_name IS DISTINCT FROM old_name) AND EXISTS (
		SELECT 1 FROM "released_username"
		WHERE "username" = new_name AND "released_at" > clock_timestamp() - interval '30 days'
			AND "user_id" IS NOT NULL AND "user_id" IS DISTINCT FROM NEW."id"
	) THEN
		RAISE unique_violation USING MESSAGE = 'Username is temporarily reserved', CONSTRAINT = 'user_username_unique';
	END IF;
	RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE FUNCTION "touch_edited_at"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	NEW."edited_at" := clock_timestamp();
	RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "resume_edited_at" BEFORE UPDATE OF "data" ON "resume"
	FOR EACH ROW WHEN (NEW."data" IS DISTINCT FROM OLD."data") EXECUTE FUNCTION "touch_edited_at"();
--> statement-breakpoint
CREATE FUNCTION application_assign_lane() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE chosen application_lane%ROWTYPE;
BEGIN
 IF NEW.lane_id IS NOT NULL THEN
  SELECT * INTO chosen FROM application_lane WHERE id = NEW.lane_id AND user_id = NEW.user_id;
 END IF;
 IF NEW.lane_id IS NULL OR
  (TG_OP = 'UPDATE' AND NEW.lane_id IS NOT DISTINCT FROM OLD.lane_id AND
   (chosen.id IS NULL OR NEW.status IS DISTINCT FROM OLD.status OR
    (chosen.closed_reason IS NOT NULL AND NEW.closed_reason IS DISTINCT FROM chosen.closed_reason))) THEN
  INSERT INTO application_pipeline (user_id) VALUES (NEW.user_id) ON CONFLICT DO NOTHING;
  INSERT INTO application_lane (id, user_id, category, label, color, position, system_key)
  SELECT 'application-lane:' || NEW.user_id || ':' || d.category, NEW.user_id, d.category, NULL, d.color, d.position, d.category
  FROM (VALUES
   ('saved', '#8D8C80', 0), ('applied', '#578BC7', 1), ('screening', '#319FA8', 2),
   ('interview', '#BB9135', 3), ('offer', '#449D70', 4), ('closed', '#C36B5C', 5)
  ) AS d(category, color, position) ON CONFLICT DO NOTHING;
  SELECT * INTO chosen FROM application_lane WHERE user_id = NEW.user_id AND system_key = NEW.status;
  NEW.lane_id := chosen.id;
 END IF;
 IF chosen.id IS NULL OR chosen.category <> NEW.status OR chosen.retired_at IS NOT NULL OR
  (chosen.closed_reason IS NOT NULL AND chosen.closed_reason IS DISTINCT FROM NEW.closed_reason) THEN
  RAISE EXCEPTION 'Application lane must be active, owned and compatible with its category and outcome' USING ERRCODE = '23514';
 END IF;
 RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER application_assign_lane_trigger BEFORE INSERT OR UPDATE OF user_id, status, lane_id, closed_reason ON application
FOR EACH ROW EXECUTE FUNCTION application_assign_lane();
--> statement-breakpoint
CREATE OR REPLACE FUNCTION enqueue_account_storage_cleanup() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
	-- The account prefix covers every document prefix, so replace narrower jobs with one durable account job. No user
	-- foreign key exists on purpose: this row must survive the deletion that created it.
	DELETE FROM storage_cleanup_job WHERE owner_id = OLD.id;
	INSERT INTO storage_cleanup_job (id, owner_id, storage_key)
	VALUES (OLD.id || ':account', OLD.id, 'uploads/' || OLD.id)
	ON CONFLICT (owner_id, storage_key) DO NOTHING;
	RETURN OLD;
END;
$$;--> statement-breakpoint
CREATE TRIGGER user_account_storage_cleanup
AFTER DELETE ON "user"
FOR EACH ROW EXECUTE FUNCTION enqueue_account_storage_cleanup();
--> statement-breakpoint
CREATE FUNCTION sync_account_follow_up_clock() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
 a application%ROWTYPE;
 s career_schedule%ROWTYPE;
 at_new timestamptz;
 completed boolean;
BEGIN
 FOR a IN SELECT * FROM application WHERE user_id=NEW.id AND follow_up_date_only AND follow_up_at IS NOT NULL ORDER BY id FOR UPDATE LOOP
  at_new := ((a.follow_up_at AT TIME ZONE 'UTC')::date + time '09:00') AT TIME ZONE NEW.timezone;
  IF (at_new AT TIME ZONE NEW.timezone)::date <> (a.follow_up_at AT TIME ZONE 'UTC')::date OR (at_new AT TIME ZONE NEW.timezone)::time <> time '09:00' THEN
   RAISE EXCEPTION 'A follow-up date does not exist in the selected timezone';
  END IF;
  SELECT * INTO s FROM career_schedule WHERE user_id=NEW.id AND application_id=a.id AND kind='follow-up' ORDER BY updated_at DESC,id DESC LIMIT 1 FOR UPDATE;
  IF FOUND THEN
   -- last_queued_at is the occurrence watermark; terminal jobs retain their original actual due time.
   SELECT s.last_queued_at IS NOT NULL AND COALESCE((SELECT status='completed' FROM career_job WHERE schedule_id=s.id ORDER BY created_at DESC,id DESC LIMIT 1),false) INTO completed;
   IF at_new IS DISTINCT FROM s.next_run_at THEN
    UPDATE career_job SET status='canceled',lease=NULL,lease_until=NULL WHERE schedule_id=s.id AND status IN ('queued','running');
   END IF;
   UPDATE career_schedule SET timezone=NEW.timezone,next_run_at=at_new,
    last_queued_at=CASE WHEN completed THEN at_new WHEN at_new IS DISTINCT FROM s.next_run_at THEN NULL ELSE s.last_queued_at END
   WHERE id=s.id;
  END IF;
 END LOOP;
 RETURN NEW;
END;
$$;

--> statement-breakpoint
CREATE TRIGGER "user_released_username" AFTER UPDATE OF "username" OR DELETE ON "user" FOR EACH ROW EXECUTE FUNCTION "reserve_released_username"();--> statement-breakpoint
CREATE TRIGGER "user_username_claim" BEFORE INSERT OR UPDATE OF "username" OR DELETE ON "user"
	FOR EACH ROW EXECUTE FUNCTION "lock_username_claim"();--> statement-breakpoint
CREATE TRIGGER user_follow_up_clock AFTER UPDATE OF timezone ON "user"
FOR EACH ROW EXECUTE FUNCTION sync_account_follow_up_clock();
