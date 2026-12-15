export interface Listing {
	name: string;
	page: string;
	line: string;
}

export interface Section {
	title: string;
	listings: Listing[];
}

export interface Status {
	label: string;
	live: boolean;
}

const SECTION = /^## \[(.+?)\]\(<?(.+?)>?\)\s*$/;

const LISTING = /^- \[(.+?)\]\(<?(.+?)>?\): (.+)$/;

const STATUS = /^- Status: (.+)$/m;

const STAT = /^- (Users|Rating|Stars|Downloads a week|Deliveries|Calls|Servers): (.+?)(?: on \d{1,2} \w+ \d{4})?$/gm;

const GITHUB_REPO = /\(<?https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?>?\)/;

export const parseSections = (markdown: string): Section[] => {
	const sections: Section[] = [];

	for (const line of markdown.split("\n")) {
		const section = SECTION.exec(line);

		if (section?.[1]) {
			sections.push({
				listings: [],
				title: section[1],
			});
			continue;
		}

		const listing = LISTING.exec(line);
		const current = sections.at(-1);

		if (listing?.[1] && listing[2] && listing[3] && current) {
			current.listings.push({
				line: listing[3].trim(),
				name: listing[1],
				page: listing[2],
			});
		}
	}

	return sections.filter((section) => section.listings.length > 0);
};

export const parseStatus = (markdown: string): Status | null => {
	const label = STATUS.exec(markdown)?.[1]?.trim();

	if (!label) {
		return null;
	}

	return {
		label,
		live: label === "Live",
	};
};

export const parseGithubRepo = (markdown: string): string | null => {
	return GITHUB_REPO.exec(markdown)?.[1] ?? null;
};

export const slugOf = (page: string): string => {
	return new URL(page).pathname.replace(/^\/+|\/+$/g, "");
};

export interface Stat {
	label: string;
	value: string;
}

/** The stats rows of a product's facts, such as `- Users: 12,400 on 14 Dec 2026`, without their read date. */
export const parseStats = (markdown: string): Stat[] => {
	return [
		...markdown.matchAll(STAT),
	].flatMap((match) =>
		match[1] && match[2]
			? [
					{
						label: match[1],
						value: match[2].trim(),
					},
				]
			: [],
	);
};
