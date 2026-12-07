import type { CustomSectionType } from "@zhiye/schema/resume/data";

/**
 * Conventional English headings the live builder lint accepts without complaint.
 * Kept deliberately narrow: this set decides whether NON_STANDARD_SECTION_TITLE fires.
 */
const SECTION_TITLE_ALIASES: Partial<Record<CustomSectionType, ReadonlySet<string>>> = {
	summary: new Set([
		"summary",
		"professional summary",
		"profile",
		"about",
		"about me",
		"objective",
		"career objective",
	]),
	experience: new Set([
		"experience",
		"work experience",
		"professional experience",
		"employment",
		"employment history",
		"work history",
		"career history",
	]),
	education: new Set(["education", "academic background", "education & training", "educational background"]),
	projects: new Set(["projects", "personal projects", "selected projects", "side projects"]),
	skills: new Set(["skills", "technical skills", "core competencies", "competencies", "skills & expertise"]),
	languages: new Set(["languages"]),
	interests: new Set(["interests", "hobbies", "hobbies & interests"]),
	awards: new Set(["awards", "honors", "awards & honors", "achievements"]),
	certifications: new Set(["certifications", "certificates", "licenses", "licenses & certifications"]),
	publications: new Set(["publications", "papers", "research"]),
	volunteer: new Set(["volunteer", "volunteering", "volunteer experience", "community involvement"]),
	references: new Set(["references"]),
	profiles: new Set(["profiles", "links", "social profiles"]),
};

/** Conventional Chinese headings, simplified and traditional, for the same rule. */
const CHINESE_SECTION_TITLE_ALIASES: Partial<Record<CustomSectionType, ReadonlySet<string>>> = {
	summary: new Set([
		"个人简介",
		"个人总结",
		"自我介绍",
		"自我评价",
		"职业概述",
		"个人概述",
		"简介",
		"概述",
		"关于我",
		"個人簡介",
		"個人總結",
		"自我介紹",
		"自我評價",
		"職業概述",
		"個人概述",
		"簡介",
		"概述",
		"關於我",
	]),
	experience: new Set([
		"工作经历",
		"工作经验",
		"职业经历",
		"工作履历",
		"实习经历",
		"相关经历",
		"从业经历",
		"工作背景",
		"工作經歷",
		"工作經驗",
		"職業經歷",
		"工作履歷",
		"實習經歷",
		"相關經歷",
		"從業經歷",
	]),
	education: new Set(["教育背景", "教育经历", "学历背景", "教育", "学历", "教育經歷", "學歷背景", "學歷"]),
	projects: new Set([
		"项目经历",
		"项目经验",
		"项目作品",
		"项目",
		"專案經歷",
		"專案經驗",
		"項目經歷",
		"項目經驗",
		"專案",
	]),
	skills: new Set([
		"技能",
		"专业技能",
		"核心技能",
		"技术技能",
		"技能特长",
		"专长",
		"能力",
		"專業技能",
		"技術技能",
		"技能特長",
		"專長",
	]),
	languages: new Set(["语言", "语言能力", "外语能力", "語言", "語言能力", "外語能力"]),
	interests: new Set(["兴趣", "爱好", "兴趣爱好", "个人兴趣", "興趣", "愛好", "興趣愛好", "個人興趣"]),
	awards: new Set(["奖项", "荣誉", "获奖经历", "荣誉奖项", "奖励", "獎項", "榮譽", "獲獎經歷", "榮譽獎項", "獎勵"]),
	certifications: new Set([
		"证书",
		"资格证书",
		"认证",
		"资质证书",
		"专业认证",
		"證書",
		"資格證書",
		"認證",
		"資質證書",
		"專業認證",
	]),
	publications: new Set([
		"论文",
		"发表作品",
		"出版物",
		"研究成果",
		"专利",
		"論文",
		"發表作品",
		"出版物",
		"研究成果",
		"專利",
	]),
	volunteer: new Set([
		"志愿服务",
		"志愿经历",
		"公益活动",
		"志愿者经历",
		"志願服務",
		"志願經歷",
		"公益活動",
		"志願者經歷",
	]),
	references: new Set(["推荐人", "证明人", "推薦人", "證明人"]),
	profiles: new Set(["链接", "个人链接", "社交主页", "在线主页", "連結", "個人連結", "社交主頁", "在線主頁"]),
};

