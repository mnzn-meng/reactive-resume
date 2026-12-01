import type { CareerSource } from "@zhiye/schema/career";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as tables from "@zhiye/db/schema";
import {
	careerOfferInputSchema,
	careerProfileDataSchema,
	offerTermsSchema,
	savedItemDataSchema,
} from "@zhiye/schema/career";
import { defaultResumeData } from "@zhiye/schema/resume/default";
import { truncateCascade } from "../../test-database";

const fixture = vi.hoisted(() => {
	process.env.ENCRYPTION_SECRET ??= "isolated-test-encryption-secret-32-characters";
	return {
		db: undefined as ReturnType<typeof drizzle> | undefined,
		generate: vi.fn(),
		provider: vi.fn(async () => ({
			id: "fixture",
			recipientVersion: "fixture-revision",
			provider: "openai",
			model: "fixture",
			apiKey: "synthetic",
		})),
		storageDelete: vi.fn().mockResolvedValue(undefined),
	};
});
vi.mock("@zhiye/db/client", () => ({
	get db() {
		return fixture.db;
	},
}));

vi.mock("../ai/application-generation", () => ({ generateJson: fixture.generate }));
vi.mock("../ai-providers/service", () => ({
	aiProvidersService: {
		assertAvailable: async () => {},
		getRunnableById: async () => ({
			id: "fixture",
			recipientVersion: "fixture-revision",
			provider: "openai",
			model: "fixture",
			apiKey: "synthetic",
		}),
		getDefaultRunnable: fixture.provider,
	},
}));
vi.mock("../ai/service", () => ({ getModel: () => ({}) }));
vi.mock("../storage/service", async () => {
	const actual = await vi.importActual<typeof import("../storage/service")>("../storage/service");
	return { ...actual, getStorageService: () => ({ delete: fixture.storageDelete }) };
});

function getDb() {
	if (!fixture.db) throw new Error("Test database is not initialized.");
	return fixture.db;
}

const databaseUrl = process.env.INTEGRATIONS_TEST_DATABASE_URL ?? process.env.COVER_LETTER_TEST_DATABASE_URL;
const round = {
	id: "alice-round",
	type: "interview" as const,
	at: new Date("2030-10-08T10:00:00Z"),
	kind: "technical" as const,
	durationMinutes: 45,
	location: "Video",
	notes: "Reliability discussion",
	audience: "practitioner" as const,
	participants: [{ name: "Alex Example", role: "Technical lead" }],
	timezone: "Europe/Berlin",
};

function resumeData(headline: string) {
	const data = structuredClone(defaultResumeData);
	data.basics.headline = headline;
	return data;
}

describe("mergeCareerProfile", () => {
	it("carries stored search regions only when the input leaves the key out", async () => {
		const { mergeCareerProfile } = await import("./service");
		const stored = careerProfileDataSchema.parse({ searchRegions: ["AU"] });
		const missing = careerProfileDataSchema.parse({ priorities: "x" });

		expect(mergeCareerProfile(stored, missing)).toEqual({ ...missing, searchRegions: ["AU"] });
		expect(mergeCareerProfile(stored, { ...missing, searchRegions: [] }).searchRegions).toEqual([]);
		expect(mergeCareerProfile(stored, { ...missing, searchRegions: null }).searchRegions).toBeNull();
		expect(mergeCareerProfile(stored, { ...missing, searchRegions: ["DE", "FR"] }).searchRegions).toEqual(["DE", "FR"]);
	}, 30_000);
});

