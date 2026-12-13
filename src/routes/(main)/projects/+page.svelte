<script lang="ts">
	import ProjectCard from '$lib/components/project-card.svelte';
	import Seo from '$lib/components/seo.svelte';
	import type { Project, ProjectMetadata } from '$lib/types';

	interface Props {
		data: { projects: Project[] };
	}

	let { data }: Props = $props();

	// Year and solo/team, e.g. "2024 · Team of 5"
	const cardMeta = (meta: ProjectMetadata) =>
		[meta.year, meta.team].filter((value) => value !== undefined && value !== '').join(' · ');
</script>

<Seo
	title="Projects"
	description="Rendering, engine and game projects by Christoph Fleschutz, built with C++, Vulkan, OpenGL, Unreal Engine and Unity."
/>

<div class="fullpage-container projects-page">
	<div class="projects-header">
		<h1 class="text-gradient">Projects</h1>
		<p>Explore my most notable projects and contributions.</p>
		<p>
			View more on my <a href="https://github.com/chFleschutz" target="_blank">GitHub Profile</a>.
		</p>
	</div>
	<div class="projects-list">
		{#each data.projects as project, i (project.id)}
			<ProjectCard
				title={project.metadata.title}
				link={`/projects/${project.id}`}
				image={project.metadata.coverImage}
				description={project.metadata.description}
				tags={project.metadata.tags}
				meta={cardMeta(project.metadata)}
				lazy={i >= 2}
				transitionId={project.id}
			/>
		{/each}
	</div>
</div>

<style>
	/* Wider than the other pages, so the grid fits three columns on desktop */
	.projects-page {
		width: var(--main-width);
		max-width: var(--main-max-width);
		box-sizing: border-box;
	}

	.projects-header {
		margin-top: 4rem;
		margin-bottom: 2rem;
	}

	.projects-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 2rem;
	}

	@media (max-width: 768px) {
		.projects-header {
			text-align: center;
			margin: 2rem 0;
		}

		h1 {
			width: 100%;
		}

		.projects-list {
			grid-template-columns: 1fr;
			margin-bottom: 7rem;
		}
	}
</style>