export const normalizeSectionTitle = (value: string) =>
	value
		.normalize("NFKC")
		.toLowerCase()
		.replaceAll("&", " and ")
		.replace(/[^\p{L}\p{N}\s]+/gu, " ")
		.replace(/\s+/g, " ")
		.trim();

const normalizeAliasSets = (
	source: Partial<Record<CustomSectionType, ReadonlySet<string>>>,
): Partial<Record<CustomSectionType, ReadonlySet<string>>> =>
	Object.fromEntries(
		Object.entries(source).map(([type, aliases]) => [
			type,
			new Set([...aliases].map(normalizeSectionTitle).filter(Boolean)),
		]),
	);

const ENGLISH_TITLE_ALIASES = normalizeAliasSets(SECTION_TITLE_ALIASES);
const CHINESE_TITLE_ALIASES = normalizeAliasSets(CHINESE_SECTION_TITLE_ALIASES);

/** The conventional headings the live lint accepts for a resume's language. */
export function sectionTitleAliasesFor(locale: string, type: CustomSectionType): ReadonlySet<string> | undefined {
	return (locale.toLowerCase().startsWith("zh") ? CHINESE_TITLE_ALIASES : ENGLISH_TITLE_ALIASES)[type];
}

/**
 * Additional headings seen in the wild that the PDF checker must still recognise as a section.
 * These are recall-oriented: a resume that writes "Career Summary" has a summary section, even
 * though the builder lint would still nudge the author toward a more conventional title.
 */
const EXTRA_PDF_HEADING_ALIASES: Partial<Record<CustomSectionType, readonly string[]>> = {
	summary: [
		"career objective",
		"career summary",
		"executive summary",
		"personal statement",
		"professional profile",
		"summary of qualifications",
		"qualifications summary",
		"overview",
		"professional overview",
		"who i am",
	],
	experience: [
		"relevant experience",
		"professional background",
		"work history & experience",
		"industry experience",
		"positions held",
		"roles",
		"experience & achievements",
		"work",
		"employment experience",
		"relevant work experience",
	],
	education: [
		"academic qualifications",
		"academics",
		"education and training",
		"qualifications",
		"degrees",
		"academic history",
		"schooling",
	],
	projects: ["key projects", "notable projects", "portfolio", "project experience", "academic projects"],
	skills: [
		"technical proficiencies",
		"areas of expertise",
		"key skills",
		"skills summary",
		"tools & technologies",
		"technologies",
		"tech stack",
		"proficiencies",
		"expertise",
		"strengths",
	],
	languages: ["language skills", "spoken languages", "languages known"],
	interests: ["activities", "personal interests", "outside of work"],
	awards: ["honours", "awards and honors", "recognition", "accomplishments", "achievements & awards"],
	certifications: [
		"certifications & licenses",
		"professional certifications",
		"credentials",
		"licenses and certifications",
		"courses & certifications",
	],
	publications: ["publications & talks", "talks", "presentations", "conference papers", "patents"],
	volunteer: ["volunteer work", "community service", "voluntary experience", "community"],
	references: ["references available upon request", "referees"],
	profiles: ["contact", "contact information", "contact details", "online profiles", "find me online"],
};

function buildHeadingLookup(): ReadonlyMap<string, CustomSectionType> {
	const lookup = new Map<string, CustomSectionType>();

	for (const [type, aliases] of Object.entries(SECTION_TITLE_ALIASES)) {
		for (const alias of aliases) lookup.set(alias, type as CustomSectionType);
	}

	for (const [type, aliases] of Object.entries(CHINESE_SECTION_TITLE_ALIASES)) {
		for (const alias of aliases) lookup.set(alias, type as CustomSectionType);
	}

	for (const [type, aliases] of Object.entries(EXTRA_PDF_HEADING_ALIASES)) {
		for (const alias of aliases) {
			if (!lookup.has(alias)) lookup.set(alias, type as CustomSectionType);
		}
	}

	return lookup;
}

/**
 * Lowercased heading text -> the resume section it most likely introduces.
 * Callers are expected to normalise (case-fold, collapse whitespace, strip punctuation) first.
 */
export const PDF_SECTION_HEADING_LOOKUP = buildHeadingLookup();
