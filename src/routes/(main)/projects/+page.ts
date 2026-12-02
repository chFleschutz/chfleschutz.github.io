import { getProjects } from '$lib/projects';

export function load() {
	return { projects: getProjects() };
}
