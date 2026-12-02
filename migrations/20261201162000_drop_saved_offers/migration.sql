-- The Offers page and saved offer terms are gone: remove the artifacts that only it used.
DELETE FROM "career_artifact" WHERE "data"->>'kind' = 'offer';
