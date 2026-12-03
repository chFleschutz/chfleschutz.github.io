<script lang="ts">
	interface Props {
		title?: string;
		description?: string;
		link?: string;
		image?: string;
		reversed?: boolean;
		/** Project id, names the image and title so they morph into the project page */
		transitionId?: string;
	}

	let {
		title = 'Project Title',
		description = '',
		link = '/',
		image,
		reversed = false,
		transitionId
	}: Props = $props();
</script>

<a href={link} class="showcase" class:reversed aria-label="{title} Project Showcase">
	<div class="image-container reveal">
		{#if image}
			<img
				src={image}
				alt=""
				loading="lazy"
				decoding="async"
				style:view-transition-name={transitionId ? `project-image-${transitionId}` : undefined}
				style:view-transition-class={transitionId ? 'project-image' : undefined}
			/>
		{/if}
	</div>
	<div class="details-container reveal reveal-late" class:reversed>
		<h3 style:view-transition-name={transitionId ? `project-title-${transitionId}` : undefined}>
			{title}
		</h3>
		<p class="details-text">{description}</p>
		<p class="details-button text-gradient">View Project <span class="arrow">→</span></p>
	</div>
</a>

<style>
	.showcase {
		display: flex;
		align-items: center;
		gap: 2rem;
		margin: 0 auto;
	}

	.showcase.reversed {
		flex-direction: row-reverse;
	}

	.image-container {
		width: 60%;
		height: 400px;
		overflow: clip; /* Not hidden: that would make it the scroller for the image's view() */
		border-radius: 10px;
		box-shadow: 0 30px 60px -30px rgba(41, 128, 185, 0.35);
		transition: box-shadow 0.4s ease;
	}

	.showcase:hover .image-container {
		box-shadow: 0 30px 70px -25px rgba(46, 204, 112, 0.4);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.showcase:hover img {
		scale: 1.05;
	}

	.details-container {
		width: 40%;
		display: flex;
		flex-direction: column;
		text-align: left;
		text-transform: none;
	}

	.details-container.reversed {
		padding-left: 2rem;
	}

	.details-container h3 {
		width: fit-content;
		font-size: var(--font-size-large);
		margin: 0 0 1rem;
	}

	.details-text {
		margin: 1rem 0;
		font-size: var(--font-size-medium);
		font-weight: var(--font-weight-light);
	}

	.details-button {
		text-decoration: none;
		text-transform: uppercase;
		font-weight: var(--font-weight-bold);
		font-size: var(--font-size-medium);
	}

	.arrow {
		display: inline-block;
		transition: translate 0.3s ease;
	}

	.showcase:hover .arrow {
		translate: 0.4rem 0;
	}

	/* The image drifts slower than the page while scrolling past. It is 16% taller than its
	   container, and moves by that extra height (13.8% of its own height). */
	@keyframes parallax {
		from {
			translate: 0 -13.8%;
		}
		to {
			translate: 0 0;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		@supports (animation-timeline: view()) {
			img {
				height: 116%;
				animation: parallax linear both;
				animation-timeline: view();
			}
		}
	}

	@media (max-width: 768px) {
		.showcase {
			flex-direction: column;
			align-items: center;
		}

		.showcase.reversed {
			flex-direction: column;
		}

		.image-container {
			width: 100%;
			height: 300px;
			margin: 1rem 0;
		}

		.details-container {
			width: 100%;
			padding: 0;
			text-align: center;
			align-items: center;
		}
	}
</style>
