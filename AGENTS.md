# AGENTS.md

Guidance for coding agents (and humans) working in this repository.

## What this is

Christoph Fleschutz's personal portfolio site, served by GitHub Pages at the domain root
(`https://chfleschutz.github.io/`). It is a **fully prerendered static site** built with
SvelteKit 2 + Svelte 5 (runes), TypeScript, mdsvex (Markdown pages) and three.js (WebGL hero
background). There is no backend, database, or test suite.

## Commands

| Task          | Command           | Notes                                                      |
| ------------- | ----------------- | ---------------------------------------------------------- |
| Install       | `npm install`     | `.npmrc` sets `engine-strict=true`. CI uses Node 20.       |
| Dev server    | `npm run dev`     | Vite on http://localhost:5173                              |
| Type check    | `npm run check`   | `svelte-kit sync` + `svelte-check`. Must stay at 0 errors. |
| Lint          | `npm run lint`    | `prettier --check .` then `eslint .`                       |
| Format        | `npm run format`  | `prettier --write .`                                       |
| Build         | `npm run build`   | Prerenders every page into `build/` via `adapter-static`.  |
| Preview build | `npm run preview` | Serves `build/` on http://localhost:4173                   |

Before finishing a change, run `npm run format`, then `npm run lint`, `npm run check` and
`npm run build`. All four must pass. A build failure usually means a prerender error such as a
broken internal link or a project page that 404s.

## Deployment

Pushing to `main` triggers [.github/workflows/deploy.yml](.github/workflows/deploy.yml). It runs
`npm install && npm run build` and publishes `build/` to GitHub Pages. **Every push to `main` goes
live.**

## Git workflow

Never commit or push directly to `main`. Every change goes through a pull request:

1. Start from an up-to-date `main`: `git switch main && git pull`.
2. Create a feature branch named `<type>/<short-kebab-description>`, where the type is `feat`,
   `fix`, `content` (project write-ups and images), `style` or `chore`. For example:
   `git switch -c content/add-raytracer-project`.
3. Make the change and run the checks listed under [Commands](#commands).
4. Commit with short, imperative, sentence-case messages (for example "Add raytracer project").
5. Push the branch: `git push -u origin <branch>`.
6. Open a pull request against `main` with `gh pr create --base main`. The description should
   say what changed and how it was verified.
7. The owner reviews and merges the PR. Merging deploys the site. Agents don't merge their own
   PRs.

Don't add agent attribution to commits or PRs: no `Co-Authored-By` trailers and no
"Generated with ..." lines.

## Layout

```
src/
  app.html                     HTML shell
  routes/
    +layout.svelte/.ts         Root: global CSS, FontAwesome setup, Google Font; `prerender = true`
    +error.svelte              Error / 404 page
    (main)/                    Pages with the main header: home, /projects, /about
      projects/+page.ts        Loads all project Markdown via import.meta.glob, filters, sorts
    (article)/                 Pages with the article header (narrow column)
      projects/[projectId]/    One page per project, dynamic import of the .md file
  content/projects/*.md        Project write-ups (mdsvex). The filename is the URL slug.
  lib/
    components/                Reusable UI (project cards, carousels, three.js SDF canvas, icons)
    layout/                    header, article-header, footer
    sections/                  Page sections: hero, about, contact
    types.ts                   ProjectMetadata / ProjectMarkdownModule
  shaders/                     GLSL, imported as strings via vite-plugin-glsl
  styles/app.css               Global styles and CSS custom properties (colors, fonts, widths)
  styles/markdown.css          Styles for rendered Markdown (`.markdown` wrapper)
static/                        Served verbatim at the site root (images/, favicon.ico)
```

Path aliases: `$lib` (SvelteKit default), and `$styles`, `$shaders`, `$content` (defined in
[vite.config.ts](vite.config.ts)).

## Adding or editing a project

1. Create `src/content/projects/<slug>.md`. The page will be served at `/projects/<slug>`.
2. Add frontmatter matching `ProjectMetadata` in [src/lib/types.ts](src/lib/types.ts):

   ```yaml
   ---
   title: My Project
   description: One sentence, shown on the project card.
   coverImage: /images/<slug>/cover.webp # card thumbnail
   images: # carousel at the top of the page
     - /images/<slug>/shot1.webp
   tags:
     - C++
   repo: https://github.com/chFleschutz/<repo> # optional, adds a "Visit Repo" button
   sortPriority: 50 # higher shows first on /projects
   hidden: false # true removes it from /projects (and so from the prerender crawl)
   ---
   ```

3. Put images in `static/images/<slug>/`, preferably `.webp`, and reference them with absolute
   paths (`/images/...`).
4. The body is Markdown and may include Svelte. Several files import
   `$lib/components/carousel-image.svelte` in a `<script>` block for inline image carousels.
5. The home page "Showcase" is **hand-written** in
   [src/routes/(main)/+page.svelte](<src/routes/(main)/+page.svelte>), not generated from
   frontmatter. Update it by hand if a featured project changes.

## Conventions

- **Svelte 5 runes**: `$props()`, `$state()`, `$derived()`, `{@render children?.()}`, and
  `onclick=` event attributes. Don't use legacy `export let` or `on:click`.
- Components use typed `interface Props` and default values when destructuring.
- File names are kebab-case (`project-card.svelte`). Component-scoped `<style>` blocks; shared
  values come from CSS variables in `app.css` (`--color-primary`, `--article-width`, etc.).
- The mobile breakpoint is `@media (max-width: 768px)`, repeated per component.
- Prettier: tabs, single quotes, no trailing commas, print width 100.
- Icons: `@fortawesome/svelte-fontawesome` with the free-solid / free-brands packs.

## Gotchas

- **Root-relative URLs**: links and images use absolute paths like `/images/...` and `/projects`
  without `$app/paths` `base`. This works only because the site is served at the domain root. The
  workflow sets `BASE_PATH`, but `svelte.config.js` ignores it.
- **Prerendering is crawl-based**: a project page is generated only if something links to it.
  Non-hidden projects are linked from `/projects`, so hidden ones produce no page.
- **Missing fallback image**: `/textures/planet.png` is the default image in `project-card`,
  `project-showcase` and the `/projects` loader, but it doesn't exist in `static/`. Always set
  `coverImage`.
- **Unused code**: `src/lib/components/carousel.svelte` and `src/shaders/sdf.frag` aren't imported
  anywhere. The hero uses `sdf-iterations.frag`.
- `header.svelte` still uses the deprecated `$app/stores` (`$page`), while `+error.svelte` uses
  `$app/state`. Prefer `$app/state` in new code.
- `.svelte-kit/` and `build/` are generated and gitignored. Don't edit them.
