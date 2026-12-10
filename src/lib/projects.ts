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
