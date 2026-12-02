---
name: open-pr
description: Branch, commit, push and open a pull request to main following this repo's workflow. Use whenever a change is ready to commit or the user asks to commit, push or open a PR. Never commit to main directly.
argument-hint: '[short description of the change]'
---

# Feature branch → pull request

Every push to `main` deploys the live site, so all changes go through a PR that the owner reviews
and merges.

## 1. Branch

If you're already on a feature branch for this work, stay on it. Otherwise:

```bash
git switch main && git pull
git switch -c <type>/<short-kebab-description>
```

| Type      | Use for                                    |
| --------- | ------------------------------------------ |
| `feat`    | New pages, components or behavior          |
| `fix`     | Bug fixes                                  |
| `content` | Project write-ups, images, copy            |
| `style`   | Visual and CSS changes                     |
| `chore`   | Tooling, config, dependencies, agent setup |

For example: `content/add-raytracer-project`, `fix/mobile-header-overlap`.

## 2. Verify

Follow the `verify-site` skill (`.claude/skills/verify-site/SKILL.md`). Don't commit if any check
fails.

## 3. Commit

- Short, imperative, sentence-case subject without a trailing period, for example "Add raytracer
  project" or "Fix links". Add a body only when the reason isn't obvious.
- Keep repo-wide formatting or refactors in their own commit, separate from the change itself.
- **No agent attribution**: no `Co-Authored-By` trailers and no "Generated with ..." lines, in
  commits or PR descriptions.
- Stage specific paths. Never commit `build/`, `.svelte-kit/`, `node_modules/` or `.env*`.

## 4. Push and open the PR

```bash
git push -u origin <branch>
gh pr create --base main --title "<same style as a commit subject>" --body "<body>"
```

Body template:

```markdown
## Summary

- What changed and why, one bullet per logical change

## Verification

- `npm run lint`, `npm run check`, `npm run build`: results
- Pages checked in the preview, at desktop and mobile width
```

If a PR already exists for the branch, push to it instead of opening another, and update its
description if the scope changed.

## 5. After opening

Give the user the PR link. Don't merge it, don't enable auto-merge, and don't push to `main`.
Merging deploys the site and is the owner's call. The CI workflow runs lint, type check, build and
the project checker on the PR, but it can't do the visual check, so your preview verification still
matters.
