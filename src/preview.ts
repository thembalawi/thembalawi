const root = new URL("../", import.meta.url);

const markdown = await Bun.file(new URL("readme.md", root)).text();

const response = await fetch("https://api.github.com/markdown", {
	body: JSON.stringify({
		context: "thembalawi/thembalawi",
		mode: "gfm",
		text: markdown,
	}),
	headers: {
		accept: "application/vnd.github+json",
		"content-type": "application/json",
	},
	method: "POST",
});

if (!response.ok) {
	throw new Error(`GitHub markdown answered ${response.status}`);
}

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>thembalawi readme preview</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/github-markdown-css@5/github-markdown.min.css">
<style>
body { margin: 0; background: #ffffff; }
@media (prefers-color-scheme: dark) { body { background: #0d1117; } }
.markdown-body { box-sizing: border-box; max-width: 830px; margin: 0 auto; padding: 32px 24px; }
</style>
</head>
<body><article class="markdown-body">${await response.text()}</article></body>
</html>
`;

await Bun.write(new URL("preview.html", root), page);
console.log("preview.html written");
