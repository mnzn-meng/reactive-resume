import type { DbOrTx } from "@zhiye/db/client";
import type { CareerFactCorrection, CareerSource } from "@zhiye/schema/career";
import type z from "zod";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { ORPCError } from "@orpc/client";
import { and, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@zhiye/db/client";
import * as tables from "@zhiye/db/schema";
import { buildMarkdown, resumeFactProposals } from "@zhiye/resume/markdown";
import {
	careerProfileDataSchema,
	careerWorkspaceSchema,
	EMPTY_WORKSPACE,
	type CareerProfileData,
	type CareerProfileUpdate,
	type CareerWorkspace,
	type careerFactInputSchema,
	type resumeFactsReviewSchema,
	type careerOfferInputSchema,
	type careerStoryInputSchema,
	offerTermsSchema,
	type OfferTerms,
	type SavedItemData,
} from "@zhiye/schema/career";
import { canUseCareerStory } from "@zhiye/schema/career-practice";
import { countryForTimeZone } from "@zhiye/utils/region";
import { generateId } from "@zhiye/utils/string";
import { requestRunCancellation } from "../agent/cancellation";
import { aiProvidersService } from "../ai-providers/service";
import { combineAiUsage, readAiUsages } from "../ai/usage";
import { availableApplicationContext } from "../applications/access";
import { activeApplications } from "../applications/access";
import { findTrackedPosting } from "../applications/duplicates";
import { applicationTransitionValues, ensureApplicationPipeline } from "../applications/lanes";
import { applicationService, assertApplicationVersion } from "../applications/service";
import { assertSharedDocument, idInUse, isRetriedCreate, lockUser, recordCreateRequest } from "../documents/ownership";
import { parseStoredResumeData } from "../resume/resume-data-validation";
import { matchPosting } from "./matching";
import { noticeText } from "./notices";

type Owned = { userId: string; applicationId?: string | null | undefined };
type FactInput = z.infer<typeof careerFactInputSchema>;
type StoryInput = z.infer<typeof careerStoryInputSchema>;
const hash = (text: string) => createHash("sha256").update(text).digest("hex");

const savedItemOperations = (item: { aiOperationId: string | null; data: SavedItemData }) =>
	item.aiOperationId ? [item.aiOperationId] : [];
const visible = (column: typeof tables.careerFact.applicationId, applicationId?: string | null) =>
	applicationId ? or(isNull(column), eq(column, applicationId)) : isNull(column);
const ownedFact = (id: string, userId: string) =>
	and(
		eq(tables.careerFact.id, id),
		and(eq(tables.careerFact.userId, userId), availableApplicationContext(userId, tables.careerFact.applicationId)),
	);

/** Independent Facts and Preferences controls must not overwrite fields they don't own. */
export function mergeCareerProfile(stored: CareerProfileData, input: CareerProfileUpdate): CareerProfileData {
	const supplied = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
	return careerProfileDataSchema.parse({ ...stored, ...supplied });
}

export async function requireCareerApplication(input: Owned & { interviewId?: string | null | undefined }) {
	if (!input.applicationId) {
		if (input.interviewId) throw new ORPCError("BAD_REQUEST", { message: "Choose an application for this interview." });
		return null;
	}
	const application = await applicationService.getById({ id: input.applicationId, userId: input.userId });
	if (
		input.interviewId &&
		!application.activity.some((entry) => entry.type === "interview" && entry.id === input.interviewId)
	)
		throw new ORPCError("NOT_FOUND", {
			message: "This interview is no longer part of this application. Choose another interview.",
		});
	return application;
}

/** The text a source holds, and its stored id (a chat message is found by its row or its message id). */
async function sourceText(
	userId: string,
	source: CareerSource,
	applicationId: string | null,
): Promise<{ text: string; id: string }> {
	// Typed or confirmed by the user in the app.
	if (source.kind === "manual" || source.kind === "debrief") return { text: source.quote, id: source.id };
	if (source.kind === "user-message") {
		// The coach quotes the saved row; "Remember" on a message in the chat knows only the message's own id.
		const rows = await db
			.select({
				id: tables.agentMessage.id,
				message: tables.agentMessage.uiMessage,
				applicationId: tables.agentThread.applicationId,
			})
			.from(tables.agentMessage)
			.innerJoin(tables.agentThread, eq(tables.agentMessage.threadId, tables.agentThread.id))
			.where(
				and(
					or(eq(tables.agentMessage.id, source.id), sql`${tables.agentMessage.uiMessage}->>'id' = ${source.id}`),
					eq(tables.agentMessage.userId, userId),
					eq(tables.agentMessage.role, "user"),
					isNull(tables.agentThread.deletedAt),
				),
			)
			.limit(2);
		const [row] = rows;
		// An application's conversation backs only facts private to that application; an ambiguous id backs nothing.
		if (!row || rows.length > 1 || (row.applicationId && row.applicationId !== applicationId))
			throw new ORPCError("NOT_FOUND");
		const parts = row.message.parts;
		const text = Array.isArray(parts)
			? parts
					.flatMap((part: { type?: string; text?: string }) => (part.type === "text" ? [part.text ?? ""] : []))
					.join("\n")
			: "";
		return { text, id: row.id };
	}
	if (source.kind === "resume-version") {
		const [row] = await db
			.select()
			.from(tables.resumeVersion)
			.where(and(eq(tables.resumeVersion.id, source.id), eq(tables.resumeVersion.userId, userId)));
		if (!row) throw new ORPCError("NOT_FOUND");
		return { text: buildMarkdown(row.data), id: source.id };
	}
	if (source.kind === "resume") {
		const [row] = await db
			.select({ data: tables.resume.data })
			.from(tables.resume)
			.where(and(eq(tables.resume.id, source.id), eq(tables.resume.userId, userId)));
		if (!row) throw new ORPCError("NOT_FOUND");
		return { text: buildMarkdown(row.data), id: source.id };
	}
	throw new ORPCError("BAD_REQUEST", {
		message: "Use a user statement or an owned document as evidence for a career fact.",
	});
}

/** How many stories each fact backs and how many saved items used it. */
const factUsage = {
	stories: sql<number>`(select count(*)::int from ${tables.careerStory} s where s.user_id = ${tables.careerFact.userId} and s.data->'factIds' ? ${tables.careerFact.id})`,
	savedItems: sql<number>`(select count(*)::int from ${tables.careerArtifact} a where a.user_id = ${tables.careerFact.userId} and a.evidence->'factIds' ? ${tables.careerFact.id})`,
};

async function requireFacts(input: Owned, ids: string[], reader: DbOrTx = db) {
	if (!ids.length) return [];
	const rows = await reader
		.select()
		.from(tables.careerFact)
		.where(
			and(
				and(
					eq(tables.careerFact.userId, input.userId),
					availableApplicationContext(input.userId, tables.careerFact.applicationId),
				),
				inArray(tables.careerFact.id, ids),
				eq(tables.careerFact.status, "active"),
				visible(tables.careerFact.applicationId, input.applicationId),
			),
		);
	if (new Set(rows.map((row) => row.id)).size !== new Set(ids).size)
		throw new ORPCError("BAD_REQUEST", {
			message: "Some supporting facts aren't available here. Remove them and try again.",
		});
	return rows;
}

export const modelFact = (fact: typeof tables.careerFact.$inferSelect) => ({
	id: fact.id,
	text: fact.text,
	category: fact.category,
	applicationId: fact.applicationId,
	source: { kind: fact.source.kind, id: fact.source.id },
	updatedAt: fact.updatedAt,
});

async function pipelineRevision(userId: string, reader: DbOrTx) {
	const [pipeline] = await reader
		.select({ revision: tables.applicationPipeline.revision })
		.from(tables.applicationPipeline)
		.where(eq(tables.applicationPipeline.userId, userId));
	return pipeline?.revision ?? 0;
}

async function memoryVersion(userId: string, reader: DbOrTx = db) {
	// New facts can be remembered within a turn; corrections/exclusions invalidate every in-flight draft.
	const revisions = await reader
		.select({
			id: tables.careerFact.id,
			text: tables.careerFact.text,
			status: tables.careerFact.status,
			revisions: tables.careerFact.revisions,
		})
		.from(tables.careerFact)
		.where(
			and(
				and(eq(tables.careerFact.userId, userId), availableApplicationContext(userId, tables.careerFact.applicationId)),
				or(sql`${tables.careerFact.status} <> 'active'`, sql`jsonb_array_length(${tables.careerFact.revisions}) > 0`),
			),
		)
		.orderBy(tables.careerFact.id);
	return hash(JSON.stringify(revisions));
}

/** Structured generation is read-only: any change to its Knowledge/preferences invalidates the result. */
function knowledgeSignature(
	profile: z.infer<typeof careerProfileDataSchema>,
	facts: Array<typeof tables.careerFact.$inferSelect>,
	stories: Array<typeof tables.careerStory.$inferSelect>,
	timezone: string,
) {
	return hash(
		JSON.stringify([
			profile,
			timezone,
			facts
				.map(({ id, applicationId, text, category, status, revisions, source, updatedAt }) => ({
					id,
					applicationId,
					text,
					category,
					status,
					revisions,
					source,
					updatedAt,
				}))
				.sort((a, b) => a.id.localeCompare(b.id)),
			stories
				.map(({ id, applicationId, data, updatedAt }) => ({ id, applicationId, data, updatedAt }))
				.sort((a, b) => a.id.localeCompare(b.id)),
		]),
	);
}

async function knowledgeVersion(input: Owned, reader: DbOrTx = db) {
	const [[profile], facts, stories, [owner]] = await Promise.all([
		reader.select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, input.userId)),
		reader
			.select()
			.from(tables.careerFact)
			.where(
				and(
					and(
						eq(tables.careerFact.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerFact.applicationId),
					),
					visible(tables.careerFact.applicationId, input.applicationId),
					sql`${tables.careerFact.status} <> 'forgotten'`,
				),
			),
		reader
			.select()
			.from(tables.careerStory)
			.where(
				and(
					and(
						eq(tables.careerStory.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerStory.applicationId),
					),
					input.applicationId
						? or(isNull(tables.careerStory.applicationId), eq(tables.careerStory.applicationId, input.applicationId))
						: isNull(tables.careerStory.applicationId),
				),
			),
		reader.select({ timezone: tables.user.timezone }).from(tables.user).where(eq(tables.user.id, input.userId)),
	]);
	return knowledgeSignature(
		careerProfileDataSchema.parse(profile?.data ?? {}),
		facts,
		stories,
		owner?.timezone ?? "UTC",
	);
}

