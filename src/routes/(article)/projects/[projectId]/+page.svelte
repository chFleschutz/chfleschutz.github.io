<script lang="ts">
	import type { SvelteComponent } from 'svelte';
	import type { ProjectMetadata } from '$lib/types';
	import CarouselImage from '$lib/components/carousel-image.svelte';
	import Seo from '$lib/components/seo.svelte';
	import { imageSrc, projectFacts } from '$lib/projects';

	import { FontAwesomeIcon } from '@fortawesome/svelte-fontawesome';
	import {
		faArrowLeft,
		faArrowRight,
		faArrowUpRightFromSquare
	} from '@fortawesome/free-solid-svg-icons';

	interface ProjectLink {
		id: string;
		title: string;
	}

	interface Props {
		data: {
			id: string;
			meta: ProjectMetadata;
			content: typeof SvelteComponent;
			previous: ProjectLink;
			next: ProjectLink;
		};
	}

	let { data }: Props = $props();

	let facts = $derived(projectFacts(data.meta));
</script>

<Seo
	title={data.meta.title}
	description={data.meta.description}
	image={data.meta.coverImage || (data.meta.images?.[0] && imageSrc(data.meta.images[0]))}
	type="article"
/>

<article>
	<div class="page-heading">
		<h1 class="text-gradient" style:view-transition-name="project-title-{data.id}">
			{data.meta.title}
		</h1>
		{#if data.meta.repo}
			<a href={data.meta.repo} target="_blank" class="repo-link hover-effect">
				<span>Visit Repo</span>
				<FontAwesomeIcon icon={faArrowUpRightFromSquare} />
			</a>
		{/if}
	</div>
	{#if facts.length > 0}
		<dl class="facts">
			{#each facts as fact (fact.key)}
				<div>
					<dt>{fact.label}</dt>
					<dd>{fact.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}
	{#if data.meta.tags}
		<div class="tags">
			{#each data.meta.tags as tag}
				<span class="badge">{tag}</span>
			{/each}
		</div>
	{/if}
	{#if data.meta.images}
		<CarouselImage
			images={data.meta.images}
			title={data.meta.title}
			priority
			transitionName="project-image-{data.id}"
		/>
	{/if}
	<div class="markdown">
		<data.content />
	</div>
	<nav class="project-nav" aria-label="More projects">
		<a href="/projects/{data.previous.id}" class="project-nav-link" rel="prev">
			<span class="direction"><FontAwesomeIcon icon={faArrowLeft} /> Previous</span>
			<span class="title">{data.previous.title}</span>
		</a>
		<a href="/projects/{data.next.id}" class="project-nav-link next" rel="next">
			<span class="direction">Next <FontAwesomeIcon icon={faArrowRight} /></span>
			<span class="title">{data.next.title}</span>
		</a>
	</nav>
</article>

<style>
	article {
		margin-bottom: 8rem;
	}

	.page-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.repo-link {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 2.5rem;
		margin: 1.25rem 0 0;
	}

	.facts dt {
		font-size: 0.75rem;
		font-weight: var(--font-weight-regular);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: rgba(234, 234, 234, 0.65);
	}

	.facts dd {
		margin: 0.15rem 0 0;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 1rem 0;
	}

	/* Tinted rather than solid blue, which left the text below 4.5:1 contrast */
	.badge {
		background-color: rgba(41, 128, 185, 0.18);
		border: 1px solid var(--color-primary);
		border-radius: 999rem;
		padding: 0.15rem 1rem;
		font-size: 0.875rem;
	}

	.project-nav {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-top: 5rem;
		padding-top: 2rem;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}

	.project-nav-link {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 1.25rem 1.5rem;
		text-transform: none;
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.025);
		transition:
			border-color 0.3s ease,
			background-color 0.3s ease;
	}

	.project-nav-link:hover,
	.project-nav-link:focus-visible {
		border-color: var(--color-accent);
		background-color: rgba(46, 204, 112, 0.06);
	}

	.project-nav-link.next {
		align-items: flex-end;
		text-align: right;
	}

	.direction {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		font-weight: var(--font-weight-regular);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-inactive);
	}

	.title {
		font-size: var(--font-size-medium);
	}

	@media (max-width: 768px) {
		.project-nav {
			grid-template-columns: 1fr;
		}

		.page-heading {
			flex-direction: column;
			align-items: center;
			text-align: center;
		}

		.repo-link {
			margin-top: 0.5rem;
		}

		.facts {
			justify-content: center;
			text-align: center;
			gap: 0.75rem 1.5rem;
		}

		.tags {
			justify-content: center;
		}
	}
</style>
