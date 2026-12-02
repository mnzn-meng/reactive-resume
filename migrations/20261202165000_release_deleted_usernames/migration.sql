-- Deleting an account frees its username immediately. Older deletions left an ownerless reservation, which kept the
-- name locked for everyone; clear those rows first.
DELETE FROM "released_username" WHERE "user_id" IS NULL;
--> statement-breakpoint
-- Renames still reserve the old name for its previous owner. A deletion clears the name instead of reserving it.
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
