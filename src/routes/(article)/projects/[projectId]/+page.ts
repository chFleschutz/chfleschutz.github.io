import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getProjects } from '$lib/projects';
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

	// Neighbours in the order of the projects page, wrapping around at both ends
	const projects = getProjects();
	const index = projects.findIndex((project) => project.id === params.projectId);
	const neighbour = (offset: number) => {
		const project = projects[(index + offset + projects.length) % projects.length];
		return { id: project.id, title: project.metadata.title };
	};

	return {
		id: params.projectId,
		meta: { ...post.metadata, title: post.metadata.title || params.projectId },
		content: post.default,
		previous: neighbour(-1),
		next: neighbour(1)
	};
};
