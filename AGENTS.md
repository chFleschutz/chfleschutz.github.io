# AGENTS.md

Christoph Fleschutz's portfolio site (`https://chfleschutz.github.io/`). It is a fully prerendered
static site built with SvelteKit 2 + Svelte 5 (runes), TypeScript, mdsvex and three.js, and
deployed to GitHub Pages. There is no backend and no test suite.

## Rules

- **Never commit or push to `main`.** Every push to `main` deploys the live site. Work on a
  feature branch and open a PR. Agents never merge.
- **Before committing**, run `npm run format`, `npm run lint`, `npm run check` and
  `npm run build`. All of them must pass.
- **No agent attribution** in commits or PRs (no `Co-Authored-By`, no "Generated with ...").
- Don't edit generated folders: `build/`, `.svelte-kit/`.

## Playbooks

Read the matching playbook before you start. In Claude Code they're skills, which can also be
invoked as `/name`.

| Task                                 | Playbook                                                            |
| ------------------------------------ | ------------------------------------------------------------------- |
| Add, edit, hide or feature a project | [`.claude/skills/add-project`](.claude/skills/add-project/SKILL.md) |
| Verify a change (checks + visual)    | [`.claude/skills/verify-site`](.claude/skills/verify-site/SKILL.md) |
| Branch, commit, push, open a PR      | [`.claude/skills/open-pr`](.claude/skills/open-pr/SKILL.md)         |

## Commands

`npm run dev` (port 5173) · `npm run build` · `npm run preview` (port 4173) · `npm run check` ·
`npm run lint` · `npm run format`. CI uses Node 20.

## Layout

```
src/routes/(main)/              Home, /projects, /about, with the main header
src/routes/(article)/projects/  /projects/[projectId], with the article header
src/content/projects/*.md       Project write-ups (mdsvex). The file name is the URL slug.
src/lib/{components,layout,sections}/  UI building blocks
src/lib/types.ts                ProjectMetadata (project frontmatter)
src/shaders/                    GLSL for the three.js hero (vite-plugin-glsl)
src/styles/                     app.css (CSS variables, global), markdown.css
static/images/<slug>/           Project images, served at /images/...
```

Aliases: `$lib`, `$styles`, `$shaders`, `$content` (see `vite.config.ts`).

## Conventions

- Svelte 5 runes only: `$props()` with a typed `interface Props`, `$state`, `$derived`,
  `{@render children?.()}`, `onclick=`. No `export let` or `on:`. Use `$app/state`, not
  `$app/stores`.
- kebab-case file names. Component-scoped `<style>` that uses the CSS variables from `app.css`.
  The mobile breakpoint is `@media (max-width: 768px)`.
- Prettier: tabs, single quotes, no trailing commas, print width 100.

## Gotchas

- URLs are root-relative (`/images/...`, `/projects`), without `$app/paths` `base`. This works only
  because the site is served at the domain root.
- Pages are prerendered by crawling links, so a page nothing links to isn't built.
- A new top-level page needs `<Seo title="..." />` (`$lib/components/seo.svelte`) and an entry in
  `src/routes/sitemap.xml/+server.ts`. Absolute URLs come from `SITE_URL` in `$lib/site.ts`.
- `build/404.html` is a client-rendered fallback, so any bundled route can render through it. That's
  why `[projectId]/+page.ts` returns 404 for hidden projects.
