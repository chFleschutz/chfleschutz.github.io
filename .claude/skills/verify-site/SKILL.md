---
name: verify-site
description: Verify a change to this site before committing - format, lint, type check, prerender build, and a visual check of the affected pages in the preview. Use after any code, style or content change, and before opening a PR.
---

# Verify the site

## 1. Automated checks (all must pass)

```bash
npm run format   # apply Prettier first, so lint only reports real problems
npm run lint     # prettier --check + eslint
npm run check    # svelte-kit sync + svelte-check, must be 0 errors and 0 warnings
npm run build    # prerenders every page into build/
```

If you changed project content, also run
`node .claude/skills/add-project/scripts/check-projects.mjs`.

Reading failures:

- **Build fails with a 404 during prerender:** an internal link points to a page that doesn't
  exist (wrong slug, or a link to a `hidden` project). Fix the link.
- **A project page is missing from `build/projects/`:** nothing links to it. Pages are found by
  crawling, so only non-hidden projects (linked from `/projects`) are generated.
- **Prettier fails on a whole file you didn't change:** check its line endings. The repo enforces LF
  through `.gitattributes`.

## 2. Visual check (for anything a visitor can see)

Start the production preview, `npm run build && npm run preview`, on http://localhost:4173. In
the Claude desktop app use the `preview` entry in `.claude/launch.json`, or `dev` for hot reload
on port 5173.

Look at the pages your change affects, at desktop width and at mobile width (375px, below the
768px breakpoint):

| Page               | What to check                                                             |
| ------------------ | ------------------------------------------------------------------------- |
| `/`                | WebGL hero renders, chevron scrolls to Showcase, Showcase images load     |
| `/projects`        | Card grid, order follows `sortPriority`, every cover image loads          |
| `/projects/<slug>` | Title, tags, "Visit Repo" link, carousel, inline images, Markdown styling |
| `/about`           | Portrait and contact links                                                |
| `/does-not-exist`  | Error page renders (only after changing layouts or `+error.svelte`)       |

Check the browser console for errors and failed image requests. Report what you checked, and say
plainly what you couldn't check.
