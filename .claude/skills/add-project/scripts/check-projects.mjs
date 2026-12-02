#!/usr/bin/env node
// Checks the project content that the build does not validate:
//   - required frontmatter fields in src/content/projects/*.md (non-hidden projects)
//   - every referenced /images/... path exists in static/
//   - home page Showcase links point to existing projects and images
// Usage: node .claude/skills/add-project/scripts/check-projects.mjs
// Exits with code 1 if any error is found.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const projectsDir = join(root, 'src/content/projects');
const staticDir = join(root, 'static');
const homePage = join(root, 'src/routes/(main)/+page.svelte');

const errors = [];
const warnings = [];

// Minimal parser for the flat frontmatter used here: `key: value` and `key:` + `- item` lists.
function parseFrontmatter(text) {
	const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return null;
	const data = {};
	let listKey = null;
	for (const raw of match[1].split(/\r?\n/)) {
		const line = raw.replace(/\s+#.*$/, '');
		if (!line.trim()) continue;
		const item = line.match(/^\s+-\s*(.*)$/);
		if (item && listKey) {
			data[listKey].push(item[1].trim());
			continue;
		}
		const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
		if (!pair) continue;
		const [, key, value] = pair;
		if (value.trim() === '') {
			data[key] = [];
			listKey = key;
		} else {
			data[key] = value.trim();
			listKey = null;
		}
	}
	return { data, body: text.slice(match[0].length) };
}

const imageExists = (url) => existsSync(join(staticDir, url));
const imageRefs = (text) => [...text.matchAll(/\/images\/[^\s"'`)\]]+/g)].map((m) => m[0]);

const slugs = new Set();
for (const file of readdirSync(projectsDir).filter((f) => f.endsWith('.md'))) {
	const slug = file.replace(/\.md$/, '');
	const where = `src/content/projects/${file}`;
	const parsed = parseFrontmatter(readFileSync(join(projectsDir, file), 'utf8'));
	if (!parsed) {
		errors.push(`${where}: missing frontmatter`);
		continue;
	}
	const { data, body } = parsed;
	if (data.hidden === 'true') {
		warnings.push(`${where}: hidden, skipped (no page is generated)`);
		continue;
	}
	slugs.add(slug);

	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push(`${where}: file name is not kebab-case`);
	for (const key of ['title', 'description', 'coverImage']) {
		if (!data[key] || Array.isArray(data[key])) errors.push(`${where}: missing "${key}"`);
	}
	if (data.sortPriority === undefined) {
		warnings.push(`${where}: no "sortPriority" (defaults to 0, listed last)`);
	} else if (Number.isNaN(Number(data.sortPriority))) {
		errors.push(`${where}: "sortPriority" is not a number`);
	}
	if (data.repo && !/^https:\/\//.test(data.repo))
		errors.push(`${where}: "repo" is not an https URL`);
	if (!Array.isArray(data.images) || data.images.length === 0) {
		warnings.push(`${where}: no "images" (page has no carousel)`);
	}

	const refs = new Set([
		...(typeof data.coverImage === 'string' ? [data.coverImage] : []),
		...(Array.isArray(data.images) ? data.images : []),
		...imageRefs(body)
	]);
	for (const url of refs) {
		if (!url.startsWith('/')) errors.push(`${where}: image path must start with "/": ${url}`);
		else if (!imageExists(url)) errors.push(`${where}: image not found in static/: ${url}`);
	}
}

if (existsSync(homePage)) {
	const home = readFileSync(homePage, 'utf8');
	for (const [, slug] of home.matchAll(/link="\/projects\/([^"]+)"/g)) {
		if (!slugs.has(slug)) errors.push(`Home Showcase links to missing or hidden project: ${slug}`);
	}
	for (const url of imageRefs(home)) {
		if (!imageExists(url)) errors.push(`Home Showcase image not found in static/: ${url}`);
	}
}

for (const w of warnings) console.log(`warn   ${w}`);
for (const e of errors) console.log(`error  ${e}`);
console.log(
	`\n${slugs.size} visible projects, ${errors.length} errors, ${warnings.length} warnings`
);
process.exit(errors.length ? 1 : 0);
