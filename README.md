# chfleschutz.github.io

Source for my portfolio site at <https://chfleschutz.github.io/>, built with SvelteKit, Svelte 5,
mdsvex and three.js, and prerendered into a static site for GitHub Pages.

## Development

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run check     # type check
npm run lint      # prettier + eslint
npm run build     # static site in build/
npm run preview   # serve the build locally
```

Pushing to `main` builds and deploys the site through GitHub Actions.

Project pages live in `src/content/projects/*.md`, with their images in `static/images/`.
See [AGENTS.md](AGENTS.md) for the project structure and conventions.
