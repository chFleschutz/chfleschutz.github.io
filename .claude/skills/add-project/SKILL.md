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
description: One sentence, shown on the project card and the Showcase.
coverImage: /images/<slug>/cover.webp # card thumbnail (required: the fallback image is missing)
images: # carousel at the top of the project page
  - /images/<slug>/shot1.webp
tags:
  - C++
repo: https://github.com/chFleschutz/<repo> # optional, adds a "Visit Repo" button
sortPriority: 50 # higher is listed first on /projects; current range is 10 to 99
hidden: false # true hides it from /projects, so no page is prerendered
---
```

To see which priorities are taken, run `grep -H sortPriority src/content/projects/*.md`.

## 2. Images

- Put them in `static/images/<slug>/`. Prefer `.webp`, and keep them reasonably small (around
  1920px wide at most).
- Reference them with root-relative paths (`/images/<slug>/x.webp`), never `static/...` or
  relative paths.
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

  <CarouselImage images={['/images/<slug>/a.webp', '/images/<slug>/b.webp']} />
  ```

Write in first person, in the same tone as the other projects. Ask the user for facts you don't
have, such as the tech stack, team size or role. Don't make them up.

## 4. Home page Showcase (only if featuring the project)

The three featured projects on the home page are written by hand in
`src/routes/(main)/+page.svelte` as `<ProjectShowcase title description link image reversed />`.
They don't read frontmatter, so update the copy there too when a featured project's title,
description or image changes. Alternate `reversed={true}` on every second entry.

## 5. Check

1. Run `node .claude/skills/add-project/scripts/check-projects.mjs`. It checks required fields,
   that every referenced image exists in `static/`, and that Showcase links work. Fix all errors.
2. Then follow the `verify-site` skill (`.claude/skills/verify-site/SKILL.md`), and look at the new
   page and the `/projects` grid in the preview.
