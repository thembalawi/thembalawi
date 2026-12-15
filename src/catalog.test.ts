import { describe, expect, test } from "bun:test";
import { parseGithubRepo, parseSections, parseStats, parseStatsFeed, parseStatus, slugOf } from "./catalog.ts";

const PROJECTS = `# Projects

Source: https://mbalawi.com/projects

Products, apps, extensions, tools and code, all in one list.

## [Apps](<https://mbalawi.com/apps>)

Apps hosted here on mbalawi.com.

- [Push](<https://mbalawi.com/push>): Send a notification to a person's browser with one HTTP request.
- [Relay](<https://mbalawi.com/relay>): Let AI assistants call tools in your app, with no server to run.

## [Empty](<https://mbalawi.com/empty>)

## [Code](<https://mbalawi.com/code>)

- [dun](<https://mbalawi.com/dun>): A typed task runner for Bun, with every task in one do.ts.
`;

describe("parseSections", () => {
	test("reads each section with its listings, in page order", () => {
		expect(parseSections(PROJECTS)).toEqual([
			{
				listings: [
					{
						line: "Send a notification to a person's browser with one HTTP request.",
						name: "Push",
						page: "https://mbalawi.com/push",
					},
					{
						line: "Let AI assistants call tools in your app, with no server to run.",
						name: "Relay",
						page: "https://mbalawi.com/relay",
					},
				],
				title: "Apps",
			},
			{
				listings: [
					{
						line: "A typed task runner for Bun, with every task in one do.ts.",
						name: "dun",
						page: "https://mbalawi.com/dun",
					},
				],
				title: "Code",
			},
		]);
	});

	test("ignores listings before the first section", () => {
		expect(parseSections("- [Lost](<https://mbalawi.com/lost>): No section.")).toEqual([]);
	});
});

describe("parseStatus", () => {
	test("marks Live as live", () => {
		expect(parseStatus("## Facts\n\n- Status: Live\n- Kind: App")).toEqual({
			label: "Live",
			live: true,
		});
	});

	test("keeps any other label as not live", () => {
		expect(parseStatus("- Status: In development")).toEqual({
			label: "In development",
			live: false,
		});
	});

	test("answers null without a status line", () => {
		expect(parseStatus("# Page")).toBeNull();
	});
});

describe("parseGithubRepo", () => {
	test("finds the repo behind a GitHub link", () => {
		expect(parseGithubRepo("- [View on GitHub](<https://github.com/thembalawi/dun>)")).toBe("thembalawi/dun");
	});

	test("answers null without a GitHub link", () => {
		expect(parseGithubRepo("- [Open Push](<https://mbalawi.com/console/push>)")).toBeNull();
	});
});

test("slugOf takes the page path", () => {
	expect(slugOf("https://mbalawi.com/dom-runner")).toBe("dom-runner");
});

describe("parseStats", () => {
	test("reads stats rows without their read date", () => {
		expect(
			parseStats(
				"## Facts\n\n- Status: Live\n- Users: 12,400 on 14 Dec 2026\n- Rating: 4.6 of 5 on 14 Dec 2026\n- Downloads a week: 3,100 on 1 Dec 2026\n- Price: Free",
			),
		).toEqual([
			{
				label: "Users",
				value: "12,400",
			},
			{
				label: "Rating",
				value: "4.6 of 5",
			},
			{
				label: "Downloads a week",
				value: "3,100",
			},
		]);
	});

	test("answers none for a page without stats", () => {
		expect(parseStats("- Status: Live\n- Kind: App")).toEqual([]);
	});
});

describe("parseStatsFeed", () => {
	test("reads each product's stats as label and display", () => {
		expect(
			parseStatsFeed({
				generatedAt: "2026-12-15T06:00:00Z",
				products: [
					{
						slug: "youtube-unsubscribe-all",
						stats: [
							{
								display: "41,000+",
								label: "Users",
								measuredAt: "2026-12-14T00:00:00Z",
								metric: "users",
								value: 41_495,
							},
						],
					},
				],
				version: 1,
			})?.get("youtube-unsubscribe-all"),
		).toEqual([
			{
				label: "Users",
				value: "41,000+",
			},
		]);
	});

	test("answers null for anything but version 1", () => {
		expect(parseStatsFeed("<html>")).toBeNull();
		expect(
			parseStatsFeed({
				products: [],
				version: 2,
			}),
		).toBeNull();
	});
});
