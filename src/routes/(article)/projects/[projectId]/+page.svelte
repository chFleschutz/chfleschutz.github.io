<script lang="ts">
	import type { SvelteComponent } from 'svelte';
	import type { ProjectMetadata } from '$lib/types';
	import CarouselImage from '$lib/components/carousel-image.svelte';
	import Seo from '$lib/components/seo.svelte';

	import { FontAwesomeIcon } from '@fortawesome/svelte-fontawesome';
	import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';

	interface Props {
		data: {
			id: string;
			meta: ProjectMetadata;
			content: typeof SvelteComponent;
		};
	}

	let { data }: Props = $props();
</script>

<Seo
	title={data.meta.title}
	description={data.meta.description}
	image={data.meta.coverImage || data.meta.images?.[0]}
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
			transitionName="project-image-{data.id}"
		/>
	{/if}
	<div class="markdown">
		<data.content />
	</div>
</article>

<style>
	article {
		margin-bottom: 20rem;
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

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 1rem 0;
	}

	.badge {
		background-color: var(--color-primary);
		border: 2px solid var(--color-primary);
		border-radius: 999rem;
		padding: 0.15rem 1rem;
		font-size: 0.875rem;
	}

	@media (max-width: 768px) {
		.page-heading {
			flex-direction: column;
			align-items: center;
			text-align: center;
		}

		.repo-link {
			margin-top: 0.5rem;
		}

		.tags {
			justify-content: center;
		}
	}
</style>
