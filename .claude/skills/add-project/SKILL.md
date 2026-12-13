---
name: add-project
description: Add, edit, hide or feature a portfolio project page (src/content/projects/*.md and its images in static/images/). Use for any change to project write-ups, project images, project ordering or the home page Showcase.
argument-hint: '[project slug or name]'
---

# Add or edit a project

Each project is one mdsvex file, `src/content/projects/<slug>.md`, served at `/projects/<slug>`.
The `/projects` page lists them through `import.meta.glob` in
`src/routes/(main)/projects/+page.ts`.

## 1. File and frontmatter

The slug is the file name: kebab-case, stable (it is the public URL). The frontmatter fields come
from `ProjectMetadata` in `src/lib/types.ts`:

```yaml
---
title: My Project
description: One sentence, shown on the project card, the Showcase and link previews.
coverImage: /images/<slug>/cover.webp # card thumbnail and link preview image (falls back to images[0])
images: # carousel at the top of the project page; alt describes what the image shows
  - src: /images/<slug>/shot1.webp
    alt: Player climbing a snowy cliff
tags:
  - C++
repo: https://github.com/chFleschutz/<repo> # optional, adds a "Visit Repo" button
year: 2024 # when it was made; a range is quoted: '2023 - 2025' or '2023 - Present'
context: University # where it was made: University, Game Jam or Personal
team: Team of 5 # Solo, or Team of <n>
role: Weapons, AI navigation # team projects only: what I did, a few comma-separated areas
sortPriority: 50 # higher is listed first on /projects; current range is 10 to 99
hidden: false # true hides it from /projects and the sitemap, and its URL returns 404
featured: false # true shows it in the home page Showcase
---
```

`year`, `context`, `team` and `role` are shown under the title on the project page. The card on
`/projects` shows only `year` and `team` ("2024 · Team of 5"). All four are optional, but give every
visible project a `year` and `team`. Ask the user for them rather than guessing.

To see which priorities are taken, run `grep -H sortPriority src/content/projects/*.md`.

## 2. Images

- Put them in `static/images/<slug>/`. Prefer `.webp`, and keep them reasonably small (around
  1920px wide at most).
- Reference them with root-relative paths (`/images/<slug>/x.webp`), never `static/...` or
  relative paths.
- Give every carousel image an `alt` that says what it shows ("Horde of creatures between shipping
  containers"), not "screenshot 1". Quote the alt if it contains `: ` or starts with a symbol.
- Don't invent screenshots. If the user hasn't supplied images, ask, or leave the project
  `hidden: true` until they exist.

## 3. Body

The body is Markdown that can contain Svelte. Follow the existing write-ups (for example
`aegis-engine.md`): start with `## Overview`, then `##` sections per feature.

- Inline image: `![Alt text](/images/<slug>/x.webp)`
- Inline carousel: import the component in a `<script>` block right after the frontmatter, then
  use it anywhere in the body:

  ```svelte
  <script>
  	import CarouselImage from '$lib/components/carousel-image.svelte';
  </script>

  <CarouselImage
  	images={[
  		{ src: '/images/<slug>/a.webp', alt: 'What image a shows' },
  		{ src: '/images/<slug>/b.webp', alt: 'What image b shows' }
  	]}
  />
  ```

Write in first person, in the same tone as the other projects. Ask the user for facts you don't
have, such as the tech stack, team size or role. Don't make them up.

## 4. Home page Showcase (only if featuring the project)

The home page Showcase lists every project with `featured: true`, in `sortPriority` order, using
its `title`, `description` and `coverImage`. The image side alternates automatically. Keep it at
three projects: to feature a new one, set `featured: true` on it and remove it from another.

## 5. Check

1. Run `node .claude/skills/add-project/scripts/check-projects.mjs`. It checks required fields,
   that every referenced image exists in `static/`, and the number of featured projects. Fix all
   errors.
2. Then follow the `verify-site` skill (`.claude/skills/verify-site/SKILL.md`), and look at the new
   page and the `/projects` grid in the preview.
