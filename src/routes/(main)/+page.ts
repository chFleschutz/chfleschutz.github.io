import { getProjects } from '$lib/projects';

export function load() {
	return { featured: getProjects().filter((project) => project.metadata.featured) };
}
