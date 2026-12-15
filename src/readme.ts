import {
	parseGithubRepo,
	parseSections,
	parseStats,
	parseStatsFeed,
	parseStatus,
	type Stat,
	slugOf,
} from "./catalog.ts";
import { type Group, LIVE_DETAIL, type Row, renderReadme, repoDetail, statsDetail } from "./render.ts";

const SITE = "https://mbalawi.com";

const FALLBACK_ICON = "assets/mbalawi.svg";

const CODE_SECTION = "Code";

const CODE_TITLE = "Open source";

const githubHeaders = (): Record<string, string> => {
	const token = Bun.env.GITHUB_TOKEN;

	return {
		accept: "application/vnd.github+json",
		...(token
			? {
					authorization: `Bearer ${token}`,
				}
			: {}),
	};
};

const fetchText = async (url: string): Promise<string> => {
	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`${url} answered ${response.status}`);
	}

	return response.text();
};

const ICON_DIR = "assets/icons";

const ICON_MAX_BYTES = 64 * 1024;

const root = new URL("../", import.meta.url);

/** Keeps a copy of the product icon in this repo: GitHub draws a grey box behind proxied outside images, but not behind its own. */
const iconOf = async (slug: string): Promise<string> => {
	const response = await fetch(`${SITE}/media/${slug}/icon.svg`);

	if (!response.ok || !response.headers.get("content-type")?.includes("image/svg+xml")) {
		return FALLBACK_ICON;
	}

	const svg = await response.text();

	if (svg.length > ICON_MAX_BYTES) {
		return FALLBACK_ICON;
	}

	const path = `${ICON_DIR}/${slug}.svg`;
	const file = Bun.file(new URL(path, root));

	if (!(await file.exists()) || (await file.text()) !== svg) {
		await Bun.write(file, svg);
	}

	return path;
};

const repoFacts = async (repo: string) => {
	const response = await fetch(`https://api.github.com/repos/${repo}`, {
		headers: githubHeaders(),
	});

	if (!response.ok) {
		throw new Error(`GitHub answered ${response.status} for ${repo}`);
	}

	const data = (await response.json()) as {
		language: string | null;
		stargazers_count: number;
	};
	const release = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
		headers: githubHeaders(),
	});

	if (!release.ok && release.status !== 404) {
		throw new Error(`GitHub answered ${release.status} for the latest release of ${repo}`);
	}

	return {
		language: data.language,
		release: release.ok
			? ((
					(await release.json()) as {
						tag_name: string;
					}
				).tag_name ?? null)
			: null,
		stars: data.stargazers_count,
	};
};

/** A listing the site does not mark Live is left out. */
/** The public stats feed; null until mbalawi.com serves it, and the facts rows of each page stand in. */
const fetchStatsFeed = async (): Promise<Map<string, Stat[]> | null> => {
	const response = await fetch(`${SITE}/stats.json`);

	if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
		return null;
	}

	return parseStatsFeed(await response.json());
};

const siteRow = async (
	listing: {
		name: string;
		page: string;
		line: string;
	},
	feed: Map<string, Stat[]> | null,
): Promise<Row | null> => {
	const markdown = await fetchText(`${listing.page}.md`);

	if (!parseStatus(markdown)?.live) {
		return null;
	}

	const stats = feed ? (feed.get(slugOf(listing.page)) ?? []) : parseStats(markdown);
	const repo = parseGithubRepo(markdown);
	const detail = stats.length > 0 ? statsDetail(stats) : repo ? repoDetail(await repoFacts(repo)) : LIVE_DETAIL;

	return {
		detail,
		icon: await iconOf(slugOf(listing.page)),
		line: listing.line,
		name: listing.name,
		url: listing.page,
	};
};

export const buildGroups = async (): Promise<Group[]> => {
	const sections = parseSections(await fetchText(`${SITE}/projects.md`));

	if (sections.length === 0) {
		throw new Error(`${SITE}/projects.md lists no projects`);
	}

	const feed = await fetchStatsFeed();

	return Promise.all(
		sections.map(async (section) => ({
			rows: (await Promise.all(section.listings.map((listing) => siteRow(listing, feed)))).filter(
				(row): row is Row => row !== null,
			),
			title: section.title === CODE_SECTION ? CODE_TITLE : section.title,
		})),
	);
};

if (import.meta.main) {
	const path = new URL("readme.md", root).pathname;
	const groups = await buildGroups();
	const used = new Set(groups.flatMap((group) => group.rows.map((row) => row.icon)));

	for await (const name of new Bun.Glob("*.svg").scan(new URL(ICON_DIR, root).pathname)) {
		if (!used.has(`${ICON_DIR}/${name}`)) {
			await Bun.file(new URL(`${ICON_DIR}/${name}`, root)).delete();
		}
	}

	const next = renderReadme(groups);
	const current = await Bun.file(path)
		.text()
		.catch(() => "");

	if (next === current) {
		console.log("readme.md is up to date");
	} else {
		await Bun.write(path, next);
		console.log("readme.md written");
	}
}