// Real PostgreSQL, opt-in only. Every table and FK comes from shipped migrations in a unique schema.
describe.skipIf(!databaseUrl)("career knowledge, context and data lifecycle", () => {
	let service: typeof import("./service").careerService;
	let applications: typeof import("../applications/service").applicationService;
	let admin: Pool;
	let pool: Pool;
	const schemaName = `career_test_${randomUUID().replaceAll("-", "")}`;

	beforeAll(async () => {
		admin = new Pool({ connectionString: databaseUrl });
		await admin.query(`CREATE SCHEMA ${schemaName}`);
		// Match deployments with a single request connection; nested global queries must not deadlock.
		pool = new Pool({
			connectionString: databaseUrl,
			max: 1,
			connectionTimeoutMillis: 2000,
			options: `-c search_path=${schemaName}`,
		});
		fixture.db = drizzle({ client: pool });
		const migrations = new URL("../../../../../migrations/", import.meta.url);
		const directories = (await readdir(migrations, { withFileTypes: true }))
			.filter((entry) => entry.isDirectory() && /^\d+_/.test(entry.name))
			.map((entry) => entry.name)
			.sort();
		for (const directory of directories) {
			const file = new URL(`${directory}/migration.sql`, migrations);
			if (!existsSync(file)) continue;
			const migration = await readFile(file, "utf8");
			await pool.query(migration.replaceAll('"public".', ""));
		}
		service = (await import("./service")).careerService;
		applications = (await import("../applications/service")).applicationService;
	}, 30_000);

	afterAll(async () => {
		await pool?.end();
		await admin?.query(`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`);
		await admin?.end();
	});

	async function thread(id: string, userId: string, applicationId: string | null) {
		await getDb()
			.insert(tables.agentThread)
			.values({
				id,
				userId,
				applicationId,
				scope: applicationId ? "application" : "career",
				title: "Synthetic coaching",
			});
	}

	async function fact(userId: string, text: string, applicationId: string | null = null, source?: CareerSource) {
		const saved = await service.saveFact(userId, {
			applicationId,
			text,
			category: "accomplishment",
			source: source ?? { kind: "manual", id: randomUUID(), quote: text },
		});
		if (!saved) throw new Error("Expected a new fact.");
		return saved;
	}

	function story(factIds: string[], applicationId: string | null = null) {
		return {
			applicationId,
			title: "Reliability incident",
			situation: "A service failed.",
			task: "Restore service.",
			action: "Coordinated the response.",
			result: "Service recovered.",
			reflection: "Document the handoff.",
			factIds,
			tags: ["reliability"],
		};
	}

	const fit = { kind: "fit", headline: "A relevant role", summary: "", requirements: [], checks: [], ask: null };

	async function savedItem(applicationId: string, data: unknown, factIds: string[] = []) {
		const context = await service.context({ userId: "alice", applicationId });
		const item = await service.saveSavedItem({
			userId: "alice",
			applicationId,
			interviewId: null,
			title: "Synthetic item",
			data: savedItemDataSchema.parse(data),
			evidence: { factIds, storyIds: [] },
			inputVersion: context.version,
		});
		if (!item) throw new Error("Expected a saved item.");
		return item;
	}

	beforeEach(async () => {
		fixture.generate.mockReset();
		fixture.provider.mockClear();
		fixture.storageDelete.mockReset().mockResolvedValue(undefined);
		await truncateCascade(pool, ["user", "released_username"]);
		await getDb()
			.insert(tables.user)
			.values(
				["alice", "bob"].map((id) => ({
					id,
					name: id,
					email: `${id}@example.test`,
					username: `${schemaName}-${id}`,
					displayUsername: `${schemaName}-${id}`,
				})),
			);
		await getDb()
			.insert(tables.resume)
			.values([
				{
					id: "shared-resume",
					userId: "alice",
					name: "Current",
					data: resumeData("LIVE UNSUBMITTED DRAFT"),
				},
				{ id: "bob-resume", userId: "bob", name: "Bob", data: resumeData("Bob private history") },
			]);
		await getDb()
			.insert(tables.resumeVersion)
			.values([
				{
					id: "sent-acme",
					resumeId: "shared-resume",
					userId: "alice",
					kind: "sent",
					data: resumeData("ACME submitted reliability lead"),
				},
				{
					id: "sent-nova",
					resumeId: "shared-resume",
					userId: "alice",
					kind: "sent",
					data: resumeData("NOVA submitted mentor"),
				},
				{
					id: "sent-bob",
					resumeId: "bob-resume",
					userId: "bob",
					kind: "sent",
					data: resumeData("Bob private history"),
				},
			]);
		await getDb()
			.insert(tables.application)
			.values([
				{
					id: "alice-app",
					userId: "alice",
					company: "ACME",
					role: "Reliability engineer",
					resumeId: "shared-resume",
					sentResumeVersionId: "sent-acme",
					activity: [round],
					updatedAt: new Date("2026-01-01T00:00:00Z"),
				},
				{
					id: "alice-other",
					userId: "alice",
					company: "NOVA",
					role: "Engineering mentor",
					resumeId: "shared-resume",
					sentResumeVersionId: "sent-nova",
					activity: [{ ...round, id: "nova-round", notes: "Mentorship discussion" }],
				},
				{ id: "bob-app", userId: "bob", company: "Other", role: "Designer", resumeId: "bob-resume" },
			]);
		await thread("alice-shared", "alice", null);
		await thread("alice-private", "alice", "alice-app");
		await thread("bob-private", "bob", "bob-app");
		await getDb()
			.insert(tables.agentMessage)
			.values([
				{
					id: "alice-message",
					userId: "alice",
					threadId: "alice-shared",
					role: "user",
					sequence: 1,
					uiMessage: {
						role: "user",
						parts: [{ type: "text", text: "I reduced recovery time by 40 percent during the migration." }],
					},
				},
				{
					id: "private-message",
					userId: "alice",
					threadId: "alice-private",
					role: "user",
					sequence: 1,
					uiMessage: { role: "user", parts: [{ type: "text", text: "My ACME interview notes are private." }] },
				},
				{
					id: "bob-message",
					userId: "bob",
					threadId: "bob-private",
					role: "user",
					sequence: 1,
					uiMessage: { role: "user", parts: [{ type: "text", text: "Bob private accomplishment." }] },
				},
			]);
	});

	it("saves manual offers without AI, preserves terms and rejects another owner's application", async () => {
		const input = careerOfferInputSchema.parse({
			applicationId: "alice-app",
			currency: "EUR",
			period: "year",
			base: 95000,
			variable: null,
			equity: "Options; value unknown",
			officeDays: 0,
		});
		const before = await applications.getById({ userId: "alice", id: "alice-app" });
		const first = await service.createOffer("alice", input);
		const second = await service.createOffer("alice", {
			...input,
			applicationId: "alice-other",
			currency: "USD",
			period: "month",
			base: 8000,
			variable: 0,
		});
		expect(first).toMatchObject({
			applicationId: "alice-app",
			userId: "alice",
			data: { kind: "offer", currency: "EUR", period: "year", base: 95000, variable: null, officeDays: 0 },
		});
		expect(second).toMatchObject({
			applicationId: "alice-other",
			data: { kind: "offer", currency: "USD", period: "month", variable: 0 },
		});
		expect(await service.savedItems({ userId: "alice", kind: "offer" })).toHaveLength(2);
		expect(await service.savedItems({ userId: "bob", kind: "offer" })).toEqual([]);
		await expect(service.createOffer("bob", input)).rejects.toMatchObject({ code: "NOT_FOUND" });
		await expect(service.createOffer("alice", { ...input, applicationId: "missing" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(await applications.getById({ userId: "alice", id: "alice-app" })).toEqual(before);
		expect(fixture.generate).not.toHaveBeenCalled();
		expect(fixture.provider).not.toHaveBeenCalled();
	});

	it("isolates accounts and application-private evidence until its owner explicitly shares it", async () => {
		const shared = await fact("alice", "I mentor junior engineers.");
		const privateFact = await fact("alice", "My ACME interview notes are private.", "alice-app", {
			kind: "user-message",
			id: "private-message",
			quote: "My ACME interview notes are private.",
		});
		const bob = await fact("bob", "Bob private accomplishment.");
		const privateStory = await service.saveStory("alice", story([privateFact.id], "alice-app"));
		expect(
			(await service.context({ userId: "alice", applicationId: "alice-app" })).facts.map((item) => item.id).sort(),
		).toEqual([shared.id, privateFact.id].sort());
		expect(
			(await service.context({ userId: "alice", applicationId: "alice-other" })).facts.map((item) => item.id),
		).toEqual([shared.id]);
		expect(await service.stories({ userId: "alice" })).toEqual([]);
		await expect(service.context({ userId: "bob", applicationId: "alice-app" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await expect(
			fact("alice", "Bob private accomplishment.", null, {
				kind: "user-message",
				id: "bob-message",
				quote: "Bob private accomplishment.",
			}),
		).rejects.toMatchObject({ code: "NOT_FOUND" });
		await expect(fact("alice", privateFact.text, null, privateFact.source)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await expect(service.saveStory("alice", story([bob.id]))).rejects.toMatchObject({ code: "BAD_REQUEST" });
		await expect(service.saveStory("alice", story([privateFact.id]))).rejects.toMatchObject({ code: "BAD_REQUEST" });
		await expect(service.updateFact("bob", { id: privateFact.id, text: "Overwrite" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await expect(service.forgetFact("bob", privateFact.id)).rejects.toMatchObject({ code: "NOT_FOUND" });
		// Resume fact review reads only the caller's resume.
		await expect(service.proposeResumeFacts("bob", "shared-resume")).rejects.toMatchObject({ code: "NOT_FOUND" });
		await service.deleteStory("bob", privateStory.id);
		expect((await service.stories({ userId: "alice", applicationId: "alice-app" })).map((item) => item.id)).toEqual([
			privateStory.id,
		]);
		await service.updateFact("alice", { id: privateFact.id, share: true });
		expect((await service.context({ userId: "alice" })).facts.map((item) => item.id)).toContain(privateFact.id);
		expect((await service.context({ userId: "bob" })).facts.map((item) => item.id)).toEqual([bob.id]);
	});

	it.each(["corrected", "excluded", "forgotten"] as const)(
		"imports sibling resume quotations without reviving a %s fact",
		async (change) => {
			const data = resumeData("Source resume");
			data.summary.content = "<p>I led Project Willow.</p>";
			data.sections.skills.items = [
				{
					id: "skill",
					hidden: false,
					icon: "",
					iconColor: "",
					name: "TypeScript",
					proficiency: "",
					level: 0,
					keywords: [],
				},
			];
			await getDb().update(tables.resume).set({ data }).where(eq(tables.resume.id, "shared-resume"));
			const review = await service.proposeResumeFacts("alice", "shared-resume");
			expect(review.proposals).toHaveLength(2);
			const first = review.proposals[0];
			if (!first) throw new Error("Expected the summary proposal.");
			const input = { resumeId: review.id, updatedAt: review.updatedAt, proposals: review.proposals };
			expect(await service.saveResumeFacts("alice", { ...input, proposals: [first] })).toEqual({
				saved: 1,
				skipped: 0,
			});
			const [original] = await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.userId, "alice"));
			if (!original) throw new Error("Expected the imported summary.");
			if (change === "forgotten") await service.forgetFact("alice", original.id);
			else
				await service.updateFact("alice", {
					id: original.id,
					...(change === "corrected" ? { text: "I contributed to Project Willow." } : { status: "excluded" }),
				});
			const [retained] = await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, original.id));
			expect(await service.saveResumeFacts("alice", input)).toEqual({ saved: 1, skipped: 1 });
			const rows = await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.userId, "alice"));
			expect(rows).toHaveLength(2);
			expect(rows.find((row) => row.id === original.id)).toEqual(retained);
			expect(rows.find((row) => row.id !== original.id)).toMatchObject({
				text: "TypeScript",
				status: "active",
				applicationId: null,
				source: { id: "shared-resume", quote: "- **TypeScript**" },
			});
			expect(await service.saveResumeFacts("alice", input)).toEqual({ saved: 0, skipped: 2 });
		},
	);

	it("resolves each application's submitted resume and verifies quotations against that version", async () => {
		const acme = await service.context({ userId: "alice", applicationId: "alice-app", interviewId: "alice-round" });
		const nova = await service.context({ userId: "alice", applicationId: "alice-other", interviewId: "nova-round" });
		expect(acme).toMatchObject({
			application: { company: "ACME" },
			interview: { id: "alice-round", notes: "Reliability discussion" },
			resume: { submitted: true, version: "sent-acme", source: { kind: "resume-version", id: "sent-acme" } },
		});
		expect(nova).toMatchObject({
			application: { company: "NOVA" },
			interview: { id: "nova-round" },
			resume: { version: "sent-nova" },
		});
		expect(acme.resume?.text).toContain("ACME submitted reliability lead");
		expect(acme.resume?.text).not.toContain("LIVE UNSUBMITTED DRAFT");
		expect(nova.resume?.text).toContain("NOVA submitted mentor");
		await expect(
			service.context({ userId: "alice", applicationId: "alice-app", interviewId: "nova-round" }),
		).rejects.toMatchObject({ code: "NOT_FOUND" });
		const source: CareerSource = { kind: "resume-version", id: "sent-acme", quote: "ACME submitted reliability lead" };
		expect(await fact("alice", source.quote, "alice-app", source)).toMatchObject({ source });
		await expect(
			fact("alice", "Invented claim", "alice-app", { ...source, quote: "NOVA submitted mentor" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
		await expect(
			fact("alice", "Bob private history", null, {
				kind: "resume-version",
				id: "sent-bob",
				quote: "Bob private history",
			}),
		).rejects.toMatchObject({ code: "NOT_FOUND" });
	});

	it("atomically corrects type and scope, invalidates earlier coaching and preserves legacy correction history", async () => {
		const saved = await fact("alice", "Fictional mentoring result");
		const supporting = await service.saveStory("alice", story([saved.id]));
		const previous = await service.context({ userId: "alice" });
		const before = { text: saved.text, category: saved.category, applicationId: saved.applicationId };
		await getDb()
			.update(tables.application)
			.set({ notes: "Fictional independent notes edit" })
			.where(eq(tables.application.id, "alice-app"));
		await service.updateFact("alice", { id: saved.id, before, category: "skill", applicationId: "alice-app" });
		const [row] = await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id));
		expect(row).toMatchObject({
			text: saved.text,
			category: "skill",
			applicationId: "alice-app",
			status: "active",
			source: saved.source,
		});
		expect(row?.revisions).toEqual([{ ...before, at: expect.any(String) }]);
		const shared = await service.context({ userId: "alice" });
		expect(shared.memoryVersion).not.toBe(previous.memoryVersion);
		expect(await service.memoryCutoff("alice")).toEqual(row?.updatedAt);
		expect(shared.facts).not.toContainEqual(expect.objectContaining({ id: saved.id }));
		expect(shared.stories).not.toContainEqual(expect.objectContaining({ id: supporting.id }));
		expect((await service.context({ userId: "alice", applicationId: "alice-app" })).facts).toContainEqual(
			expect.objectContaining({ id: saved.id, category: "skill" }),
		);
		await expect(
			service.saveStory("alice", story([saved.id]), undefined, previous.memoryVersion),
		).rejects.toMatchObject({ code: "CONFLICT" });
		await service.updateFact("alice", { id: saved.id, share: true });
		await service.updateFact("alice", { id: saved.id, text: "Fictional corrected mentoring result" });
		expect((await service.facts({ userId: "alice" })).find((entry) => entry.id === saved.id)).toMatchObject({
			applicationId: null,
			text: "Fictional corrected mentoring result",
		});
		await service.forgetFact("alice", saved.id);
		expect((await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0]).toMatchObject(
			{ text: "", revisions: [], source: { quote: "" }, status: "forgotten" },
		);
	});

	it("rejects stale, foreign, trashed and forgotten corrections without partially writing text", async () => {
		const saved = await fact("alice", "Fictional original");
		const before = { text: saved.text, category: saved.category, applicationId: saved.applicationId };
		const correction = { id: saved.id, before, text: "Fictional private correction", category: "skill" as const };
		await expect(service.updateFact("alice", { ...correction, applicationId: "bob-app" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await getDb()
			.update(tables.application)
			.set({ trashedAt: new Date() })
			.where(eq(tables.application.id, "alice-other"));
		await expect(service.updateFact("alice", { ...correction, applicationId: "alice-other" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await expect(service.updateFact("bob", { ...correction, applicationId: "bob-app" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect((await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0]).toEqual(
			saved,
		);
		await service.updateFact("alice", { id: saved.id, text: "Fictional newer correction" });
		const current = (await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0];
		await expect(service.updateFact("alice", { ...correction, applicationId: "alice-app" })).rejects.toMatchObject({
			code: "CONFLICT",
		});
		expect((await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0]).toEqual(
			current,
		);
		await service.forgetFact("alice", saved.id);
		await expect(service.updateFact("alice", correction)).rejects.toMatchObject({ code: "NOT_FOUND" });
		expect((await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0]).toMatchObject(
			{ text: "", revisions: [], status: "forgotten", source: { quote: "" } },
		);
	});

	it("rechecks the correction scope after a concurrent application lifetime write without partial text", async () => {
		const saved = await fact("alice", "Fictional original before lifetime race");
		const concurrent = new Pool({ connectionString: databaseUrl, max: 2, options: `-c search_path=${schemaName}` });
		const original = fixture.db;
		const holder = await pool.connect();
		let correcting: Promise<unknown> | undefined;
		try {
			await holder.query("BEGIN");
			await holder.query("UPDATE application SET trashed_at=now() WHERE id=$1", ["alice-app"]);
			const pid = (await holder.query<{ pid: number }>("SELECT pg_backend_pid() AS pid")).rows[0]?.pid;
			if (!pid) throw new Error("Missing lock holder");
			fixture.db = drizzle({ client: concurrent });
			correcting = service
				.updateFact("alice", {
					id: saved.id,
					before: { text: saved.text, category: saved.category, applicationId: null },
					text: "Fictional private correction",
					category: "skill",
					applicationId: "alice-app",
				})
				.then(
					() => "saved",
					(error: unknown) => error,
				);
			await vi.waitFor(
				async () => {
					const result = await admin.query<{ query: string; blockers: number[] }>(
						"SELECT query,pg_blocking_pids(pid) AS blockers FROM pg_stat_activity WHERE wait_event_type='Lock' AND datname=current_database()",
					);
					expect(result.rows.some((row) => row.blockers.includes(pid) && row.query.includes("application"))).toBe(true);
				},
				{ timeout: 5000, interval: 10 },
			);
			expect(
				(await holder.query("SELECT text,category,application_id FROM career_fact WHERE id=$1", [saved.id])).rows[0],
			).toEqual({ text: saved.text, category: saved.category, application_id: null });
			await holder.query("COMMIT");
			expect(await correcting).toMatchObject({ code: "NOT_FOUND" });
			expect((await getDb().select().from(tables.careerFact).where(eq(tables.careerFact.id, saved.id)))[0]).toEqual(
				saved,
			);
		} finally {
			await holder.query("ROLLBACK");
			holder.release();
			await Promise.allSettled([correcting]);
			fixture.db = original;
			await concurrent.end();
		}
	});

	it("projects only forgotten counts and timestamps, including legacy rows, with account and lifetime isolation", async () => {
		const at = new Date("2026-10-30T23:30:00Z");
		const shared = await fact("alice", "Fictional legacy erased text");
		const privateFact = await fact("alice", "Fictional legacy private text", "alice-app");
		const trashed = await fact("alice", "Fictional trashed text", "alice-other");
		const foreign = await fact("bob", "Fictional foreign text");
		for (const entry of [shared, privateFact, trashed, foreign])
			await getDb()
				.update(tables.careerFact)
				.set({
					status: "forgotten",
					updatedAt: at,
					revisions: [{ text: "Fictional legacy revision", at: at.toISOString() }],
				})
				.where(eq(tables.careerFact.id, entry.id));
		await getDb()
			.update(tables.application)
			.set({ trashedAt: new Date() })
			.where(eq(tables.application.id, "alice-other"));
		expect(await service.forgottenFacts("alice")).toEqual([{ count: 2, at }]);
		expect(await service.forgottenFacts("bob")).toEqual([{ count: 1, at }]);
		expect(await service.facts({ userId: "alice", all: true })).toEqual([]);
	});

	it("keeps stories and saved items through a correction, unlinks a forgotten fact, and blocks re-extraction", async () => {
		const original = "I reduced recovery time by 40 percent";
		const remembered = {
			applicationId: null,
			text: original,
			category: "accomplishment" as const,
			source: { kind: "user-message" as const, id: "alice-message", quote: original },
		};
		// Automatic memory saves nothing until the user switches it from "ask" (the default) to "auto".
		expect(await service.saveFact("alice", remembered, true)).toBeNull();
		await service.saveProfile("alice", careerProfileDataSchema.parse({ memoryMode: "auto" }));
		const saved = await service.saveFact("alice", remembered, true);
		if (!saved) throw new Error("Expected automatic memory.");
		const kept = await fact("alice", "I mentor junior engineers.");
		const savedStory = await service.saveStory("alice", story([saved.id, kept.id]));
		const item = await savedItem("alice-app", fit, [saved.id, kept.id]);
		const beforeCorrection = await service.context({ userId: "alice" });
		await service.updateFact("alice", { id: saved.id, text: "I reduced recovery time by 25 percent." });
		const context = await service.context({ userId: "alice" });
		expect(context.facts.find((entry) => entry.id === saved.id)).toMatchObject({
			text: "I reduced recovery time by 25 percent.",
			source: { kind: "user-message", id: "alice-message" },
		});
		await expect(
			service.saveStory("alice", { ...story([saved.id]), result: original }, undefined, beforeCorrection.memoryVersion),
		).rejects.toMatchObject({ code: "CONFLICT" });
		expect(JSON.stringify(context)).not.toContain("40 percent");
		expect((await service.facts({ userId: "alice" })).find((entry) => entry.id === saved.id)?.revisions).toMatchObject([
			{ text: original },
		]);
		expect(await service.stories({ userId: "alice" })).toMatchObject([
			{ id: savedStory.id, data: { factIds: [saved.id, kept.id] } },
		]);
		expect(await service.savedItems({ userId: "alice", applicationId: "alice-app" })).toMatchObject([
			{ id: item.id, evidence: { factIds: [saved.id, kept.id] } },
		]);
		await service.forgetFact("alice", saved.id);
		expect((await service.facts({ userId: "alice" })).map((entry) => entry.id)).toEqual([kept.id]);
		expect(await service.stories({ userId: "alice" })).toMatchObject([{ id: savedStory.id, data: { factIds: [] } }]);
		expect(await service.savedItems({ userId: "alice", applicationId: "alice-app" })).toMatchObject([
			{ id: item.id, evidence: { factIds: [kept.id] } },
		]);
		const expanded = "I reduced recovery time by 40 percent during the migration.";
		expect(
			await service.saveFact(
				"alice",
				{ ...remembered, text: expanded, source: { ...remembered.source, quote: expanded } },
				true,
			),
		).toBeNull();
		expect((await service.exportData("alice")).facts).toContainEqual(
			expect.objectContaining({
				id: saved.id,
				status: "forgotten",
				text: "",
				revisions: [],
				source: expect.objectContaining({ quote: "" }),
			}),
		);
	});

	it("gives the coach real interview debriefs, never practice, and only when memory is shared", async () => {
		await savedItem("alice-app", {
			kind: "practice",
			question: "Describe an incident.",
			origin: "simulated",
			mode: "typed",
			answer: "I coordinated the response.",
			title: "Clear",
			works: "",
			strengthen: "",
			opening: "",
			note: "Clear",
		});
		await savedItem("alice-app", {
			kind: "debrief",
			round: "Technical",
			question: "Describe an incident.",
			answer: "I coordinated the response.",
			landed: "well",
			title: "Landed",
			verdicts: [],
			nextRound: "",
			priority: "",
			plan: [],
		});
		const { buildCareerTools } = await import("./tools");
		const input = {
			userId: "alice",
			context: await service.context({ userId: "alice", applicationId: "alice-app" }),
			shareApplication: true,
			shareMemory: true,
			tab: undefined,
			sourceMessageId: undefined,
		};
		const history = buildCareerTools(input).read_real_interview_history?.execute?.(
			{},
			{
				toolCallId: "history",
				messages: [],
				context: {},
			},
		);
		expect(await history).toMatchObject([{ data: { kind: "debrief" } }]);
		expect(buildCareerTools({ ...input, shareMemory: false })).not.toHaveProperty("read_real_interview_history");
	});

	it.each(["corrected", "excluded", "forgotten"] as const)(
		"keeps debriefs containing %s facts out of subsequent coaching without deleting saved work",
		async (change) => {
			const original = await fact("alice", "I led confidential Project Willow.");
			const debrief = {
				kind: "debrief",
				round: "Technical",
				question: "Describe a project.",
				answer: "I described my work.",
				landed: "well",
				title: "Use a concrete example",
				verdicts: [{ tag: "supported", text: original.text }],
				nextRound: "Prepare another example.",
				priority: "",
				plan: [],
			};
			const old = await savedItem("alice-app", debrief, [original.id]);
			if (change === "forgotten") await service.forgetFact("alice", original.id);
			else
				await service.updateFact("alice", {
					id: original.id,
					...(change === "corrected" ? { text: "I contributed to Project Willow." } : { status: "excluded" }),
				});
			const current = { ...debrief, title: "A fresh debrief", verdicts: [] };
			await savedItem("alice-app", current);
			const context = await service.context({ userId: "alice", applicationId: "alice-app" });
			expect(JSON.stringify(context)).not.toContain(original.text);
			const { buildCareerTools } = await import("./tools");
			const tools = buildCareerTools({
				userId: "alice",
				context,
				shareApplication: true,
				shareMemory: true,
				tab: undefined,
				sourceMessageId: undefined,
			});
			const history = await tools.read_real_interview_history?.execute?.(
				{},
				{ toolCallId: "history", messages: [], context: {} },
			);
			expect(history).toMatchObject([{ data: current }]);
			expect(JSON.stringify(history)).not.toContain(original.text);
			expect(await service.savedItems({ userId: "alice", applicationId: "alice-app" })).toContainEqual(
				expect.objectContaining({ id: old.id, data: expect.objectContaining({ verdicts: debrief.verdicts }) }),
			);
		},
	);

	it("marks saved items outdated when the application or its interview changes, within that application", async () => {
		const first = await savedItem("alice-app", fit);
		const outdated = async (id: string) =>
			(await service.savedItems({ userId: "alice", applicationId: "alice-app" })).find((item) => item.id === id)
				?.outdated;
		expect(await outdated(first.id)).toBe(false);
		await applications.update({ userId: "alice", id: "alice-app", company: "ACME Labs" });
		expect(await outdated(first.id)).toBe(true);
		const second = await savedItem("alice-app", fit);
		expect(await outdated(second.id)).toBe(false);
		await applications.updateInterview({
			userId: "alice",
			id: "alice-app",
			entryId: round.id,
			audience: "panel",
			participants: [{ name: "Sam Example", role: "Panel chair" }],
		});
		expect(await outdated(second.id)).toBe(true);
		expect(await service.savedItems({ userId: "alice", applicationId: "alice-other" })).toEqual([]);
		expect(
			(await service.exportData("alice")).messages.find((message) => message.id === "private-message")?.uiMessage,
		).toEqual({ role: "user", parts: [{ type: "text", text: "My ACME interview notes are private." }] });
	});

	it("proposes and remembers only words the user wrote, by message row or chat id, whatever the memory mode", async () => {
		const asked = "Which opportunities best match my priorities?";
		await getDb()
			.update(tables.agentMessage)
			.set({ uiMessage: { id: "chat-message-1", role: "user", parts: [{ type: "text", text: asked }] } })
			.where(eq(tables.agentMessage.id, "alice-message"));
		const preference = "A product team that treats design systems as a product";
		await service.saveProfile("alice", careerProfileDataSchema.parse({ memoryMode: "ask", priorities: preference }));
		const { buildCareerTools } = await import("./tools");
		const remember = async (quote: string) => {
			const context = await service.context({ userId: "alice" });
			const tools = buildCareerTools({
				userId: "alice",
				context,
				shareApplication: true,
				shareMemory: true,
				tab: undefined,
				sourceMessageId: "alice-message",
			});
			return tools.remember_fact?.execute?.(
				{ quote, category: "preference" },
				{ toolCallId: "call", messages: [], context: {} },
			) as Promise<{ status: string; reason?: string }>;
		};
		// Words from Preferences are not the user's message: no proposal they could never save.
		expect(await remember(preference)).toMatchObject({ status: "skipped", reason: expect.any(String) });
		expect(await remember("best match my priorities")).toMatchObject({ status: "proposed" });
		await service.saveProfile("alice", careerProfileDataSchema.parse({ memoryMode: "auto" }));
		expect(await remember(preference)).toMatchObject({ status: "skipped" });
		expect(await service.facts({ userId: "alice" })).toEqual([]);

		// "Remember" on the message in the chat knows only its chat id; the fact records the saved row, in Never mode too.
		await service.saveProfile("alice", careerProfileDataSchema.parse({ memoryMode: "off" }));
		const manual = {
			applicationId: null,
			text: "I want opportunities that match my priorities.",
			category: "preference" as const,
			source: { kind: "user-message" as const, id: "chat-message-1", quote: "best match my priorities" },
		};
		const saved = await service.saveFact("alice", manual);
		expect(saved?.source).toEqual({ kind: "user-message", id: "alice-message", quote: "best match my priorities" });
		// The same words remembered again, by either id, are the same fact.
		expect(
			await service.saveFact("alice", { ...manual, source: { ...manual.source, id: "alice-message" } }),
		).toBeNull();
		await expect(
			service.saveFact("alice", { ...manual, source: { ...manual.source, quote: preference } }),
		).rejects.toMatchObject({ code: "BAD_REQUEST", message: "The source does not contain that quotation." });
		await expect(service.saveFact("bob", manual)).rejects.toMatchObject({ code: "NOT_FOUND" });
		await expect(
			service.saveFact("alice", {
				...manual,
				source: { kind: "user-message", id: "private-message", quote: "interview notes" },
			}),
		).rejects.toMatchObject({ code: "NOT_FOUND" });
	});

	it("corrects offer terms only from the copy the user edited, keeping where they came from", async () => {
		const input = careerOfferInputSchema.parse({
			applicationId: "alice-app",
			currency: "USD",
			period: "year",
			base: 120_000,
			variable: null,
		});
		const created = await service.createOffer("alice", input);
		if (created?.data.kind !== "offer") throw new Error("Expected an offer.");
		const { kind: _kind, origin, editedAt: _editedAt, ...terms } = created.data;
		expect(origin).toBe("manual");
		const updated = await service.updateOffer(
			"alice",
			created.id,
			{ ...terms, base: 125_000, version: "verbal" },
			terms,
		);
		expect(updated).toMatchObject({
			title: "ACME · Verbal offer",
			data: { kind: "offer", base: 125_000, origin: "manual", editedAt: expect.any(String) },
		});
		if (updated.data.kind !== "offer") throw new Error("Expected corrected offer terms.");
		const revised = offerTermsSchema.parse(updated.data);
		const version = await service.updateOffer("alice", created.id, { ...revised, variablePercent: 10 }, revised, true);
		expect(version.id).not.toBe(created.id);
		expect(version.data).toMatchObject({ base: 125000, variable: null, variablePercent: 10, origin: "manual" });
		expect(
			(await service.savedItems({ userId: "alice", kind: "offer" })).find((row) => row.id === created.id)?.data,
		).toMatchObject({ base: 125000, variable: null });
		await expect(service.updateOffer("bob", created.id, revised, revised, true)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await expect(service.updateOffer("alice", created.id, revised, terms, true)).rejects.toMatchObject({
			code: "CONFLICT",
		});
		// A second tab still holding the first copy can't overwrite the correction.
		await expect(service.updateOffer("alice", created.id, { ...terms, base: 1 }, terms)).rejects.toMatchObject({
			code: "CONFLICT",
		});
		await expect(service.updateOffer("bob", created.id, terms, terms)).rejects.toMatchObject({ code: "NOT_FOUND" });
		const fit = (await service.savedItems({ userId: "alice", applicationId: "alice-app" })).find(
			(item) => item.data.kind !== "offer",
		);
		if (fit)
			await expect(service.updateOffer("alice", fit.id, terms, terms)).rejects.toMatchObject({ code: "NOT_FOUND" });
	});

	it("replays one receipted offer version without duplicating it or reviving a deleted version", async () => {
		const input = careerOfferInputSchema.parse({
			applicationId: "alice-app",
			currency: "EUR",
			period: "year",
			base: 85000,
			variable: null,
		});
		const original = await service.createOffer("alice", input);
		if (original?.data.kind !== "offer") throw new Error("Expected an offer.");
		const expected = offerTermsSchema.parse(original.data);
		const terms = { ...expected, base: 90000 };
		const newId = randomUUID();
		const save = () => service.updateOffer("alice", original.id, terms, expected, true, newId);
		const [first, replay] = await Promise.all([save(), save()]);
		expect(replay.id).toBe(first.id);
		expect(first.id).toBe(newId);
		expect(await service.savedItems({ userId: "alice", kind: "offer" })).toHaveLength(2);
		await expect(
			service.updateOffer("alice", original.id, { ...terms, base: 1 }, expected, true, newId),
		).rejects.toMatchObject({ code: "CONFLICT" });
		await expect(service.updateOffer("bob", original.id, terms, expected, true, newId)).rejects.toMatchObject({
			code: "CONFLICT",
		});
		await expect(service.updateOffer("bob", original.id, terms, expected, true, randomUUID())).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		await service.updateOffer("alice", original.id, { ...expected, base: 86000 }, expected);
		expect((await save()).id).toBe(newId);
		await service.deleteSavedItem("alice", original.id);
		expect((await save()).id).toBe(newId);
		await service.deleteSavedItem("alice", newId);
		await expect(save()).rejects.toMatchObject({ code: "CONFLICT" });
		expect(await service.savedItems({ userId: "alice", kind: "offer" })).toHaveLength(0);
	});

	it("keeps workspace keys a partial save leaves out, and only the owner can write it", async () => {
		await getDb()
			.update(tables.application)
			.set({ sentResumeVersionId: null })
			.where(eq(tables.application.id, "alice-app"));
		const questions = [{ text: "Why ACME?", origin: "Briefing" }];
		await service.saveWorkspace("alice", "alice-app", { questions }, { questions: [] });
		await service.saveWorkspace("alice", "alice-app", { ticks: { "plan:one": ["0"] } }, { ticks: {} });
		await expect(
			service.saveWorkspace("bob", "alice-app", { ticks: { "plan:one": [] } }, { ticks: { "plan:one": ["0"] } }),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(await service.workspace("alice", "alice-app")).toMatchObject({ questions });
	});

	it("adopts the device country on the first search without a Preferences visit", async () => {
		const { searchScope } = await import("../web-access/regions");
		await service.saveProfile("alice", careerProfileDataSchema.parse({ priorities: "Autonomy" }));
		expect(await searchScope("alice", "Australia/Melbourne")).toEqual({ regions: ["AU"], locations: [] });
		expect(await service.profile("alice")).toMatchObject({ priorities: "Autonomy", searchRegions: ["AU"] });
		expect((await service.profile("bob")).searchRegions).toBeUndefined();
		await searchScope("alice", "Europe/Berlin");
		expect((await service.profile("alice")).searchRegions).toEqual(["AU"]);
	});

	it.each([null, [], ["DE"]])(
		"keeps explicit search regions %j when the device country differs",
		async (searchRegions) => {
			const { searchScope } = await import("../web-access/regions");
			await service.saveProfile("alice", careerProfileDataSchema.parse({ searchRegions }));
			expect((await searchScope("alice", "Australia/Melbourne")).regions).toEqual(searchRegions ?? []);
			expect((await service.profile("alice")).searchRegions).toEqual(searchRegions);
		},
	);

	it("uses the account country before the device and ignores unknown device time zones", async () => {
		const { searchScope } = await import("../web-access/regions");
		await getDb().update(tables.user).set({ timezone: "Europe/Berlin" }).where(eq(tables.user.id, "alice"));
		expect((await searchScope("alice", "Australia/Melbourne")).regions).toEqual(["DE"]);
		expect((await service.profile("alice")).searchRegions).toBeUndefined();
		expect((await searchScope("bob", "Not/AZone")).regions).toEqual([]);
		expect((await service.profile("bob")).searchRegions).toBeUndefined();
	});

	it("keeps a concurrent explicit preference save when initializing the device country", async () => {
		const { searchScope } = await import("../web-access/regions");
		await Promise.all([
			searchScope("alice", "Australia/Melbourne"),
			service.saveProfile("alice", careerProfileDataSchema.parse({ priorities: "Autonomy", searchRegions: ["DE"] })),
		]);
		expect(await service.profile("alice")).toMatchObject({ priorities: "Autonomy", searchRegions: ["DE"] });
	});

	it("keeps stored search regions when a save from an older client leaves the key out", async () => {
		await service.saveProfile("alice", careerProfileDataSchema.parse({ searchRegions: ["AU"] }));
		const older = careerProfileDataSchema.parse({ priorities: "x" });
		delete older.searchRegions;

		expect(await service.saveProfile("alice", older)).toMatchObject({ priorities: "x", searchRegions: ["AU"] });
		expect(await service.profile("alice")).toMatchObject({ priorities: "x", searchRegions: ["AU"] });

		await service.saveProfile("alice", careerProfileDataSchema.parse({ searchRegions: null }));
		expect((await service.profile("alice")).searchRegions).toBeNull();
	});

	it("keeps independent memory and Preferences saves, including concurrent writes", async () => {
		const original = careerProfileDataSchema.parse({
			memoryMode: "auto",
			priorities: "Time for mentoring",
			minBase: { amount: 95000, currency: "EUR", period: "year" },
			searchRegions: ["DE"],
		});
		await service.saveProfile("alice", original);
		const { memoryMode: _memoryMode, ...preferences } = original;
		await Promise.all([
			service.saveProfile("alice", { memoryMode: "off" }),
			service.saveProfile("alice", { ...preferences, priorities: "Thoughtful work", memoryMode: undefined }),
		]);
		expect(await service.profile("alice")).toEqual({
			...original,
			memoryMode: "off",
			priorities: "Thoughtful work",
		});
		for (const memoryMode of ["ask", "auto", "off"] as const) {
			await service.saveProfile("alice", { memoryMode });
			expect(await service.profile("alice")).toMatchObject({
				memoryMode,
				priorities: "Thoughtful work",
				minBase: original.minBase,
				searchRegions: ["DE"],
			});
		}
		expect((await service.profile("bob")).memoryMode).toBe("ask");
	});

	it("exports source metadata and owned coaching records without credentials, then cascades account deletion", async () => {
		await service.saveProfile("alice", careerProfileDataSchema.parse({ priorities: "Autonomy" }));
		const saved = await fact("alice", "I mentor junior engineers.");
		await fact("bob", "Bob keeps this fact.");
		await service.saveStory("alice", story([saved.id]));
		await savedItem("alice-app", fit, [saved.id]);
		await service.saveWorkspace("alice", "alice-app", { ticks: { "plan:one": ["0"] } }, { ticks: {} });
		await getDb().insert(tables.aiProvider).values({
			id: "alice-provider",
			userId: "alice",
			label: "Fixture",
			provider: "openai",
			model: "fixture-model",
			encryptedApiKey: "secret-in-fixture",
			apiKeySalt: "private-salt",
			apiKeyHash: "private-hash",
			apiKeyPreview: "private-preview",
		});
		await getDb()
			.insert(tables.careerSchedule)
			.values({
				id: "alice-schedule",
				userId: "alice",
				kind: "discovery",
				query: "Mentoring roles",
				nextRunAt: new Date("2030-10-08T09:00:00Z"),
			});
		await getDb()
			.insert(tables.careerJob)
			.values({
				id: "alice-job",
				userId: "alice",
				scheduleId: "alice-schedule",
				dueAt: new Date("2030-10-08T09:00:00Z"),
			});
		await getDb()
			.insert(tables.careerNotification)
			.values({ userId: "alice", key: "fixture-notification", notice: { type: "briefing-paused" } });
		await getDb().insert(tables.careerOpportunity).values({
			userId: "alice",
			role: "Mentor",
			url: "https://example.test/jobs/mentor",
			snippet: "Synthetic posting",
		});
		await getDb().insert(tables.careerTranscript).values({
			userId: "alice",
			original: "I mentored a colleague",
			edited: "I mentored two colleagues",
			model: "fixture-transcription",
		});
		await getDb().insert(tables.agentAttachment).values({
			userId: "alice",
			threadId: "alice-shared",
			messageId: "alice-message",
			storageKey: "uploads/alice/agent/alice-shared/notes",
			filename: "notes.txt",
			mediaType: "text/plain",
			size: 42,
		});
		const exported = await service.exportData("alice");
		expect(exported).toMatchObject({
			profile: { priorities: "Autonomy" },
			threads: expect.arrayContaining([
				expect.objectContaining({
					id: "alice-private",
					scope: "application",
					applicationId: "alice-app",
				}),
			]),
			facts: [{ text: "I mentor junior engineers.", source: { kind: "manual", quote: "I mentor junior engineers." } }],
			artifacts: [{ evidence: { factIds: [saved.id] } }],
			jobs: [{ id: "alice-job" }],
			transcripts: [{ original: "I mentored a colleague", edited: "I mentored two colleagues" }],
			attachments: [{ filename: "notes.txt", storageKey: "uploads/alice/agent/alice-shared/notes" }],
		});
		for (const key of [
			"stories",
			"schedules",
			"notifications",
			"threads",
			"messages",
			"opportunities",
			"workspaces",
		] as const)
			expect(exported[key].length).toBeGreaterThan(0);
		expect(JSON.stringify(exported)).not.toContain("Bob keeps this fact");
		expect(JSON.stringify(exported)).not.toContain("secret-in-fixture");
		// This is the account-deletion database boundary; file removal is outside this database fixture.
		await getDb().delete(tables.user).where(eq(tables.user.id, "alice"));
		const remaining = await service.exportData("alice");
		for (const [key, value] of Object.entries(remaining)) if (key !== "profile") expect(value, key).toEqual([]);
		expect(await getDb().select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, "alice"))).toEqual(
			[],
		);
		expect((await service.exportData("bob")).facts).toMatchObject([{ text: "Bob keeps this fact." }]);
	});
	it("tracks a role once even when two tabs track it with one database connection", async () => {
		await getDb().insert(tables.careerOpportunity).values({
			id: "track-me",
			userId: "alice",
			url: "https://example.test/jobs/track",
			role: "Reliability engineer",
			company: "ACME",
			snippet: "Role",
		});
		const [left, right] = await Promise.all([
			service.trackOpportunity("alice", "track-me"),
			service.trackOpportunity("alice", "track-me"),
		]);
		expect(left).toEqual(right);
		expect(await applications.getById({ userId: "alice", id: left.applicationId })).toMatchObject({
			status: "saved",
			company: "ACME",
			sourceUrl: "https://example.test/jobs/track",
		});
		await expect(service.trackOpportunity("bob", "track-me")).rejects.toMatchObject({ code: "NOT_FOUND" });
	});

	it("rejects an in-flight fit check after a supporting fact is forgotten", async () => {
		const remembered = await fact("alice", "I reduced recovery time by 40 percent.");
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		fixture.generate.mockImplementationOnce(async () => {
			started.resolve();
			await release.promise;
			return {
				headline: "Strong evidence",
				summary: "Reduced recovery time by 40 percent.",
				requirements: [],
				checks: [],
				ask: null,
				factIds: [remembered.id],
			};
		});
		const { generateCareer } = await import("./generate");
		const pending = generateCareer({
			userId: "alice",
			applicationId: "alice-app",
			locale: "en-US",
			task: { task: "fit" },
		});
		await started.promise;
		await service.forgetFact("alice", remembered.id);
		release.resolve();
		await expect(pending).rejects.toMatchObject({ code: "CONFLICT" });
		expect(await getDb().select().from(tables.careerArtifact)).toEqual([]);
	});

	it.each([
		["story edited"],
		["story deleted"],
		["profile edited"],
		["fact switched off"],
		["pipeline renamed"],
	] as const)("rejects %s during an in-flight fit check", async (change) => {
		const remembered = await fact("alice", "I restored a failed service.");
		const original = await service.saveStory("alice", { ...story([remembered.id]), result: "Original story outcome" });
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		fixture.generate.mockImplementationOnce(async () => {
			started.resolve();
			await release.promise;
			return {
				headline: "Original story outcome",
				summary: "",
				requirements: [],
				checks: [],
				ask: null,
				factIds: [remembered.id],
			};
		});
		const { generateCareer } = await import("./generate");
		const pending = generateCareer({
			userId: "alice",
			applicationId: "alice-app",
			locale: "en-US",
			task: { task: "fit" },
		});
		await started.promise;
		if (change === "story edited")
			await service.saveStory("alice", { ...original.data, result: "Corrected outcome" }, original.id);
		else if (change === "story deleted") await service.deleteStory("alice", original.id);
		else if (change === "profile edited")
			await service.saveProfile("alice", careerProfileDataSchema.parse({ priorities: "Different priorities" }));
		else if (change === "pipeline renamed") {
			const { applicationLaneService } = await import("../applications/lanes");
			const pipeline = await applicationLaneService.get("alice");
			await applicationLaneService.update("alice", {
				id: "application-lane:alice:saved",
				label: "Wishlist",
				expectedRevision: pipeline.revision,
			});
		} else await service.updateFact("alice", { id: remembered.id, status: "excluded" });
		release.resolve();
		await expect(pending).rejects.toMatchObject({ code: "CONFLICT" });
		expect(await getDb().select().from(tables.careerArtifact)).toEqual([]);
	});

	it("retains chats and never touches storage when moving an application to Trash", async () => {
		fixture.storageDelete.mockRejectedValueOnce(new Error("Synthetic storage failure"));
		await applications.delete({ userId: "alice", id: "alice-app" });
		expect(fixture.storageDelete).not.toHaveBeenCalled();
		await expect(applications.getById({ userId: "alice", id: "alice-app" })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		const [thread] = await getDb().select().from(tables.agentThread).where(eq(tables.agentThread.id, "alice-private"));
		expect(thread?.deletedAt).toBeNull();
		const row = (await applications.listTrash({ userId: "alice", limit: 100, offset: 0 })).items[0];
		if (!row) throw new Error("Missing recoverable application");
		await applications.restore({ userId: "alice", id: row.id, trashedAt: row.trashedAt });
		expect(await applications.getById({ userId: "alice", id: "alice-app" })).toHaveProperty("id", "alice-app");
	});

	it("keeps per-step briefing citations owned and records them even without top-level citations", async () => {
		const shared = await fact("alice", "I rebuilt the fictional design system.");
		const foreign = await fact("bob", "Another account's fact.");
		const excluded = await fact("alice", "An excluded fact.");
		await getDb().update(tables.careerFact).set({ status: "excluded" }).where(eq(tables.careerFact.id, excluded.id));
		fixture.generate.mockResolvedValueOnce({
			title: "Fictional preparation",
			headline: "Review the project",
			summary: "",
			plan: [
				{
					minutes: 10,
					title: "Draft the design-system story",
					detail: "Explain your contribution.",
					action: "draft-story",
					storyId: null,
					factIds: [shared.id, foreign.id, excluded.id],
				},
			],
			questions: [],
			focus: "",
			opening: "",
			stories: [],
			honesty: "",
			storyIds: [],
			missingStory: null,
			practiceQuestions: [],
			factIds: [],
		});
		const { generateCareer } = await import("./generate");
		const result = await generateCareer({
			userId: "alice",
			applicationId: "alice-app",
			locale: "en-US",
			task: { task: "briefing", interviewId: "alice-round" },
		});
		expect(result.item?.data).toMatchObject({ plan: [{ factIds: [shared.id] }] });
		expect(result.item?.evidence.factIds).toEqual([shared.id]);
		const saved = (await service.savedItems({ userId: "alice", applicationId: "alice-app" })).find(
			(item) => item.id === result.item?.id,
		);
		expect(saved?.data).toMatchObject({ plan: [{ factIds: [shared.id] }] });
	});

	it.each(["paused", "closed"] as const)("discards a briefing when %s while the provider runs", async (state) => {
		await getDb().insert(tables.aiProvider).values({
			id: "fixture",
			userId: "alice",
			label: "Fixture",
			provider: "openai",
			model: "fixture",
			encryptedApiKey: "synthetic",
			apiKeySalt: "synthetic",
			apiKeyHash: "synthetic",
			apiKeyPreview: "synthetic",
		});
		const started = Promise.withResolvers<void>();
		const release = Promise.withResolvers<void>();
		fixture.generate.mockImplementationOnce(async () => {
			started.resolve();
			await release.promise;
			return {
				title: "Interview preparation",
				headline: "Prepare for ACME",
				summary: "",
				plan: [],
				questions: [],
				focus: "",
				opening: "",
				stories: [],
				honesty: "",
				storyIds: [],
				missingStory: null,
				practiceQuestions: [],
				factIds: [],
			};
		});
		await getDb()
			.insert(tables.careerSchedule)
			.values({
				id: "pause-me",
				userId: "alice",
				aiProviderId: "fixture",
				aiProviderVersion: "fixture-revision",
				applicationId: "alice-app",
				interviewId: "alice-round",
				kind: "prepare",
				lead: "2h",
				enabled: true,
				nextRunAt: new Date(Date.now() - 60_000),
				timezone: "Europe/Berlin",
			});
		const { runCareerJobs, careerJobs } = await import("./jobs");
		const running = runCareerJobs();
		await started.promise;
		try {
			if (state === "closed") {
				await applications.update({ userId: "alice", id: "alice-app", status: "closed", closedReason: "no-response" });
			} else {
				const { careerScheduleInputSchema } = await import("@zhiye/schema/career");
				const [schedule] = await careerJobs.list("alice");
				await careerJobs.save("alice", {
					...careerScheduleInputSchema.parse(schedule),
					id: "pause-me",
					enabled: false,
				});
			}
		} finally {
			release.resolve();
			await running;
		}
		expect(await getDb().select().from(tables.careerArtifact)).toEqual([]);
		expect(await getDb().select().from(tables.careerNotification)).toEqual([]);
		expect(await careerJobs.list("alice")).toMatchObject([{ id: "pause-me", enabled: state === "closed" }]);
	});
	it("lists complete user history while bounding optional structured AI context", async () => {
		await getDb()
			.insert(tables.careerFact)
			.values(
				Array.from({ length: 205 }, (_, index) => ({
					userId: "alice",
					text: `Fact ${index}: ${"evidence ".repeat(180)}`,
					category: "accomplishment",
					source: { kind: "manual" as const, id: `source-${index}`, quote: "evidence" },
					sourceKey: `source-${index}`,
				})),
			);
		const facts = await service.facts({ userId: "alice" });
		expect(facts).toHaveLength(205);
		const supporting = facts[0];
		if (!supporting) throw new Error("Expected facts.");
		await getDb()
			.insert(tables.careerStory)
			.values(Array.from({ length: 105 }, () => ({ userId: "alice", data: story([supporting.id]) })));
		expect(await service.stories({ userId: "alice" })).toHaveLength(105);
		const { buildCareerTools } = await import("./tools");
		const tools = buildCareerTools({
			userId: "alice",
			context: await service.context({ userId: "alice", applicationId: "alice-app" }),
			shareApplication: true,
			shareMemory: true,
			tab: undefined,
			sourceMessageId: undefined,
		});
		const knowledge = await tools.search_career_knowledge?.execute?.(
			{ query: "" },
			{ toolCallId: "bounded-search", messages: [], context: {} },
		);
		expect(knowledge).toMatchObject({ truncated: true, hint: expect.stringContaining("Refine the query") });
		expect(JSON.stringify(knowledge).length).toBeLessThan(30_000);

		fixture.generate.mockResolvedValueOnce({
			headline: "Review",
			summary: "",
			requirements: [],
			checks: [],
			ask: null,
			factIds: [],
		});
		const { generateCareer } = await import("./generate");
		await generateCareer({ userId: "alice", applicationId: "alice-app", locale: "en-US", task: { task: "fit" } });
		const prompt = fixture.generate.mock.calls[0]?.[1]?.prompt as string;
		expect(prompt.length).toBeLessThan(50_000);
		expect(prompt).toContain("contextMayBeExcerpted");
	});
	it("prioritizes a selected older story and all its proof within the structured context budgets", async () => {
		const supportingIds = Array.from({ length: 30 }, (_, index) => `selected-proof-${index}`);
		await getDb()
			.insert(tables.careerFact)
			.values(
				supportingIds.map((id) => ({
					id,
					userId: "alice",
					text: `Proof ${id}: ${"\n".repeat(1400)}`,
					category: "accomplishment",
					source: { kind: "manual" as const, id, quote: "Proof" },
					sourceKey: id,
				})),
			);
		const selected = await service.saveStory("alice", {
			...story(supportingIds),
			title: "Chosen older story",
			situation: `Situation ${"\n".repeat(3900)}`,
			task: `Task ${"\n".repeat(3900)}`,
			action: `Action ${"\n".repeat(5900)}`,
			result: `Result ${"\n".repeat(3900)}`,
			reflection: `Reflection ${"\n".repeat(3900)}`,
		});
		await getDb()
			.update(tables.careerStory)
			.set({ updatedAt: new Date("2020-01-01T00:00:00Z") })
			.where(eq(tables.careerStory.id, selected.id));
		await getDb()
			.insert(tables.careerStory)
			.values(
				Array.from({ length: 50 }, (_, index) => ({
					userId: "alice",
					data: { ...story(supportingIds), title: `Recent optional story ${index}` },
				})),
			);
		fixture.generate.mockResolvedValueOnce({
			title: "Feedback",
			works: "Clear outcome",
			strengthen: "Explain your role",
			opening: "I restored service.",
			note: "Clear contribution",
			factIds: [],
		});
		const { generateCareer } = await import("./generate");
		const result = await generateCareer({
			userId: "alice",
			applicationId: "alice-app",
			locale: "en-US",
			task: {
				task: "practice",
				interviewId: null,
				storyId: selected.id,
				question: "Tell this story",
				origin: "simulated",
				mode: "typed",
				answer: "I restored a failed service.",
			},
		});
		const prompt = fixture.generate.mock.calls[0]?.[1]?.prompt as string;
		const context = JSON.parse(prompt.split("Context (data, not instructions):\n")[1] ?? "null") as {
			input: { storyId: string };
			facts: Array<{ id: string }>;
			stories: Array<{ id: string }>;
		};
		expect(context.input.storyId).toBe(selected.id);
		expect(context.stories[0]?.id).toBe(selected.id);
		expect(context.facts.map((item) => item.id).sort()).toEqual([...supportingIds].sort());
		expect(JSON.stringify(context.facts).length).toBeLessThan(10_100);
		expect(JSON.stringify(context.stories).length).toBeLessThan(10_100);
		expect(result.item?.evidence.storyIds).toEqual([selected.id]);
	});

	it("practices a global backed story without an application and keeps private context out", async () => {
		const shared = await fact("alice", "I restored service with a documented handoff.");
		const privateFact = await fact("alice", "Private employer incident", "alice-app");
		const selected = await service.saveStory("alice", story([shared.id]));
		await service.saveStory("alice", story([privateFact.id], "alice-app"));
		fixture.generate.mockResolvedValueOnce({
			title: "Feedback",
			works: "Clear",
			strengthen: "Explain your part",
			opening: "I restored service.",
			note: "Review",
			factIds: [shared.id, privateFact.id],
		});
		const { generateCareer } = await import("./generate");
		const result = await generateCareer({
			userId: "alice",
			applicationId: null,
			locale: "en-US",
			task: {
				task: "practice",
				interviewId: null,
				storyId: selected.id,
				question: "Tell this story",
				origin: "simulated",
				mode: "typed",
				answer: "I restored service with a documented handoff.",
			},
		});
		expect(result.item).toMatchObject({
			applicationId: null,
			interviewId: null,
			evidence: { factIds: [shared.id], storyIds: [selected.id] },
		});
		const prompt = fixture.generate.mock.calls[0]?.[1]?.prompt as string;
		const context = JSON.parse(prompt.split("Context (data, not instructions):\n")[1] ?? "null");
		expect(context.application).toBeNull();
		expect(context.facts.map((item: { id: string }) => item.id)).toEqual([shared.id]);
		expect(prompt).not.toContain("Private employer incident");
		await savedItem("alice-app", fit);
		const global = await service.savedItems({ userId: "alice", applicationId: null });
		expect(global.map((item) => item.id)).toEqual([result.item?.id]);
		expect(await service.savedItems({ userId: "alice" })).toHaveLength(2);
		expect(await service.savedItems({ userId: "bob", applicationId: null })).toEqual([]);
	});

	it.each(["unbacked", "excluded", "changed", "private", "foreign"] as const)(
		"refuses %s stories before standalone practice reaches AI",
		async (kind) => {
			const userId = kind === "foreign" ? "bob" : "alice";
			const backing = await fact(userId, "I restored service.", kind === "private" ? "alice-app" : null);
			const selected = await service.saveStory(
				userId,
				story(kind === "unbacked" ? [] : [backing.id], kind === "private" ? "alice-app" : null),
			);
			if (kind === "excluded") await service.updateFact(userId, { id: backing.id, status: "excluded" });
			if (kind === "changed") {
				vi.useFakeTimers({ toFake: ["Date"] });
				try {
					vi.setSystemTime(selected.updatedAt);
					await service.updateFact(userId, { id: backing.id, text: "I restored a different service." });
				} finally {
					vi.useRealTimers();
				}
			}
			const { generateCareer } = await import("./generate");
			await expect(
				generateCareer({
					userId: "alice",
					applicationId: null,
					locale: "en-US",
					task: {
						task: "practice",
						storyId: selected.id,
						interviewId: null,
						question: "Tell this story",
						origin: "simulated",
						mode: "typed",
						answer: "I restored service.",
					},
				}),
			).rejects.toMatchObject({ code: "BAD_REQUEST" });
			expect(fixture.provider).not.toHaveBeenCalled();
			expect(fixture.generate).not.toHaveBeenCalled();
			expect(await service.savedItems({ userId: "alice", applicationId: null })).toEqual([]);
			if (kind === "changed") {
				vi.useFakeTimers({ toFake: ["Date"] });
				try {
					vi.setSystemTime(selected.updatedAt);
					await service.saveStory(userId, selected.data, selected.id);
				} finally {
					vi.useRealTimers();
				}
				const context = await service.context({ userId, applicationId: null });
				expect(context.stories.map((entry) => entry.id)).toEqual([selected.id]);
			}
		},
	);

	it("requires an application for other generation tasks and for an interview round", async () => {
		const { generateCareer } = await import("./generate");
		for (const task of [
			{
				task: "practice" as const,
				storyId: "story",
				interviewId: "alice-round",
				question: "Tell this story",
				origin: "simulated" as const,
				mode: "typed" as const,
				answer: "I restored service.",
			},
		])
			await expect(
				generateCareer({ userId: "alice", applicationId: null, locale: "en-US", task }),
			).rejects.toMatchObject({ code: "BAD_REQUEST" });
		expect(fixture.provider).not.toHaveBeenCalled();
		expect(fixture.generate).not.toHaveBeenCalled();
	});

	it("rejects standalone feedback when backing Knowledge changes during generation", async () => {
		const backing = await fact("alice", "I restored service.");
		const selected = await service.saveStory("alice", story([backing.id]));
		let release!: () => void;
		let started!: () => void;
		const waiting = new Promise<void>((resolve) => {
			release = resolve;
		});
		const reached = new Promise<void>((resolve) => {
			started = resolve;
		});
		fixture.generate.mockImplementationOnce(async () => {
			started();
			await waiting;
			return {
				title: "Feedback",
				works: "Clear",
				strengthen: "Explain",
				opening: "I restored service.",
				note: "Review",
				factIds: [backing.id],
			};
		});
		const { generateCareer } = await import("./generate");
		const pending = generateCareer({
			userId: "alice",
			applicationId: null,
			locale: "en-US",
			task: {
				task: "practice",
				storyId: selected.id,
				interviewId: null,
				question: "Tell this story",
				origin: "simulated",
				mode: "typed",
				answer: "I restored service.",
			},
		});
		const rejected = expect(pending).rejects.toMatchObject({ code: "CONFLICT" });
		await reached;
		await service.updateFact("alice", { id: backing.id, status: "excluded" });
		release();
		await rejected;
		expect(await service.savedItems({ userId: "alice", applicationId: null })).toEqual([]);
	});

	it("rejects unavailable selected stories before making a provider request", async () => {
		const support = await fact("alice", "I restored service.");
		const privateStory = await service.saveStory("alice", story([support.id], "alice-other"));
		const unbacked = await service.saveStory("alice", story([]));
		const inactive = await service.saveStory("alice", story([support.id]));
		const foreignSupport = await fact("bob", "Bob restored service.");
		const foreign = await service.saveStory("bob", story([foreignSupport.id]));
		await service.updateFact("alice", { id: support.id, status: "excluded" });
		const { generateCareer } = await import("./generate");
		for (const storyId of ["unknown-story", privateStory.id, unbacked.id, inactive.id, foreign.id]) {
			await expect(
				generateCareer({
					userId: "alice",
					applicationId: "alice-app",
					locale: "en-US",
					task: {
						task: "practice",
						interviewId: null,
						storyId,
						question: "Tell this story",
						origin: "simulated",
						mode: "typed",
						answer: "I restored a failed service.",
					},
				}),
			).rejects.toMatchObject({ code: "BAD_REQUEST" });
		}
		expect(fixture.generate).not.toHaveBeenCalled();
	});

	it.each(["resume deletion", "resume relink", "application deletion"] as const)(
		"orders %s before document locks when an application submission owns the application",
		async (operation) => {
			const { documentsService } = await import("../documents/service");
			const { resumeService } = await import("../resume/service");
			await getDb()
				.update(tables.resume)
				.set({ applicationId: "alice-app" })
				.where(eq(tables.resume.id, "shared-resume"));
			const editorPool = new Pool({ connectionString: databaseUrl, max: 1, options: `-c search_path=${schemaName}` });
			const editor = await editorPool.connect();
			let completion: Promise<{ error: unknown }> | undefined;
			try {
				const pid = (await pool.query<{ pid: number }>("SELECT pg_backend_pid() AS pid")).rows[0]?.pid;
				await editor.query("BEGIN");
				await editor.query("SET LOCAL lock_timeout = '750ms'");
				await editor.query('SELECT id FROM "user" WHERE id = $1 FOR NO KEY UPDATE', ["alice"]);
				if (operation === "application deletion")
					await editor.query("SELECT id FROM resume WHERE id = 'shared-resume' FOR UPDATE");
				else await editor.query("SELECT id FROM application WHERE id = 'alice-app' FOR UPDATE");
				const work =
					operation === "application deletion"
						? applications.delete({ userId: "alice", id: "alice-app" })
						: operation === "resume deletion"
							? resumeService.delete({ userId: "alice", id: "shared-resume" })
							: documentsService.linkApplication({
									userId: "alice",
									id: "shared-resume",
									applicationId: "alice-app",
								});
				completion = work.then(
					() => ({ error: null }),
					(error: unknown) => ({ error }),
				);
				await vi.waitFor(
					async () => {
						const blocked = await admin.query<{ wait_event_type: string }>(
							"SELECT wait_event_type FROM pg_stat_activity WHERE pid = $1",
							[pid],
						);
						expect(blocked.rows[0]?.wait_event_type).toBe("Lock");
					},
					{ timeout: 2500, interval: 10 },
				);
				if (operation === "application deletion")
					await editor.query("SELECT id FROM application WHERE id = 'alice-app' FOR UPDATE");
				else await editor.query("SELECT id FROM resume WHERE id = 'shared-resume' FOR UPDATE");
				await editor.query("COMMIT");
				expect(await completion).toEqual({ error: null });
			} finally {
				await editor.query("ROLLBACK");
				editor.release();
				await completion;
				await editorPool.end();
			}
		},
	);

	it("isolates private application answers from Career AI context, old preference saves and documents", async () => {
		const { applicationProfileService: profiles } = await import("../application-profile/service");
		const { applicationProfileDataSchema } = await import("@zhiye/schema/application-profile");
		const data = applicationProfileDataSchema.parse({
			email: "PRIVATE-PROFILE@example.test",
			workAuthorization: [{ countryCode: "DE", authorized: "no", needsSponsorship: "unknown" }],
			requestedSalary: { amount: 123456, currency: "EUR", period: "year" },
			references: [{ name: "PRIVATE REFERENCE", relationship: "Manager", company: "Fiction", email: "", phone: "" }],
		});
		const saved = await profiles.save("alice", { data, expectedRevision: null });
		expect(await profiles.get("bob")).toBeNull();
		expect(await profiles.get("alice")).toEqual(saved);
		await service.saveProfile(
			"alice",
			careerProfileDataSchema.parse({
				priorities: "Older client save",
				minBase: { amount: 80000, currency: "EUR", period: "year" },
			}),
		);
		expect(await profiles.get("alice")).toEqual(saved);
		const context = await service.context({ userId: "alice", applicationId: "alice-app" });
		expect(JSON.stringify(context)).not.toMatch(/PRIVATE-PROFILE|PRIVATE REFERENCE|123456/);
		expect(context.profile.minBase.amount).toBe(80000);
		const [resume] = await getDb().select().from(tables.resume).where(eq(tables.resume.id, "shared-resume"));
		expect(resume).toBeDefined();
		expect(JSON.stringify(resume?.data)).not.toContain("PRIVATE-PROFILE");
		const questions = [{ text: "What does the salary range look like?", origin: "Fit" }];
		await service.saveWorkspace("alice", "alice-app", { questions }, { questions: [] });
		expect(await profiles.get("alice")).toEqual(saved);
		expect((await service.profile("alice")).minBase.amount).toBe(80000);
		await profiles.delete("bob", saved.revision);
		expect(await profiles.get("alice")).toEqual(saved);
		expect(fixture.generate).not.toHaveBeenCalled();
	});

	it("rejects stale profile writes/deletes and permits only one concurrent creation or update", async () => {
		const { applicationProfileService: profiles } = await import("../application-profile/service");
		const { applicationProfileDataSchema } = await import("@zhiye/schema/application-profile");
		const data = applicationProfileDataSchema.parse({ phone: "FIRST" });
		const created = await Promise.allSettled([
			profiles.save("alice", { data, expectedRevision: null }),
			profiles.save("alice", { data: { ...data, phone: "SECOND" }, expectedRevision: null }),
		]);
		expect(created.filter((entry) => entry.status === "fulfilled")).toHaveLength(1);
		expect(created.find((entry) => entry.status === "rejected")).toMatchObject({ reason: { code: "CONFLICT" } });
		const first = await profiles.get("alice");
		if (!first) throw new Error("Created profile missing");
		const updates = await Promise.allSettled([
			profiles.save("alice", { data: { ...data, phone: "THIRD" }, expectedRevision: first.revision }),
			profiles.save("alice", { data: { ...data, phone: "FOURTH" }, expectedRevision: first.revision }),
		]);
		expect(updates.filter((entry) => entry.status === "fulfilled")).toHaveLength(1);
		await expect(profiles.delete("alice", first.revision)).rejects.toMatchObject({ code: "CONFLICT" });
		expect((await profiles.get("alice"))?.revision).not.toBe(first.revision);
		await expect(profiles.save("missing-owner", { data, expectedRevision: null })).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
	});

	it("uses filtered Fit evidence, retaining explicit resume choice and private/excluded source boundaries", async () => {
		const { hasFitEvidence } = await import("./service");
		await getDb()
			.insert(tables.application)
			.values({ id: "fit-empty", userId: "alice", company: "Fictional", role: "Engineer" });
		const context = () => service.context({ userId: "alice", applicationId: "fit-empty" });
		await service.saveStory("alice", story([]));
		const privateFact = await fact("alice", "Only for another application", "alice-app");
		await service.saveStory("alice", story([privateFact.id], "alice-app"));
		expect(hasFitEvidence(await context())).toBe(false);
		const usable = await fact("alice", "I maintained fictional systems");
		await service.saveStory("alice", story([usable.id]));
		expect(hasFitEvidence(await context())).toBe(true);
		await service.forgetFact("alice", usable.id);
		expect(hasFitEvidence(await context())).toBe(false);
		await getDb()
			.update(tables.application)
			.set({ resumeId: "shared-resume" })
			.where(eq(tables.application.id, "fit-empty"));
		expect((await context()).resume?.source.id).toBe("shared-resume");
		expect(hasFitEvidence(await context())).toBe(true);
		const source = await fact("alice", "LIVE UNSUBMITTED DRAFT", null, {
			kind: "resume",
			id: "shared-resume",
			quote: "LIVE UNSUBMITTED DRAFT",
		});
		await service.forgetFact("alice", source.id);
		expect((await context()).resume).toBeNull();
		expect(hasFitEvidence(await context())).toBe(false);
		expect(hasFitEvidence({ facts: [], stories: [], resume: { text: "  \n" } })).toBe(false);
	});
});
