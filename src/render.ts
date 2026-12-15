export interface Row {
	name: string;
	url: string;
	line: string;
	icon: string;
	detail: string;
}

export interface Group {
	title: string;
	rows: Row[];
}

export const LIVE_DOT = '<img src="assets/live.svg" width="8" height="8" alt="">';

const escapeHtml = (text: string): string => {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
};

const sentenceCase = (line: string): string => {
	const trimmed = line.trim();
	const ended = /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;

	return ended.charAt(0).toUpperCase() + ended.slice(1);
};

export const LIVE_DETAIL = `${LIVE_DOT}&nbsp;Live`;

const statText = (stat: { label: string; value: string }): string => {
	const value = escapeHtml(stat.value);

	switch (stat.label) {
		case "Rating":
			return value;
		case "Stars":
			return `★&nbsp;${value}`;
		default:
			return `${value}&nbsp;${escapeHtml(stat.label.toLowerCase())}`;
	}
};

export const statsDetail = (
	stats: {
		label: string;
		value: string;
	}[],
): string => {
	return stats.map(statText).join("&nbsp;·&nbsp;");
};

export const repoDetail = (facts: { language: string | null; stars: number; release: string | null }): string => {
	const parts = [
		facts.language,
		facts.stars > 0 ? `★&nbsp;${facts.stars}` : null,
		facts.release ? escapeHtml(facts.release) : null,
	].filter((part): part is string => Boolean(part));

	return parts.join("&nbsp;·&nbsp;");
};

const renderRow = (row: Row): string => {
	return `<p><a href="${escapeHtml(row.url)}"><img align="left" src="${escapeHtml(row.icon)}" width="44" height="44" alt=""></a><a href="${escapeHtml(row.url)}"><b>${escapeHtml(row.name)}</b></a>&emsp;${row.detail}<br>${escapeHtml(sentenceCase(row.line))}</p>`;
};

const renderGroup = (group: Group): string => {
	return [
		`### ${escapeHtml(group.title)}`,
		"",
		...group.rows.map(renderRow),
		"",
	].join("\n");
};

export const renderReadme = (groups: Group[]): string => {
	return `${[
		"<picture>",
		'  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">',
		'  <img alt="mbalawi. Independent software, built end to end." src="assets/header-light.svg" width="100%">',
		"</picture>",
		"",
		"I make browser extensions, developer tools and apps. Everything is at [mbalawi.com](https://mbalawi.com).",
		"",
		...groups.filter((group) => group.rows.length > 0).map(renderGroup),
		"Write to me: [the@mbalawi.com](mailto:the@mbalawi.com)",
	].join("\n")}\n`;
};
