import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { ProjectMarkdownModule } from '$lib/types';

export const load: PageLoad = async ({ params }) => {
	let post: ProjectMarkdownModule;
	try {
		post = await import(`../../../../content/projects/${params.projectId}.md`);
	} catch {
		error(404, `Project not found: ${params.projectId}`);
	}

	// Hidden projects are bundled but must not render, e.g. through the 404.html fallback
	if (post.metadata.hidden) {
		error(404, `Project not found: ${params.projectId}`);
	}

	return {
		id: params.projectId,
		meta: { ...post.metadata, title: post.metadata.title || params.projectId },
		content: post.default
	};
};
