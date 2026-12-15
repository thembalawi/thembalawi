import { describe, expect, test } from "bun:test";
import { LIVE_DETAIL, renderReadme, repoDetail, statsDetail } from "./render.ts";

const row = {
	detail: LIVE_DETAIL,
	icon: "https://mbalawi.com/media/push/icon.svg",
	line: "send <b>a</b> notification",
	name: "Push & co",
	url: "https://mbalawi.com/push",
};

describe("renderReadme", () => {
	const readme = renderReadme([
		{
			rows: [
				row,
			],
			title: "Apps",
		},
		{
			rows: [],
			title: "Empty",
		},
	]);

	test("escapes text from the site", () => {
		expect(readme).toContain("Push &amp; co");
		expect(readme).toContain("Send &lt;b&gt;a&lt;/b&gt; notification.");
	});

	test("links the icon to the page, beside the name", () => {
		expect(readme).toContain(
			'<a href="https://mbalawi.com/push"><img align="left" src="https://mbalawi.com/media/push/icon.svg" width="44" height="44" alt=""></a><a href="https://mbalawi.com/push"><b>Push &amp; co</b></a>',
		);
	});

	test("lists rows under a heading instead of a table, since GitHub sizes a table to its content", () => {
		expect(readme).toContain("### Apps\n");
		expect(readme).not.toContain("<table>");
	});

	test("drops a section with no rows", () => {
		expect(readme).toContain("### Apps");
		expect(readme).not.toContain("Empty");
	});

	test("ends with one newline", () => {
		expect(readme.endsWith("</p>\n\nWrite to me: [the@mbalawi.com](mailto:the@mbalawi.com)\n")).toBe(true);
	});
});

describe("statsDetail", () => {
	test("joins the stats on one line", () => {
		expect(
			statsDetail([
				{
					label: "Users",
					value: "12,400",
				},
				{
					label: "Rating",
					value: "4.6 of 5",
				},
				{
					label: "Stars",
					value: "120",
				},
			]),
		).toBe("12,400&nbsp;users&nbsp;·&nbsp;4.6 of 5&nbsp;·&nbsp;★&nbsp;120");
	});
});

describe("repoDetail", () => {
	test("shows language, stars and release", () => {
		expect(
			repoDetail({
				language: "Rust",
				release: "v4.1.0",
				stars: 47,
			}),
		).toBe("Rust&nbsp;·&nbsp;★&nbsp;47&nbsp;·&nbsp;v4.1.0");
	});

	test("leaves out zero stars and a missing release", () => {
		expect(
			repoDetail({
				language: "TypeScript",
				release: null,
				stars: 0,
			}),
		).toBe("TypeScript");
	});
});
