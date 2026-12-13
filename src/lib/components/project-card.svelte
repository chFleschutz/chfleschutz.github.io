<script lang="ts">
	interface Props {
		title?: string;
		link?: string;
		image?: string;
		imagePosition?: string;
		description?: string;
		/** Technologies; the first few are shown under the description */
		tags?: string[];
		/** Short context line above the title, e.g. "2024 · Team of 5" */
		meta?: string;
		/** Defer loading the image; leave off for cards visible on first paint */
		lazy?: boolean;
		/** Project id, names the image and title so they morph into the project page */
		transitionId?: string;
	}

	let {
		title = 'Project Title',
		link = '/',
		image,
		imagePosition = 'center',
		description = '',
		tags = [],
		meta = '',
		lazy = false,
		transitionId
	}: Props = $props();

	const maxTilt = 6; // degrees
	const maxTags = 3;

	let shownTags = $derived(tags.slice(0, maxTags));

	let card = $state<HTMLAnchorElement>();

	// Tilt towards the cursor and move the spotlight with it (mouse only)
	function onPointerMove(event: PointerEvent) {
		if (!card || event.pointerType !== 'mouse') return;
		const rect = card.getBoundingClientRect();
		const x = (event.clientX - rect.left) / rect.width;
		const y = (event.clientY - rect.top) / rect.height;
		card.style.setProperty('--spot-x', `${x * 100}%`);
		card.style.setProperty('--spot-y', `${y * 100}%`);
		card.style.setProperty('--tilt-x', `${(0.5 - y) * maxTilt}deg`);
		card.style.setProperty('--tilt-y', `${(x - 0.5) * maxTilt}deg`);
	}

	function onPointerLeave() {
		card?.style.setProperty('--tilt-x', '0deg');
		card?.style.setProperty('--tilt-y', '0deg');
	}
</script>

<a
	href={link}
	class="project-card reveal"
	bind:this={card}
	onpointermove={onPointerMove}
	onpointerleave={onPointerLeave}
>
	{#if image}
		<div class="image-container">
			<img
				src={image}
				alt=""
				loading={lazy ? 'lazy' : 'eager'}
				decoding="async"
				style:object-position={imagePosition}
				style:view-transition-name={transitionId ? `project-image-${transitionId}` : undefined}
				style:view-transition-class={transitionId ? 'project-image' : undefined}
			/>
		</div>
	{/if}
	{#if meta}
		<p class="meta">{meta}</p>
	{/if}
	<h2 style:view-transition-name={transitionId ? `project-title-${transitionId}` : undefined}>
		{title}
	</h2>
	{#if description && description.length > 0}
		<p>{description}</p>
	{/if}
	{#if shownTags.length > 0}
		<ul class="tags" aria-label="Technologies">
			{#each shownTags as tag (tag)}
				<li>{tag}</li>
			{/each}
		</ul>
	{/if}
</a>

<style>
	.project-card {
		--spot-x: 50%;
		--spot-y: 0%;
		--tilt-x: 0deg;
		--tilt-y: 0deg;

		position: relative;
		display: flex;
		flex-direction: column;
		padding: 0.75rem 0.75rem 1.25rem;
		text-transform: none; /* Links are uppercase by default */
		border-radius: 16px;
		border: 1px solid rgba(255, 255, 255, 0.07);
		background: rgba(255, 255, 255, 0.025);
		transform: perspective(900px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
		transition:
			transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
			background-color 0.3s ease;
	}

	/* Spotlight that follows the cursor */
	.project-card::before,
	.project-card::after {
		content: '';
		position: absolute;
		inset: -1px;
		border-radius: inherit;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.project-card::before {
		background: radial-gradient(
			500px circle at var(--spot-x) var(--spot-y),
			rgba(46, 204, 112, 0.14),
			transparent 45%
		);
	}

	/* Gradient border, lit near the cursor */
	.project-card::after {
		padding: 1.5px;
		background: radial-gradient(
			300px circle at var(--spot-x) var(--spot-y),
			var(--color-accent),
			var(--color-primary) 35%,
			transparent 70%
		);
		mask:
			linear-gradient(#000 0 0) content-box,
			linear-gradient(#000 0 0);
		mask-composite: exclude;
	}

	.project-card:hover::before,
	.project-card:hover::after,
	.project-card:focus-visible::after {
		opacity: 1;
	}

	.project-card:focus-visible {
		outline: none;
	}

	.image-container {
		overflow: hidden;
		border-radius: 10px;
	}

	img {
		display: block;
		width: 100%;
		height: 200px;
		object-fit: cover;
		transition: scale 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.project-card:hover img {
		scale: 1.06;
	}

	.meta {
		margin: 1rem 0.25rem 0;
		font-size: 0.75rem;
		font-weight: var(--font-weight-regular);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: rgba(234, 234, 234, 0.65);
	}

	.meta + h2 {
		margin-top: 0.3rem;
	}

	/* h2, since the card follows the page h1, but sized like the global h3 */
	.project-card h2 {
		width: fit-content;
		font-size: var(--font-size-medium);
		margin: 1rem 0.25rem 0.3rem;
	}

	p {
		margin: 0 0.25rem;
		color: rgba(234, 234, 234, 0.75);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin: auto 0.25rem 0;
		padding: 1rem 0 0;
		list-style: none;
	}

	.tags li {
		padding: 0.1rem 0.6rem;
		font-size: 0.75rem;
		font-weight: var(--font-weight-regular);
		color: rgba(234, 234, 234, 0.85);
		border: 1px solid rgba(41, 128, 185, 0.6);
		border-radius: 999rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.project-card {
			transform: none;
		}
	}

	@media (max-width: 768px) {
		.project-card {
			width: 100%;
			box-sizing: border-box;
		}

		img {
			height: 260px;
		}
	}
</style>
