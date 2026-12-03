<script lang="ts">
	import { FontAwesomeIcon } from '@fortawesome/svelte-fontawesome';
	import { faChevronDown } from '@fortawesome/free-solid-svg-icons';

	import Hero from '$lib/sections/hero.svelte';
	import ProjectShowcase from '$lib/components/project-showcase.svelte';
	import Contact from '$lib/sections/contact.svelte';
	import Seo from '$lib/components/seo.svelte';
	import type { Project } from '$lib/types';

	interface Props {
		data: { featured: Project[] };
	}

	let { data }: Props = $props();

	let projectSection = $state<HTMLElement | null>();
</script>

<Seo />

<div style="margin-top: -140px;">
	<Hero />
	<button
		class="chevron hover-effect"
		aria-label="Scroll to projects section"
		onclick={() => {
			projectSection?.scrollIntoView({ behavior: 'smooth' });
		}}
	>
		<FontAwesomeIcon icon={faChevronDown} size="2x" />
	</button>
</div>
<section bind:this={projectSection}>
	<div class="section-header">
		<h2 class="section-title text-gradient reveal">Showcase</h2>
		<a href="/projects" class="section-button hover-effect">View More →</a>
	</div>
	<div class="project-list">
		{#each data.featured as project, i (project.id)}
			<ProjectShowcase
				title={project.metadata.title}
				description={project.metadata.description}
				link="/projects/{project.id}"
				image={project.metadata.coverImage}
				reversed={i % 2 === 1}
				transitionId={project.id}
			/>
		{/each}
	</div>
</section>
<section style="margin-top: 15rem;">
	<Contact />
</section>

<style>
	@keyframes bounce {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(10px);
		}
	}

	.chevron {
		position: absolute;
		font-size: 1rem;
		bottom: 0.5rem;
		padding: 2rem;
		left: calc(50% - 3rem);
		animation: bounce 2s infinite;
	}

	.section-header {
		display: grid;
		grid-template-columns: 1fr repeat(1, auto) 1fr;
		align-items: center;
		margin: 4rem auto;
	}

	.section-title {
		grid-column-start: 2;
	}

	.section-button {
		margin-left: auto;
		padding: 0.5rem 1rem;
		font-weight: var(--font-weight-bold);
	}

	.project-list {
		display: flex;
		flex-direction: column;
		gap: 100px;
	}

	@media (max-width: 768px) {
		.section-header {
			display: flex;
			flex-direction: column;
			width: 100%;
			padding: 4rem 0;
		}

		.section-button {
			margin-left: 0;
		}
	}
</style>
