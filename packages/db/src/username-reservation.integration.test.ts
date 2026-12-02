import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";
import { Pool } from "pg";

describe.skipIf(!process.env.INTEGRATIONS_TEST_DATABASE_URL)("serialized username claims", () => {
	const namespace = `username_test_${randomUUID().replaceAll("-", "")}`;
	let admin: Pool;
	let pool: Pool;
	beforeAll(async () => {
		admin = new Pool({ connectionString: process.env.INTEGRATIONS_TEST_DATABASE_URL });
		await admin.query(`CREATE SCHEMA ${namespace}`);
		pool = new Pool({
			connectionString: process.env.INTEGRATIONS_TEST_DATABASE_URL,
			options: `-c search_path=${namespace}`,
			max: 3,
		});
		const migrations = new URL("../../../migrations/", import.meta.url);
		for (const name of (await readdir(migrations)).filter((name) => /^\d+_/.test(name)).sort()) {
			await pool.query(
				(await readFile(new URL(`${name}/migration.sql`, migrations), "utf8")).replaceAll('"public".', ""),
			);
		}
	}, 30_000);
	afterAll(async () => {
		await pool?.end();
		await admin?.query(`DROP SCHEMA IF EXISTS ${namespace} CASCADE`);
		await admin?.end();
	});
	it.each(["rename", "delete"])("settles a concurrent claim after %s commits", async (operation) => {
		const name = `owner-${operation}`;
		await pool.query(
			`INSERT INTO "user" (id,name,email,username,display_username) VALUES
			($1,$1,$1 || '@example.test',$1,$1),($2,$2,$2 || '@example.test',$2,$2)`,
			[name, `claimant-${operation}`],
		);
		// Older deletions left ownerless reservations behind. Deleting the account must clear one too.
		if (operation === "delete")
			await pool.query("INSERT INTO released_username (username,user_id) VALUES ($1,NULL)", [name]);
		const release = await pool.connect();
		const claim = await pool.connect();
		try {
			await release.query("BEGIN");
			await release.query(
				operation === "rename"
					? "UPDATE \"user\" SET username = username || '-new' WHERE id=$1"
					: 'DELETE FROM "user" WHERE id=$1',
				[name],
			);
			const pid = (await claim.query("SELECT pg_backend_pid() AS pid")).rows[0].pid;
			const pending = claim.query('UPDATE "user" SET username=$1 WHERE id=$2', [name, `claimant-${operation}`]).then(
				(result) => result,
				(error: unknown) => error,
			);
			await expect
				.poll(async () => (await pool.query("SELECT cardinality(pg_blocking_pids($1)) AS count", [pid])).rows[0].count)
				.toBeGreaterThan(0);
			await release.query("COMMIT");
			if (operation === "rename") {
				expect(await pending).toMatchObject({ code: "23505", constraint: "user_username_unique" });
				await expect(release.query('UPDATE "user" SET username=$1 WHERE id=$1', [name])).resolves.toMatchObject({
					rowCount: 1,
				});
			} else {
				expect(await pending).toMatchObject({ rowCount: 1 });
				expect((await pool.query("SELECT 1 FROM released_username WHERE username=$1", [name])).rows).toEqual([]);
			}
		} finally {
			await release.query("ROLLBACK");
			release.release();
			claim.release();
		}
	});
});