/**
 * A fact changed: stop in-flight coach replies that read the old text. A forgotten fact is also unlinked from
 * stories and saved items, so nothing keeps pointing at it.
 */
async function invalidateMemory(userId: string, id: string, tx: DbOrTx, forgotten = false) {
	if (forgotten) {
		const unlink = (column: typeof tables.careerStory.data | typeof tables.careerArtifact.evidence) =>
			sql`jsonb_set(${column}, '{factIds}', coalesce((select jsonb_agg(f) from jsonb_array_elements(${column}->'factIds') f where f <> to_jsonb(${id}::text)), '[]'::jsonb))`;
		await tx
			.update(tables.careerStory)
			.set({ data: sql`jsonb_set(${tables.careerStory.data}, '{factIds}', '[]'::jsonb)` })
			.where(and(eq(tables.careerStory.userId, userId), sql`${tables.careerStory.data}->'factIds' ? ${id}`));
		await tx
			.update(tables.careerArtifact)
			.set({ evidence: unlink(tables.careerArtifact.evidence) })
			.where(and(eq(tables.careerArtifact.userId, userId), sql`${tables.careerArtifact.evidence}->'factIds' ? ${id}`));
	}
	const threads = await tx
		.select({ runId: tables.agentThread.activeRunId })
		.from(tables.agentThread)
		.where(
			and(
				eq(tables.agentThread.userId, userId),
				// Document conversations too: one may be reading Knowledge right now.
				sql`${tables.agentThread.activeRunId} is not null`,
			),
		);
	await Promise.all(
		threads.flatMap((thread) => (thread.runId ? [requestRunCancellation(thread.runId, "MEMORY_CHANGED")] : [])),
	);
}

export function hasFitEvidence(context: {
	facts: readonly unknown[];
	stories: readonly unknown[];
	resume: { text: string } | null;
}) {
	return context.facts.length > 0 || context.stories.length > 0 || !!context.resume?.text.trim();
}

