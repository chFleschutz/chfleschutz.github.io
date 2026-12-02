<script lang="ts">
	import ProjectCard from '$lib/components/project-card.svelte';
	import type { ProjectMetadata } from '$lib/types';

	interface Props {
		data: {
			projects: {
				id: string;
				metadata: ProjectMetadata;
			}[];
		};
	}

	let { data }: Props = $props();
</script>

<div class="fullpage-container">
	<div class="projects-header">
		<h2 class="text-gradient">Projects</h2>
		<p>Explore my most notable projects and contributions.</p>
		<p>
			View more on my <a href="https://github.com/chFleschutz" target="_blank">GitHub Profile</a>.
		</p>
	</div>
	<div class="projects-list">
		{#each data.projects as project}
			<ProjectCard
				title={project.metadata.title}
				link={`/projects/${project.id}`}
				image={project.metadata.coverImage}
				description={project.metadata.description}
			/>
		{/each}
	</div>
</div>

<style>
	.projects-header {
		margin-top: 4rem;
		margin-bottom: 2rem;
	}

	.projects-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: 2rem;
	}

	@media (max-width: 768px) {
		.projects-header {
			text-align: center;
			margin: 2rem 0;
		}

		h2 {
			width: 100%;
		}

		.projects-list {
			grid-template-columns: 1fr;
			margin-bottom: 7rem;
		}
	}
</style>
