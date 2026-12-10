<script lang="ts">
	import emblaCarouselSvelte from 'embla-carousel-svelte';
	import type { EmblaOptionsType, EmblaPluginType, EmblaCarouselType } from 'embla-carousel';
	import type { ProjectImage } from '$lib/types';

	interface Props {
		/** Paths, or { src, alt } objects. Plain paths get a generic alt text. */
		images?: ProjectImage[];
		/** Project title, used for the generic alt text */
		title?: string;
		options?: EmblaOptionsType;
		optionsThumbs?: EmblaOptionsType;
		plugins?: EmblaPluginType[];
		/** Load the first image with high priority; set for the carousel at the top of the page */
		priority?: boolean;
		/** view-transition-name for the first image, so a project card image morphs into it */
		transitionName?: string;
	}

	let {
		images = [],
		title = 'Project',
		options = { loop: false },
		optionsThumbs = {
			loop: false,
			dragFree: true,
			containScroll: 'keepSnaps'
		},
		plugins = [],
		priority = false,
		transitionName
	}: Props = $props();

	let slides = $derived(
		images.map((image, i) =>
			typeof image === 'string'
				? { src: image, alt: `${title} screenshot ${i + 1} of ${images.length}` }
				: image
		)
	);

	let emblaMain: EmblaCarouselType;
	let emblaThumbs: EmblaCarouselType;
	let selectedIndex = $state(0);

	function onInitMain(event: CustomEvent<EmblaCarouselType>) {
		emblaMain = event.detail;
		emblaMain.on('select', syncThumbs);
		syncThumbs();
	}

	function onInitThumbs(event: CustomEvent<EmblaCarouselType>) {
		emblaThumbs = event.detail;
	}

	function syncThumbs() {
		if (!emblaMain || !emblaThumbs) return;

		selectedIndex = emblaMain.selectedScrollSnap();
		emblaThumbs.scrollTo(selectedIndex);
	}

	function onThumbClick(index: number) {
		if (!emblaMain) return;

		emblaMain.scrollTo(index);
	}
</script>

<div class="carousel">
	<div class="embla" use:emblaCarouselSvelte={{ options, plugins }} onemblaInit={onInitMain}>
		<div class="embla-container">
			{#each slides as image, i}
				<div class="embla-slide">
					<img
						src={image.src}
						alt={image.alt}
						decoding="async"
						loading={i > 0 ? 'lazy' : undefined}
						fetchpriority={i === 0 && priority ? 'high' : undefined}
						style:view-transition-class={i === 0 && transitionName ? 'project-image' : undefined}
						style:view-transition-name={i === 0 ? transitionName : undefined}
					/>
				</div>
			{/each}
		</div>
	</div>
	{#if images.length > 1}
		<div
			class="embla thumbs"
			use:emblaCarouselSvelte={{ options: optionsThumbs, plugins }}
			onemblaInit={onInitThumbs}
		>
			<div class="embla-container thumbs-container">
				{#each slides as image, i}
					<button
						class="embla-slide thumb-slide"
						class:is-selected={i === selectedIndex}
						aria-label="Show screenshot {i + 1} of {images.length}"
						aria-current={i === selectedIndex}
						onclick={() => onThumbClick(i)}
					>
						<img src={image.src} alt="" decoding="async" />
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.carousel {
		display: flex;
		flex-direction: column;
		margin: 2rem 0;
	}

	.embla {
		overflow: hidden;
	}

	.embla-container {
		display: flex;
		gap: 1rem;
	}

	/* A fixed 16:9 frame, so the page doesn't shift as images load; other shapes are letterboxed */
	.embla-slide {
		flex: 0 0 100%;
		min-width: 0;
		aspect-ratio: 16 / 9;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.embla-slide img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
		border-radius: 10px;
		margin: 0;
	}

	.thumbs {
		--thumbs-slide-height: 6rem;
		--thumbs-slide-spacing: 0.8rem;
	}

	.thumbs-container {
		margin: var(--thumbs-slide-spacing) 0.4rem;
		gap: var(--thumbs-slide-spacing);
	}

	.thumb-slide {
		flex: 0 0 auto;
		width: calc(var(--thumbs-slide-height) * 1.77);
		height: var(--thumbs-slide-height);
		opacity: 0.9;
	}

	.thumb-slide img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 10px;
	}

	.thumb-slide.is-selected {
		border: 2px solid var(--color-primary);
		border-radius: 12px;
		box-shadow: 0 0px 10px var(--color-primary);
	}

	@media (max-width: 768px) {
		.thumbs {
			--thumbs-slide-height: 5rem;
		}

		.thumb-slide {
			width: calc(var(--thumbs-slide-height) * 1.5);
			height: var(--thumbs-slide-height);
		}
	}
</style>