/**
	userId: string,
	applicationId: string,
	answers: CareerWorkspace["answers"],
	expectedAnswers: CareerWorkspace["answers"],
	expectedDocuments?: { resumeId: string | null },
) {
	let parsed = careerWorkspaceSchema.shape.answers.parse(answers);
	await lockUser(tx, userId);
	const [application] = await tx
		.select()
		.from(tables.application)
		.where(and(eq(tables.application.id, applicationId), activeApplications(userId)))
		.for("update");
	if (!application) throw new ORPCError("NOT_FOUND");
	if (expectedDocuments && expectedDocuments.resumeId !== application.resumeId)
		throw new ORPCError("CONFLICT", {
			message: "Selected documents changed elsewhere. Review them before marking as applied.",
		});
	const [workspace] = await tx
		.select()
		.from(tables.careerWorkspace)
		.where(and(eq(tables.careerWorkspace.applicationId, applicationId), eq(tables.careerWorkspace.userId, userId)));
	const current = careerWorkspaceSchema.parse({ ...EMPTY_WORKSPACE, ...workspace?.data });
	parsed = inheritAnswerUsage(parsed, current.answers);
	const reviewedAnswers = inheritAnswerUsage(expectedAnswers, current.answers);
	await assertAiOperations(userId, answerOperations(parsed), ["answer"], tx);
	// A lost success response may be retried only while the committed submission still matches.
	// Draft equality alone also matches a never-submitted application closed in another tab.
	if (application.status !== "saved") {
		const conflict = () =>
			new ORPCError("CONFLICT", {
				message: "This application has changed since submission. Reload it before continuing.",
			});
		const applied = application.activity.findLast(
			(entry) => entry.type === "stage" && entry.stage === "applied" && entry.canonicalTransition !== false,
		);
		if (application.status !== "applied" || !applied || !isDeepStrictEqual(current.answers, parsed)) throw conflict();
		const sent = parsed.filter((answer) => answer.answer.trim());
		if (sent.length) {
			const [snapshot] = await tx
				.select({ id: tables.careerArtifact.id })
				.from(tables.careerArtifact)
				.where(
					and(
						and(
							eq(tables.careerArtifact.userId, userId),
							availableApplicationContext(userId, tables.careerArtifact.applicationId),
						),
						eq(tables.careerArtifact.applicationId, applicationId),
						eq(tables.careerArtifact.inputVersion, hash(JSON.stringify([applicationId, applied.at, sent]))),
					),
				);
			if (!snapshot) throw conflict();
		}
		if (application.resumeId) {
			if (!application.sentResumeVersionId) throw conflict();
			const [version] = await tx
				.select({ id: tables.resumeVersion.id })
				.from(tables.resumeVersion)
				.where(
					and(
						eq(tables.resumeVersion.id, application.sentResumeVersionId),
						eq(tables.resumeVersion.resumeId, application.resumeId),
						eq(tables.resumeVersion.userId, userId),
					),
				);
			if (!version) throw conflict();
		}
		return { application, stages: [] };
	}
	if (!isDeepStrictEqual(current.answers, reviewedAnswers) && !isDeepStrictEqual(current.answers, parsed))
		throw new ORPCError("CONFLICT", {
			message: "Application answers changed elsewhere. Review them before marking as applied.",
		});
	const at = new Date();
	const { values } = await applicationTransitionValues(tx, userId, { status: "applied" }, application, at);
	const [submitted] = await tx
		.update(tables.application)
		.set({
			...values,
		})
		.where(eq(tables.application.id, applicationId))
		.returning();
	if (!submitted) throw new ORPCError("NOT_FOUND");
	const data = careerWorkspaceSchema.parse({ ...current, answers: parsed });
	await tx
		.insert(tables.careerWorkspace)
		.values({ applicationId, userId, data })
		.onConflictDoUpdate({ target: tables.careerWorkspace.applicationId, set: { data, updatedAt: at } });
	await recordSentResume(submitted, tx, hasSubmitted(application));
	const sent = parsed.filter((answer) => answer.answer.trim());
	if (sent.length) {
		const [snapshot] = await tx
			.insert(tables.careerArtifact)
			.values({
				userId,
				applicationId,
				interviewId: null,
				title: "Application answers",
				data: { kind: "answers", answers: sent },
				evidence: { factIds: await ownedFactIds(tx, userId, sent), storyIds: [] },
				inputVersion: hash(JSON.stringify([applicationId, at, sent])),
			})
			.returning({ id: tables.careerArtifact.id });
		if (snapshot && !hasSubmitted(application))
			await tx
				.update(tables.careerWorkspace)
				.set({
					submissionReview: sql`jsonb_set(${tables.careerWorkspace.submissionReview}, '{answerVersionId}', ${JSON.stringify(snapshot.id)}::jsonb)`,
					updatedAt: sql`${tables.careerWorkspace.updatedAt}`,
				})
				.where(and(eq(tables.careerWorkspace.applicationId, applicationId), eq(tables.careerWorkspace.userId, userId)));
	}

	return { application: submitted, stages: [savedStageOf(submitted)] };
}

/** Called under the account lock; all fact entry points share suppression and deduplication. */
async function storeFact(tx: DbOrTx, userId: string, fact: FactInput) {
	const { source } = fact;
	const sourceKey = hash(`${source.kind}:${source.id}:${source.quote.trim().toLocaleLowerCase()}`);
	const [suppressed] = await tx
		.select({ id: tables.careerFact.id })
		.from(tables.careerFact)
		.where(
			and(
				eq(tables.careerFact.userId, userId),
				sql`${tables.careerFact.source}->>'kind' = ${source.kind}`,
				sql`${tables.careerFact.source}->>'id' = ${source.id}`,
				source.kind === "resume" ? eq(tables.careerFact.sourceKey, sourceKey) : undefined,
				or(
					eq(tables.careerFact.status, "forgotten"),
					eq(tables.careerFact.status, "excluded"),
					sql`jsonb_array_length(${tables.careerFact.revisions}) > 0`,
				),
			),
		)
		.limit(1);
	if (suppressed) return null;
	// A forgotten source key remains a content-free tombstone; retries cannot recreate the fact.
	const [row] = await tx
		.insert(tables.careerFact)
		.values({ userId, ...fact, sourceKey })
		.onConflictDoNothing()
		.returning();
	return row ?? null;
}

async function resumeForFacts(userId: string, resumeId: string, reader: DbOrTx = db) {
	const [row] = await reader
		.select({
			id: tables.resume.id,
			name: tables.resume.name,
			data: tables.resume.data,
			updatedAt: tables.resume.updatedAt,
		})
		.from(tables.resume)
		.where(and(eq(tables.resume.id, resumeId), eq(tables.resume.userId, userId), isNull(tables.resume.trashedAt)));
	if (!row) throw new ORPCError("NOT_FOUND");
	return { ...row, ...resumeFactProposals(parseStoredResumeData(row.data)) };
}

const QUOTE_NOT_IN_SOURCE = "The source does not contain that quotation.";

