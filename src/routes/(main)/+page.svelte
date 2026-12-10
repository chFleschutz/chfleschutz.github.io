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

<div class="hero-wrapper">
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
	<div class="all-projects">
		<a href="/projects" class="all-projects-link">See all projects <span class="arrow">→</span></a>
	</div>
</section>
<section class="contact-section">
	<Contact />
</section>

<style>
	/* Pulls the hero up behind the header so the shader fills the top of the page. The hero
	   adds the same amount of top padding on mobile, see hero.svelte. */
	.hero-wrapper {
		position: relative;
		margin-top: -140px;
	}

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

	.all-projects {
		display: flex;
		justify-content: center;
		margin-top: 6rem;
	}

	.all-projects-link {
		padding: 0.75rem 1.75rem;
		border: 1px solid rgba(234, 234, 234, 0.3);
		border-radius: 999rem;
		transition:
			border-color 0.3s ease,
			background-color 0.3s ease;
	}

	.all-projects-link:hover,
	.all-projects-link:focus-visible {
		border-color: var(--color-accent);
		background-color: rgba(46, 204, 112, 0.08);
	}

	.arrow {
		display: inline-block;
		transition: translate 0.3s ease;
	}

	.all-projects-link:hover .arrow {
		translate: 0.3rem 0;
	}

	.contact-section {
		margin-top: 10rem;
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

		.all-projects {
			margin-top: 4rem;
		}

		.contact-section {
			margin-top: 6rem;
		}
	}
</style>
