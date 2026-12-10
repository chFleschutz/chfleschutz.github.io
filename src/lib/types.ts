import type { SvelteComponent } from 'svelte';

/** A screenshot path, or a path with its alt text */
export type ProjectImage = string | { src: string; alt: string };

/** Project frontmatter as written in src/content/projects/*.md */
export interface ProjectFrontmatter {
	title?: string;
	description?: string;
	coverImage?: string;
	images?: ProjectImage[];
	tags?: string[];
	repo?: string;
	hidden?: boolean;
	featured?: boolean;
	sortPriority?: number;
}

/** Project frontmatter with defaults applied */
export interface ProjectMetadata extends ProjectFrontmatter {
	title: string;
	coverImage?: string;
	hidden: boolean;
	featured: boolean;
	sortPriority: number;
}

export interface Project {
	id: string;
	metadata: ProjectMetadata;
}

export type ProjectMarkdownModule = {
	metadata: ProjectFrontmatter;
	default: typeof SvelteComponent;
};