export const careerService = {
	memoryVersion,
	/**
	 * The source as it is stored when its text contains the quotation, else null. Ask-first proposals and saves check
	 * the same text, so a proposal never quotes words its source doesn't hold.
	 */
	quotedSource: async (userId: string, source: CareerSource, applicationId: string | null) => {
		const { text, id } = await sourceText(userId, source, applicationId);
		return source.quote.trim() && text.includes(source.quote) ? { ...source, id } : null;
	},
	memoryCutoff: async (userId: string) => {
		const [row] = await db
			.select({ at: tables.careerFact.updatedAt })
			.from(tables.careerFact)
			.where(
				and(
					and(
						eq(tables.careerFact.userId, userId),
						availableApplicationContext(userId, tables.careerFact.applicationId),
					),
					or(sql`${tables.careerFact.status} <> 'active'`, sql`jsonb_array_length(${tables.careerFact.revisions}) > 0`),
				),
			)
			.orderBy(desc(tables.careerFact.updatedAt))
			.limit(1);
		return row?.at ?? null;
	},
	profile: async (userId: string) => {
		const [row] = await db.select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, userId));
		return careerProfileDataSchema.parse(row?.data ?? {});
	},
	/** Only untouched UTC accounts adopt a device country. Share the save lock so explicit choices always win. */
	initializeSearchRegions: (userId: string, deviceTimeZone: string) =>
		db.transaction(async (tx) => {
			await lockUser(tx, userId);
			const [row] = await tx
				.select({ data: tables.careerProfile.data, timezone: tables.user.timezone })
				.from(tables.user)
				.leftJoin(tables.careerProfile, eq(tables.careerProfile.userId, tables.user.id))
				.where(eq(tables.user.id, userId));
			const data = careerProfileDataSchema.parse(row?.data ?? {});
			const country = countryForTimeZone(deviceTimeZone);
			if (row?.timezone !== "UTC" || data.searchRegions !== undefined || !country) return data;
			data.searchRegions = [country];
			await tx
				.insert(tables.careerProfile)
				.values({ userId, data })
				.onConflictDoUpdate({ target: tables.careerProfile.userId, set: { data, updatedAt: new Date() } });
			return data;
		}),
	saveProfile: (userId: string, input: CareerProfileUpdate) =>
		db.transaction(async (tx) => {
			await lockUser(tx, userId);
			const [row] = await tx
				.select({ data: tables.careerProfile.data })
				.from(tables.careerProfile)
				.where(eq(tables.careerProfile.userId, userId));
			const data = mergeCareerProfile(careerProfileDataSchema.parse(row?.data ?? {}), input);
			await tx
				.insert(tables.careerProfile)
				.values({ userId, data })
				.onConflictDoUpdate({ target: tables.careerProfile.userId, set: { data, updatedAt: new Date() } });
			return data;
		}),
	/** Facts the coach can use for an application (or shared ones). `all` lists every scope, for Knowledge. */
	facts: async (input: Owned & { query?: string | undefined; all?: boolean | undefined }) => {
		await requireCareerApplication(input);
		const rows = await db
			.select({ fact: tables.careerFact, company: tables.application.company, ...factUsage })
			.from(tables.careerFact)
			.leftJoin(tables.application, eq(tables.application.id, tables.careerFact.applicationId))
			.where(
				and(
					and(
						eq(tables.careerFact.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerFact.applicationId),
					),
					input.all ? undefined : visible(tables.careerFact.applicationId, input.applicationId),
					sql`${tables.careerFact.status} <> 'forgotten'`,
					input.query?.trim()
						? sql`to_tsvector('simple', ${tables.careerFact.text}) @@ plainto_tsquery('simple', ${input.query.trim()})`
						: undefined,
				),
			)
			.orderBy(desc(tables.careerFact.createdAt), desc(tables.careerFact.id));
		return rows.map(({ fact, company, stories, savedItems }) => ({
			...fact,
			company,
			usedBy: { stories, savedItems },
		}));
	},
	/** Project metadata in SQL: even legacy forgotten rows must never leave this boundary with private text. */
	forgottenFacts: (userId: string) =>
		db
			.select({ count: sql<number>`count(*)::integer`, at: tables.careerFact.updatedAt })
			.from(tables.careerFact)
			.where(
				and(
					eq(tables.careerFact.userId, userId),
					availableApplicationContext(userId, tables.careerFact.applicationId),
					eq(tables.careerFact.status, "forgotten"),
				),
			)
			.groupBy(tables.careerFact.updatedAt)
			.orderBy(desc(tables.careerFact.updatedAt)),
	proposeResumeFacts: async (userId: string, resumeId: string) => {
		const { data: _data, ...review } = await resumeForFacts(userId, resumeId);
		return review;
	},
	saveResumeFacts: (userId: string, input: z.infer<typeof resumeFactsReviewSchema>) =>
		db.transaction(async (tx) => {
			await lockUser(tx, userId);
			await assertSharedDocument(tx, userId, {
				source: { kind: "resume", id: input.resumeId },
				version: input.updatedAt.toISOString(),
			});
			const resume = await resumeForFacts(userId, input.resumeId, tx);
			const quotes = new Set(resume.proposals.map((proposal) => proposal.quote));
			if (input.proposals.some((proposal) => !quotes.has(proposal.quote)))
				throw new ORPCError("BAD_REQUEST", { message: QUOTE_NOT_IN_SOURCE });
			let saved = 0;
			for (const { quote, ...fact } of input.proposals) {
				const row = await storeFact(tx, userId, {
					...fact,
					applicationId: null,
					source: { kind: "resume", id: resume.id, quote },
				});
				if (row) saved++;
			}
			return { saved, skipped: input.proposals.length - saved };
		}),
	saveFact: async (userId: string, input: FactInput, automatic = false) => {
		const application = await requireCareerApplication({ userId, applicationId: input.applicationId });
		if (automatic && (input.source.kind !== "user-message" || input.text !== input.source.quote))
			throw new ORPCError("BAD_REQUEST", { message: "Automatic memory must quote the user's own words exactly." });
		if (automatic && (await careerService.profile(userId)).memoryMode !== "auto") return null;
		const source = await careerService.quotedSource(userId, input.source, input.applicationId);
		if (!source) throw new ORPCError("BAD_REQUEST", { message: QUOTE_NOT_IN_SOURCE });
		return db.transaction(async (tx) => {
			await lockUser(tx, userId);
			if (application) await assertApplicationVersion(tx, userId, application);
			if (automatic) {
				const [profile] = await tx.select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, userId));
				if (careerProfileDataSchema.parse(profile?.data ?? {}).memoryMode !== "auto") return null;
			}
			return storeFact(tx, userId, { ...input, source });
		});
	},
	updateFact: async (
		userId: string,
		input: {
			id: string;
			text?: string | undefined;
			category?: CareerFactCorrection["category"];
			applicationId?: string | null | undefined;
			before?: CareerFactCorrection["before"] | undefined;
			status?: "active" | "excluded" | undefined;
			share?: boolean | undefined;
		},
	) => {
		const updated = await db.transaction(async (tx) => {
			await lockUser(tx, userId);
			if (input.applicationId) {
				const [application] = await tx
					.select({ id: tables.application.id })
					.from(tables.application)
					.where(and(activeApplications(userId), eq(tables.application.id, input.applicationId)))
					.for("share");
				if (!application) throw new ORPCError("NOT_FOUND");
			}
			const [row] = await tx.select().from(tables.careerFact).where(ownedFact(input.id, userId)).for("update");
			if (!row || row.status === "forgotten") throw new ORPCError("NOT_FOUND");
			if (
				input.before &&
				!isDeepStrictEqual(input.before, {
					text: row.text,
					category: row.category,
					applicationId: row.applicationId,
				})
			)
				throw new ORPCError("CONFLICT", {
					message: "This fact changed. Close the correction and review its current text, type and scope.",
				});
			const text = input.text ?? row.text;
			const category = input.category ?? row.category;
			const applicationId =
				input.applicationId !== undefined ? input.applicationId : input.share ? null : row.applicationId;
			const corrected = text !== row.text || category !== row.category || applicationId !== row.applicationId;
			if (!corrected && (input.status === undefined || input.status === row.status)) return row;
			const [latestStory] = await tx
				.select({ updatedAt: tables.careerStory.updatedAt })
				.from(tables.careerStory)
				.where(and(eq(tables.careerStory.userId, userId), sql`${tables.careerStory.data}->'factIds' ? ${input.id}`))
				.orderBy(desc(tables.careerStory.updatedAt))
				.limit(1);
			// Corrections must sort after the stories they invalidate, even within one clock tick.
			const updatedAt = new Date(
				Math.max(Date.now(), row.updatedAt.getTime() + 1, (latestStory?.updatedAt.getTime() ?? 0) + 1),
			);
			const [updated] = await tx
				.update(tables.careerFact)
				.set({
					text,
					category,
					applicationId,
					updatedAt,
					...(corrected
						? {
								revisions: [
									...row.revisions,
									{
										text: row.text,
										category: row.category,
										applicationId: row.applicationId,
										at: updatedAt.toISOString(),
									},
								].slice(-50),
							}
						: {}),
					...(input.status ? { status: input.status } : {}),
				})
				.where(ownedFact(input.id, userId))
				.returning();
			await invalidateMemory(userId, input.id, tx);
			if (!updated) throw new ORPCError("NOT_FOUND");
			return updated;
		});
		return updated;
	},
	forgetFact: async (userId: string, id: string) => {
		await db.transaction(async (tx) => {
			await lockUser(tx, userId);
			const [row] = await tx
				.update(tables.careerFact)
				.set({
					text: "",
					status: "forgotten",
					source: sql`jsonb_set(${tables.careerFact.source}, '{quote}', '""'::jsonb)`,
					revisions: [],
				})
				.where(ownedFact(id, userId))
				.returning();
			if (!row) throw new ORPCError("NOT_FOUND");
			await invalidateMemory(userId, id, tx, true);
		});
	},
	stories: async (input: Owned) => {
		await requireCareerApplication(input);
		return db
			.select()
			.from(tables.careerStory)
			.where(
				and(
					and(
						eq(tables.careerStory.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerStory.applicationId),
					),
					input.applicationId
						? or(isNull(tables.careerStory.applicationId), eq(tables.careerStory.applicationId, input.applicationId))
						: isNull(tables.careerStory.applicationId),
				),
			)
			.orderBy(desc(tables.careerStory.updatedAt));
	},
	saveStory: async (userId: string, input: StoryInput, id?: string, expectedMemoryVersion?: string) => {
		const application = await requireCareerApplication({ userId, applicationId: input.applicationId });
		return db.transaction(async (tx) => {
			await lockUser(tx, userId);
			if (application) await assertApplicationVersion(tx, userId, application);
			if (expectedMemoryVersion && expectedMemoryVersion !== (await memoryVersion(userId, tx)))
				throw new ORPCError("CONFLICT", { message: "Career memory changed. Start a fresh reply." });
			const facts = await requireFacts({ userId, applicationId: input.applicationId }, input.factIds, tx);
			const values = {
				applicationId: input.applicationId,
				data: input,
				updatedAt: new Date(Math.max(Date.now(), ...facts.map((fact) => fact.updatedAt.getTime()))),
			};
			const [row] = id
				? await tx
						.update(tables.careerStory)
						.set(values)
						.where(
							and(
								eq(tables.careerStory.id, id),
								and(
									eq(tables.careerStory.userId, userId),
									availableApplicationContext(userId, tables.careerStory.applicationId),
								),
							),
						)
						.returning()
				: await tx
						.insert(tables.careerStory)
						.values({ userId, ...values })
						.returning();
			if (!row) throw new ORPCError("NOT_FOUND");
			return row;
		});
	},
	deleteStory: async (userId: string, id: string) => {
		await db.transaction(async (tx) => {
			await lockUser(tx, userId);
			await tx
				.delete(tables.careerStory)
				.where(
					and(
						eq(tables.careerStory.id, id),
						and(
							eq(tables.careerStory.userId, userId),
							availableApplicationContext(userId, tables.careerStory.applicationId),
						),
					),
				);
		});
	},
	context: async (input: Owned & { interviewId?: string | null | undefined }) => {
		const memoryRevision = await memoryVersion(input.userId);
		const storedApplication = await requireCareerApplication(input);
		const pipeline = storedApplication
			? await db.transaction(async (tx) => {
					await lockUser(tx, input.userId);
					return ensureApplicationPipeline(tx, input.userId);
				})
			: null;
		const lane = pipeline?.lanes.find(
			(lane) =>
				lane.id === storedApplication?.laneId ||
				(!storedApplication?.laneId && lane.systemKey === storedApplication?.status),
		);
		const application = storedApplication ? { ...storedApplication, laneLabel: lane?.label ?? null } : null;
		const [preferences, facts, stories, [owner]] = await Promise.all([
			careerService.profile(input.userId),
			careerService.facts(input),
			careerService.stories(input),
			db.select({ timezone: tables.user.timezone }).from(tables.user).where(eq(tables.user.id, input.userId)),
		]);
		// The coach reads times in the user's timezone (Settings → Preferences) with the rest of their preferences.
		const profile = { ...preferences, timezone: owner?.timezone ?? "UTC" };
		const knowledgeRevision = knowledgeSignature(preferences, facts, stories, profile.timezone);
		let resume: { text: string; version: string; submitted: boolean; source: { kind: string; id: string } } | null =
			null;
		if (application?.sentResumeVersionId) {
			const [row] = await db
				.select()
				.from(tables.resumeVersion)
				.where(
					and(
						eq(tables.resumeVersion.id, application.sentResumeVersionId),
						eq(tables.resumeVersion.userId, input.userId),
					),
				);
			if (row)
				resume = {
					text: buildMarkdown(row.data),
					version: row.id,
					submitted: true,
					source: { kind: "resume-version", id: row.id },
				};
		} else if (application?.resumeId) {
			const [row] = await db
				.select()
				.from(tables.resume)
				.where(and(eq(tables.resume.id, application.resumeId), eq(tables.resume.userId, input.userId)));
			if (row)
				resume = {
					text: buildMarkdown(row.data),
					version: row.updatedAt.toISOString(),
					submitted: false,
					source: { kind: "resume", id: row.id },
				};
		}
		const blockedSources = await db
			.select({ source: tables.careerFact.source })
			.from(tables.careerFact)
			.where(
				and(
					and(
						eq(tables.careerFact.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerFact.applicationId),
					),
					or(sql`${tables.careerFact.status} <> 'active'`, sql`jsonb_array_length(${tables.careerFact.revisions}) > 0`),
				),
			);
		if (
			blockedSources.some(
				({ source }) =>
					(source.kind === "resume" && source.id === application?.resumeId) ||
					(source.kind === "resume-version" && source.id === application?.sentResumeVersionId),
			)
		)
			resume = null;
		const interview = input.interviewId
			? (application?.activity.find((entry) => entry.type === "interview" && entry.id === input.interviewId) ?? null)
			: null;
		const activeFacts = facts.filter((fact) => fact.status === "active").map(modelFact);
		const usableStories = stories.filter((story) => canUseCareerStory(story, facts, input.applicationId ?? null));
		if (memoryRevision !== (await memoryVersion(input.userId)) || knowledgeRevision !== (await knowledgeVersion(input)))
			throw new ORPCError("CONFLICT", { message: "Career memory changed while preparing context. Try again." });
		const version = hash(
			JSON.stringify([
				memoryRevision,
				application?.updatedAt,
				pipeline?.revision,
				profile,
				facts.map((fact) => [fact.id, fact.updatedAt]),
				stories.map((story) => [story.id, story.updatedAt]),
				resume?.version,
			]),
		);
		return {
			application,
			interview,
			profile,
			facts: activeFacts,
			stories: usableStories,
			resume,
			version,
			memoryVersion: memoryRevision,
			pipelineRevision: pipeline?.revision ?? null,
			knowledgeVersion: knowledgeRevision,
		};
	},
	/** Saved items for one application (or across all of them for one kind), newest first. */
	savedItems: async (
		input: Owned & { kind?: SavedItemData["kind"] | undefined },
		reader: DbOrTx = db,
		contextOverride?: { version: string } | null,
	) => {
		const context = contextOverride ?? (input.applicationId !== undefined ? await careerService.context(input) : null);
		const rows = await reader
			.select({
				item: tables.careerArtifact,
				company: tables.application.company,
				role: tables.application.role,
				activity: tables.application.activity,
				status: tables.application.status,
				closedReason: tables.application.closedReason,
			})
			.from(tables.careerArtifact)
			.leftJoin(tables.application, eq(tables.application.id, tables.careerArtifact.applicationId))
			.where(
				and(
					and(
						eq(tables.careerArtifact.userId, input.userId),
						availableApplicationContext(input.userId, tables.careerArtifact.applicationId),
					),
					input.applicationId === null
						? isNull(tables.careerArtifact.applicationId)
						: input.applicationId
							? eq(tables.careerArtifact.applicationId, input.applicationId)
							: undefined,
					input.kind ? sql`${tables.careerArtifact.data}->>'kind' = ${input.kind}` : undefined,
				),
			)
			.orderBy(desc(tables.careerArtifact.createdAt), desc(tables.careerArtifact.id));
		const usage = await readAiUsages(
			input.userId,
			rows.flatMap(({ item }) => savedItemOperations(item)),
			reader,
		);
		return rows.map(({ item, company, role, status, closedReason }) => ({
			...item,
			aiUsage: combineAiUsage(savedItemOperations(item).flatMap((id) => usage.get(id) ?? [])),
			application: company === null ? null : { company, role: role ?? "", status, closedReason },
			// Knowledge, the posting or documents changed since it was written.
			outdated: context !== null && item.inputVersion !== context.version,
		}));
	},
	createOffer: async (userId: string, { applicationId, ...terms }: z.infer<typeof careerOfferInputSchema>) => {
		const context = await careerService.context({ userId, applicationId });
		if (!context.application) throw new ORPCError("NOT_FOUND");
		return careerService.saveSavedItem({
			userId,
			applicationId,
			interviewId: null,
			title: `${context.application.company} · ${terms.version === "verbal" ? "Verbal offer" : "Written offer"}`,
			data: { kind: "offer", ...terms, origin: "manual" },
			evidence: { factIds: [], storyIds: [] },
			inputVersion: context.version,
		});
	},
	/**
	 * Corrects a saved offer's terms. `expected` is the copy the user edited: a change made elsewhere since then is a
	 * conflict, never overwritten. Where the terms came from is kept.
	 */
	updateOffer: (
		userId: string,
		id: string,
		terms: OfferTerms,
		expected: OfferTerms,
		newVersion = false,
		newId?: string,
	) =>
		db.transaction(async (tx) => {
			await lockUser(tx, userId);
			const nextTerms = { ...offerTermsSchema.parse(terms), variablePercent: terms.variablePercent ?? null };
			const expectedTerms = { ...offerTermsSchema.parse(expected), variablePercent: expected.variablePercent ?? null };
			const request = { kind: "offer-version", id, terms: nextTerms, expected: expectedTerms };
			if (newVersion && newId && (await isRetriedCreate(tx, { table: "careerArtifact", id: newId, userId, request }))) {
				const [version] = await tx
					.select()
					.from(tables.careerArtifact)
					.where(
						and(
							eq(tables.careerArtifact.id, newId),
							eq(tables.careerArtifact.userId, userId),
							availableApplicationContext(userId, tables.careerArtifact.applicationId),
						),
					);
				if (!version || version.data.kind !== "offer") throw new ORPCError("NOT_FOUND");
				return version;
			}
			const [row] = await tx
				.select()
				.from(tables.careerArtifact)
				.where(
					and(
						eq(tables.careerArtifact.id, id),
						eq(tables.careerArtifact.userId, userId),
						availableApplicationContext(userId, tables.careerArtifact.applicationId),
					),
				)
				.for("update");
			if (!row || row.data.kind !== "offer") throw new ORPCError("NOT_FOUND");
			const { kind: _kind, origin, editedAt: _editedAt, ...current } = row.data;
			if (
				!isDeepStrictEqual(
					{ ...offerTermsSchema.parse(current), variablePercent: current.variablePercent ?? null },
					expectedTerms,
				)
			)
				throw new ORPCError("CONFLICT", {
					message: "This offer changed elsewhere. Review the latest terms before saving again.",
				});
			const data: SavedItemData = {
				kind: "offer",
				...nextTerms,
				...(origin ? { origin } : {}),
				editedAt: new Date().toISOString(),
			};
			const company = row.title.split(" · ")[0] ?? "";
			if (newVersion) {
				const [version] = await tx
					.insert(tables.careerArtifact)
					.values({
						...(newId ? { id: newId } : {}),
						userId,
						applicationId: row.applicationId,
						interviewId: row.interviewId,
						title: `${company} · ${terms.version === "verbal" ? "Verbal offer" : "Written offer"}`,
						data,
						evidence: row.evidence,
						inputVersion: row.inputVersion,
					})
					.onConflictDoNothing({ target: tables.careerArtifact.id })
					.returning();
				if (!version) throw idInUse();
				if (newId) await recordCreateRequest(tx, { id: newId, userId, request });
				return version;
			}
			const [updated] = await tx
				.update(tables.careerArtifact)
				.set({ data, title: `${company} · ${terms.version === "verbal" ? "Verbal offer" : "Written offer"}` })
				.where(eq(tables.careerArtifact.id, id))
				.returning();
			if (!updated) throw new ORPCError("NOT_FOUND");
			return updated;
		}),
	saveSavedItem: (input: {
		userId: string;
		applicationId: string | null;
		interviewId: string | null;
		title: string;
		data: SavedItemData;
		evidence: { factIds: string[]; storyIds: string[] };
		inputVersion: string;
		aiOperationId?: string;
		jobId?: string;
		jobLease?: string;
		expectedMemoryVersion?: string;
		expectedKnowledgeVersion?: string;
		expectedPipelineRevision?: number | null;
	}) =>
		db.transaction(async (tx) => {
			const { expectedMemoryVersion, expectedKnowledgeVersion, expectedPipelineRevision, jobLease, ...values } = input;
			// User → application → schedule → job. No key update permits unrelated FK inserts for this user.
			await lockUser(tx, input.userId);
			if (input.applicationId === null && (input.data.kind !== "practice" || input.interviewId || input.jobId))
				throw new ORPCError("BAD_REQUEST", {
					message: "Only standalone practice can be saved without an application.",
				});
			const [application] =
				input.applicationId === null
					? []
					: await tx
							.select()
							.from(tables.application)
							.where(and(eq(tables.application.id, input.applicationId), activeApplications(input.userId)))
							.for("update");
			if (input.applicationId !== null && !application) throw new ORPCError("NOT_FOUND");
			if (input.jobId) {
				if (!application || application.status === "closed") return null;
				// Match the schedule editor's lock order. Pausing and publishing cannot pass each other.
				const [job] = await tx
					.select()
					.from(tables.careerJob)
					.where(and(eq(tables.careerJob.id, input.jobId), eq(tables.careerJob.userId, input.userId)));
				if (!job) return null;
				const [schedule] = await tx
					.select()
					.from(tables.careerSchedule)
					.where(eq(tables.careerSchedule.id, job.scheduleId))
					.for("update");
				const [current] = await tx.select().from(tables.careerJob).where(eq(tables.careerJob.id, job.id)).for("update");
				if (
					!schedule?.enabled ||
					!current ||
					current.status !== "running" ||
					current.lease !== jobLease ||
					!current.leaseUntil ||
					current.leaseUntil <= new Date()
				)
					return null;
			}
			if (
				(expectedMemoryVersion !== undefined && expectedMemoryVersion !== (await memoryVersion(input.userId, tx))) ||
				(expectedKnowledgeVersion !== undefined && expectedKnowledgeVersion !== (await knowledgeVersion(input, tx))) ||
				(expectedPipelineRevision !== undefined &&
					expectedPipelineRevision !== (await pipelineRevision(input.userId, tx)))
			)
				throw new ORPCError("CONFLICT", {
					message: "Career knowledge changed while generating this result. Generate it again.",
				});
			const [row] = await tx
				.insert(tables.careerArtifact)
				.values({ ...values, jobId: input.jobId ?? null })
				.onConflictDoNothing()
				.returning();
			return row ?? null;
		}),
	assertMemoryVersion: (
		userId: string,
		expected: string,
		knowledge?: {
			applicationId?: string | null;
			version?: string;
			pipelineRevision?: number | null;
			application?: { id: string; updatedAt: Date };
			documents?: readonly { source: { kind: string; id: string }; version: string }[];
			job?: { id: string; lease: string; providerVersion: string };
			sources?: {
				facts: readonly { id: string; updatedAt: Date }[];
				stories: readonly { id: string; updatedAt: Date }[];
				profile: CareerProfileData & { timezone: string };
			};
		},
		selectedResume?: Pick<typeof tables.resume.$inferSelect, "id" | "data" | "updatedAt">,
		providerId?: string,
		reader?: DbOrTx,
	) => {
		const validate = async (tx: DbOrTx) => {
			if (selectedResume) {
				const [current] = await tx
					.select({ id: tables.resume.id, data: tables.resume.data, updatedAt: tables.resume.updatedAt })
					.from(tables.resume)
					.where(
						and(
							eq(tables.resume.id, selectedResume.id),
							eq(tables.resume.userId, userId),
							isNull(tables.resume.trashedAt),
						),
					)
					.for("share");
				if (!isDeepStrictEqual(current, selectedResume))
					throw new ORPCError("CONFLICT", {
						message: "Selected resume changed while preparing roles. Generate suggestions again.",
					});
			}
			if (
				expected !== (await memoryVersion(userId, tx)) ||
				(knowledge &&
					((knowledge.version !== undefined &&
						knowledge.version !== (await knowledgeVersion({ userId, applicationId: knowledge.applicationId }, tx))) ||
						(knowledge.pipelineRevision !== undefined &&
							knowledge.pipelineRevision !== (await pipelineRevision(userId, tx)))))
			)
				throw new ORPCError("CONFLICT", {
					message: "Career knowledge changed while generating this result. Generate it again.",
				});
			if (knowledge?.application) await assertApplicationVersion(tx, userId, knowledge.application);
			for (const document of knowledge?.documents ?? []) await assertSharedDocument(tx, userId, document);
			if (knowledge?.job) {
				const [job] = await tx
					.select({
						enabled: tables.careerSchedule.enabled,
						aiProviderId: tables.careerSchedule.aiProviderId,
						aiProviderVersion: tables.careerSchedule.aiProviderVersion,
						status: tables.careerJob.status,
						lease: tables.careerJob.lease,
						leaseUntil: tables.careerJob.leaseUntil,
					})
					.from(tables.careerJob)
					.innerJoin(tables.careerSchedule, eq(tables.careerJob.scheduleId, tables.careerSchedule.id))
					.where(and(eq(tables.careerJob.id, knowledge.job.id), eq(tables.careerJob.userId, userId)))
					.for("share");
				if (
					!job?.enabled ||
					!providerId ||
					job.aiProviderId !== providerId ||
					job.aiProviderVersion !== knowledge.job.providerVersion ||
					job.status !== "running" ||
					job.lease !== knowledge.job.lease ||
					!job.leaseUntil ||
					job.leaseUntil <= new Date()
				)
					throw new ORPCError("CONFLICT", { message: "Scheduled work was paused or canceled. Nothing was sent." });
			}
			if (knowledge?.sources) {
				const expectedSources = knowledge.sources;
				const [facts, stories, [profile], [owner]] = await Promise.all([
					tx
						.select({ id: tables.careerFact.id, updatedAt: tables.careerFact.updatedAt })
						.from(tables.careerFact)
						.where(
							and(
								and(
									eq(tables.careerFact.userId, userId),
									availableApplicationContext(userId, tables.careerFact.applicationId),
								),
								visible(tables.careerFact.applicationId, knowledge.applicationId),
								eq(tables.careerFact.status, "active"),
							),
						),
					tx
						.select({ id: tables.careerStory.id, updatedAt: tables.careerStory.updatedAt })
						.from(tables.careerStory)
						.where(
							and(
								and(
									eq(tables.careerStory.userId, userId),
									availableApplicationContext(userId, tables.careerStory.applicationId),
								),
								knowledge.applicationId
									? or(
											isNull(tables.careerStory.applicationId),
											eq(tables.careerStory.applicationId, knowledge.applicationId),
										)
									: isNull(tables.careerStory.applicationId),
							),
						),
					tx.select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, userId)),
					tx.select({ timezone: tables.user.timezone }).from(tables.user).where(eq(tables.user.id, userId)),
				]);
				const changed = (before: readonly { id: string; updatedAt: Date }[], now: { id: string; updatedAt: Date }[]) =>
					before.some(
						(entry) => !now.some((row) => row.id === entry.id && row.updatedAt.getTime() === entry.updatedAt.getTime()),
					);
				if (
					changed(expectedSources.facts, facts) ||
					changed(expectedSources.stories, stories) ||
					!isDeepStrictEqual(
						{ ...careerProfileDataSchema.parse(profile?.data ?? {}), timezone: owner?.timezone ?? "UTC" },
						expectedSources.profile,
					)
				)
					throw new ORPCError("CONFLICT", { message: "Shared Knowledge changed. Start a new reply." });
			}
			if (providerId) await aiProvidersService.assertAvailable({ id: providerId, userId }, tx);
		};
		return reader
			? validate(reader)
			: db.transaction(async (tx) => {
					await lockUser(tx, userId);
					await validate(tx);
				});
	},
	deleteSavedItem: async (userId: string, id: string) => {
		await db
			.delete(tables.careerArtifact)
			.where(
				and(
					eq(tables.careerArtifact.id, id),
					and(
						eq(tables.careerArtifact.userId, userId),
						availableApplicationContext(userId, tables.careerArtifact.applicationId),
					),
				),
			);
	},
	workspace: async (userId: string, applicationId: string) => {
		await requireCareerApplication({ userId, applicationId });
		const [row] = await db
			.select()
			.from(tables.careerWorkspace)
			.where(and(eq(tables.careerWorkspace.applicationId, applicationId), eq(tables.careerWorkspace.userId, userId)));
		return careerWorkspaceSchema.parse({ ...EMPTY_WORKSPACE, ...row?.data });
	},
	/** Each widget saves its whole key; keys it doesn't send keep their stored values. */
	saveWorkspace: async (
		userId: string,
		applicationId: string,
		patch: { [K in keyof CareerWorkspace]?: CareerWorkspace[K] | undefined },
		expected: { [K in keyof CareerWorkspace]?: CareerWorkspace[K] | undefined },
	) => {
		await requireCareerApplication({ userId, applicationId });
		// The application row is the lock, so two saves to different keys can't read the same old copy.
		return db.transaction(async (tx) => {
			const [application] = await tx
				.select()
				.from(tables.application)
				.where(and(eq(tables.application.id, applicationId), activeApplications(userId)))
				.for("update");
			const [row] = await tx
				.select()
				.from(tables.careerWorkspace)
				.where(and(eq(tables.careerWorkspace.applicationId, applicationId), eq(tables.careerWorkspace.userId, userId)));
			if (!application) throw new ORPCError("NOT_FOUND");
			const current: CareerWorkspace = careerWorkspaceSchema.parse({ ...EMPTY_WORKSPACE, ...row?.data });
			for (const key of Object.keys(patch) as (keyof CareerWorkspace)[]) {
				if (patch[key] === undefined) continue;
				if (!Object.hasOwn(expected, key))
					throw new ORPCError("BAD_REQUEST", {
						message: "Include the previous value for every changed workspace field.",
					});
				if (!isDeepStrictEqual(current[key], expected[key]) && !isDeepStrictEqual(current[key], patch[key]))
					throw new ORPCError("CONFLICT", {
						message:
							"This workspace changed elsewhere. Your draft has not been saved. Review the latest version before trying again.",
					});
			}
			const data: CareerWorkspace = {
				...current,
				...Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)),
			};
			await tx
				.insert(tables.careerWorkspace)
				.values({ applicationId, userId, data })
				.onConflictDoUpdate({ target: tables.careerWorkspace.applicationId, set: { data, updatedAt: new Date() } });
			return data;
		});
	},
	trackOpportunity: (userId: string, id: string) => {
		// The opportunity row is the lock: a double click or a second tab returns the same application.
		return db.transaction(async (tx) => {
			await lockUser(tx, userId);
			const [opportunity] = await tx
				.select()
				.from(tables.careerOpportunity)
				.where(and(eq(tables.careerOpportunity.id, id), eq(tables.careerOpportunity.userId, userId)))
				.for("update");
			if (!opportunity) throw new ORPCError("NOT_FOUND");
			if (opportunity.trackedApplicationId) return { applicationId: opportunity.trackedApplicationId };
			if (opportunity.dismissedAt)
				throw new ORPCError("CONFLICT", { message: "This role was dismissed. Refresh the review queue." });
			const [profile] = await tx.select().from(tables.careerProfile).where(eq(tables.careerProfile.userId, userId));
			const { matches } = matchPosting(opportunity, careerProfileDataSchema.parse(profile?.data ?? {}));
			const duplicate = await findTrackedPosting(tx, userId, opportunity.url);
			const applicationId = duplicate?.id ?? generateId();
			const { values } = await applicationTransitionValues(tx, userId, { status: "saved" });
			if (!duplicate)
				await tx.insert(tables.application).values({
					id: applicationId,
					userId,
					company: opportunity.company || new URL(opportunity.url).hostname.replace(/^www\./, ""),
					role: opportunity.role,
					location: opportunity.location || null,
					sourceUrl: opportunity.url,
					jobDescription: opportunity.description || opportunity.snippet,
					...values,
					...(matches.length ? { notes: `Matched: ${matches.join(" · ")}` } : {}),
				});
			await tx
				.update(tables.careerOpportunity)
				.set({ trackedApplicationId: applicationId })
				.where(eq(tables.careerOpportunity.id, id));
			return { applicationId };
		});
	},
	exportData: async (userId: string) => {
		const [
			profile,
			facts,
			stories,
			artifacts,
			schedules,
			notifications,
			threads,
			messages,
			attachments,
			opportunities,
			jobs,
			transcripts,
			workspaces,
		] = await Promise.all([
			careerService.profile(userId),
			db.select().from(tables.careerFact).where(eq(tables.careerFact.userId, userId)),
			db.select().from(tables.careerStory).where(eq(tables.careerStory.userId, userId)),
			db.select().from(tables.careerArtifact).where(eq(tables.careerArtifact.userId, userId)),
			db.select().from(tables.careerSchedule).where(eq(tables.careerSchedule.userId, userId)),
			db.select().from(tables.careerNotification).where(eq(tables.careerNotification.userId, userId)),
			db
				.select()
				.from(tables.agentThread)
				.where(and(eq(tables.agentThread.userId, userId), isNull(tables.agentThread.deletedAt))),
			// Messages of live conversations only: a deleted conversation's words aren't part of the account any more.
			db
				.select()
				.from(tables.agentMessage)
				.where(
					and(
						eq(tables.agentMessage.userId, userId),
						inArray(
							tables.agentMessage.threadId,
							db
								.select({ id: tables.agentThread.id })
								.from(tables.agentThread)
								.where(and(eq(tables.agentThread.userId, userId), isNull(tables.agentThread.deletedAt))),
						),
					),
				),
			db.select().from(tables.agentAttachment).where(eq(tables.agentAttachment.userId, userId)),
			db.select().from(tables.careerOpportunity).where(eq(tables.careerOpportunity.userId, userId)),
			db.select().from(tables.careerJob).where(eq(tables.careerJob.userId, userId)),
			db.select().from(tables.careerTranscript).where(eq(tables.careerTranscript.userId, userId)),
			db.select().from(tables.careerWorkspace).where(eq(tables.careerWorkspace.userId, userId)),
		]);
		return {
			profile,
			facts,
			stories,
			artifacts,
			schedules,
			notifications: notifications.map((row) => ({ ...row, ...noticeText(row.notice) })),
			threads,
			messages,
			attachments,
			opportunities,
			jobs,
			transcripts,
			workspaces,
		};
	},
};
