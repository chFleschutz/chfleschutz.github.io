import type { Project, ProjectFrontmatter, ProjectImage } from '$lib/types';

// Import only the frontmatter, so pages that list projects don't bundle every write-up.
const frontmatter = import.meta.glob<ProjectFrontmatter>('/src/content/projects/*.md', {
	eager: true,
	import: 'metadata'
});

/** The path of a project image, with or without alt text */
export function imageSrc(image: ProjectImage): string {
	return typeof image === 'string' ? image : image.src;
}

/** Year, context, team and role, in display order, for the facts under a project title */
export function projectFacts(
	metadata: ProjectFrontmatter
): { label: string; value: string; key: string }[] {
	const facts = [
		{ key: 'year', label: 'Year', value: metadata.year },
		{ key: 'context', label: 'Context', value: metadata.context },
		{ key: 'team', label: 'Team', value: metadata.team },
		{ key: 'role', label: 'My role', value: metadata.role }
	];
	return facts
		.filter((fact) => fact.value !== undefined && fact.value !== '')
		.map((fact) => ({ ...fact, value: String(fact.value) }));
}

/** All visible projects, highest sortPriority first. */
export function getProjects(): Project[] {
	return Object.entries(frontmatter)
		.map(([path, metadata]) => {
			const id = path.split('/').pop()!.replace(/\.md$/, '');
			return {
				id,
				metadata: {
					...metadata,
					title: metadata.title || id,
					coverImage: metadata.coverImage || (metadata.images?.[0] && imageSrc(metadata.images[0])),
					hidden: metadata.hidden ?? false,
					featured: metadata.featured ?? false,
					sortPriority: metadata.sortPriority ?? 0
				}
			};
		})
		.filter((project) => !project.metadata.hidden)
		.sort((a, b) => b.metadata.sortPriority - a.metadata.sortPriority);
}
