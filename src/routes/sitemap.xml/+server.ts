import { getProjects } from '$lib/projects';
import { SITE_URL } from '$lib/site';

export const prerender = true;

export function GET() {
	const paths = ['/', '/projects', '/about', ...getProjects().map((p) => `/projects/${p.id}`)];
	const urls = paths.map((path) => `\t<url><loc>${SITE_URL}${path}</loc></url>`).join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
