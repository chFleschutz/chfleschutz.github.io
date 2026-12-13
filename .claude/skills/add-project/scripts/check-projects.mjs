#!/usr/bin/env node
// Checks the project content that the build does not validate:
//   - required frontmatter fields in src/content/projects/*.md (non-hidden projects)
//   - every referenced /images/... path exists in static/
//   - every carousel image has alt text
//   - year, team and role are well-formed, and every visible project has a year and team
//   - the home page Showcase has featured projects
// Usage: node .claude/skills/add-project/scripts/check-projects.mjs
// Exits with code 1 if any error is found.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const projectsDir = join(root, 'src/content/projects');
const staticDir = join(root, 'static');

const errors = [];
const warnings = [];

// Minimal parser for the flat frontmatter used here: `key: value` and `key:` + `- item` lists.
// A list item can be an object (`- src: x` + indented `alt: y`), which becomes { src, alt }.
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
			const field = item[1].match(/^([A-Za-z]\w*):\s*(.*)$/);
			data[listKey].push(field ? { [field[1]]: field[2].trim() } : item[1].trim());
			continue;
		}
		const nested = line.match(/^\s+([A-Za-z]\w*):\s*(.*)$/);
		const last = listKey && data[listKey].at(-1);
		if (nested && last && typeof last === 'object') {
			last[nested[1]] = nested[2].trim();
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
const featured = [];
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
		if (data.featured === 'true') errors.push(`${where}: hidden projects can't be featured`);
		warnings.push(`${where}: hidden, skipped (no page is generated)`);
		continue;
	}
	slugs.add(slug);
	if (data.featured === 'true') featured.push(slug);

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
	for (const key of ['year', 'team']) {
		if (!data[key]) warnings.push(`${where}: no "${key}" (not shown on the card or page)`);
	}
	if (data.year && !/^\d{4}( - (\d{4}|Present))?$/.test(data.year.replace(/^['"]|['"]$/g, ''))) {
		errors.push(
			`${where}: "year" should be like 2024, '2023 - 2025' or '2023 - Present': ${data.year}`
		);
	}
	if (data.team && !/^(Solo|Team of \d+)$/.test(data.team)) {
		errors.push(`${where}: "team" should be "Solo" or "Team of <n>": ${data.team}`);
	}
	if (data.role && data.team === 'Solo') {
		warnings.push(`${where}: "role" is set on a solo project (only useful for team projects)`);
	}
	if (!Array.isArray(data.images) || data.images.length === 0) {
		warnings.push(`${where}: no "images" (page has no carousel)`);
	}

	const images = Array.isArray(data.images) ? data.images : [];
	for (const image of images) {
		if (typeof image === 'string') {
			warnings.push(`${where}: no alt text for ${image} (use "- src:" with "alt:")`);
		} else if (!image.src || !image.alt) {
			errors.push(`${where}: image needs both "src" and "alt": ${JSON.stringify(image)}`);
		}
	}

	const refs = new Set([
		...(typeof data.coverImage === 'string' ? [data.coverImage] : []),
		...images.map((image) => (typeof image === 'string' ? image : image.src)).filter(Boolean),
		...imageRefs(body)
	]);
	for (const url of refs) {
		if (!url.startsWith('/')) errors.push(`${where}: image path must start with "/": ${url}`);
		else if (!imageExists(url)) errors.push(`${where}: image not found in static/: ${url}`);
	}
}

if (featured.length === 0) {
	warnings.push('No project has "featured: true", so the home page Showcase is empty');
} else if (featured.length !== 3) {
	warnings.push(`${featured.length} featured projects (the Showcase is designed for 3)`);
}

for (const w of warnings) console.log(`warn   ${w}`);
for (const e of errors) console.log(`error  ${e}`);
console.log(
	`\n${slugs.size} visible projects, ${errors.length} errors, ${warnings.length} warnings`
);
process.exit(errors.length ? 1 : 0);
