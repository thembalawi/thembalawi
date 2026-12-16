import opentype from "opentype.js";

const WORKSPACE = new URL("../../../", import.meta.url).pathname;

const FONT = `${WORKSPACE}thembalawi/mbalawi-com/design/web/assets/fonts/schibsted-grotesk/SchibstedGrotesk-Medium.ttf`;

const LOCKUP = `${WORKSPACE}tome/brand/vector/lockup.svg`;

const MARK = `${WORKSPACE}tome/brand/vector/mark.svg`;

const INK = "#121315";

const PAPER = "#F2EFEA";

const BLUE = "#2F52E5";

const WIDTH = 1600;

const HEIGHT = 400;

const TAGLINE = "Independent software, built end to end";

const innerOf = (svg: string): string => {
	const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg)?.[1];

	if (!inner) {
		throw new Error("brand master has no body");
	}

	return inner;
};

const header = (font: opentype.Font, lockup: string, mark: string, background: string, ink: string): string => {
	const size = 44;
	const x = 112;
	const baseline = 292;
	const text = font.getPath(TAGLINE, x, baseline, size).toPathData(2);
	const dot = font.getPath(".", x + font.getAdvanceWidth(TAGLINE, size), baseline, size).toPathData(2);

	return [
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="mbalawi. ${TAGLINE}.">`,
		`<defs><clipPath id="card"><rect width="${WIDTH}" height="${HEIGHT}" rx="28"/></clipPath></defs>`,
		`<g clip-path="url(#card)">`,
		`<rect width="${WIDTH}" height="${HEIGHT}" fill="${background}"/>`,
		`<g transform="translate(1080 128) scale(3.4)" color="${ink}" opacity="0.06">${innerOf(mark)}</g>`,
		`<g transform="translate(${x} 112) scale(0.8)" color="${ink}">${innerOf(lockup)}</g>`,
		`<path fill="${ink}" fill-opacity="0.68" d="${text}"/>`,
		`<path fill="${BLUE}" d="${dot}"/>`,
		"</g>",
		"</svg>",
		"",
	].join("");
};

const font = opentype.parse((await Bun.file(FONT).arrayBuffer()) as ArrayBuffer);
const lockup = await Bun.file(LOCKUP).text();
const mark = await Bun.file(MARK).text();

await Bun.write(new URL("../assets/header-light.svg", import.meta.url), header(font, lockup, mark, PAPER, INK));
await Bun.write(new URL("../assets/header-dark.svg", import.meta.url), header(font, lockup, mark, INK, PAPER));
console.log("assets/header-light.svg and assets/header-dark.svg written");
