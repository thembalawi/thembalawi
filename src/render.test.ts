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
			'<a href="https://mbalawi.com/push"><img align="left" src="https://mbalawi.com/media/push/icon.svg" width="40" height="40" alt=""></a>',
		);
	});

	test("fills the width with the name cell, since GitHub sizes a table to its content", () => {
		expect(readme).toContain('<td width="100%"><a href="https://mbalawi.com/push"><img align="left"');
		expect(readme).toContain('<th colspan="2" align="left">Apps</th>');
		expect(readme).not.toContain('width="48"');
	});

	test("drops a section with no rows", () => {
		expect(readme).toContain(">Apps</th>");
		expect(readme).not.toContain("Empty");
	});

	test("ends with one newline", () => {
		expect(readme.endsWith("</table>\n\nWrite to me: [the@mbalawi.com](mailto:the@mbalawi.com)\n")).toBe(true);
	});
});

describe("statsDetail", () => {
	test("writes each stat on its own line", () => {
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
		).toBe("12,400&nbsp;users<br>4.6 of 5<br>★&nbsp;120");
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
