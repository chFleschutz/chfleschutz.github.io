<script lang="ts">
	import LinkIcons from '$lib/components/link-icons.svelte';
	import SDF, { type RenderStats } from '$lib/components/sdf.svelte';

	// Order matches uMode in hero.frag
	const renderPasses = [
		{
			name: 'final',
			description:
				'Brightness is the number of raymarching steps a pixel needed. Rays that graze the surface need the most, which draws the glow.'
		},
		{
			name: 'distance field',
			description:
				'A slice through the signed distance field. Bands mark equal distance to the surface, the bright line is the surface itself.'
		},
		{
			name: 'normals',
			description: 'Surface normals from the gradient of the distance field, mapped to RGB.'
		},
		{
			name: 'occlusion',
			description:
				'Ambient occlusion from five distance samples along the normal. The creases where the spheres blend get darker.'
		}
	];

	const maxSteps = 64; // Keep in sync with hero.frag
	const primitives = 5;
	const sourceUrl =
		'https://github.com/chFleschutz/chfleschutz.github.io/blob/main/src/shaders/hero.frag';

	let mode = $state(0);
	let supported = $state(false);
	let debugOpen = $state(false);
	let stats = $state<RenderStats>({ fps: 0, width: 0, height: 0, scale: 1 });

	let pixels = $derived(((stats.width * stats.height) / 1e6).toFixed(2));

	function toggleDebug() {
		debugOpen = !debugOpen;
		if (!debugOpen) mode = 0; // Closing the debugger shows the final image again
	}

	function onKeydown(event: KeyboardEvent) {
		if (!supported || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable]')) return;
		if (window.scrollY > window.innerHeight) return; // Hero is off screen

		const key = event.key.toLowerCase();
		if (key === 'd') {
			toggleDebug();
		} else if (debugOpen && key === 'escape') {
			toggleDebug();
		} else if (debugOpen && /^[1-9]$/.test(key) && Number(key) <= renderPasses.length) {
			mode = Number(key) - 1;
		}
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="hero">
	<div class="hero-text">
		<h1 class="text-gradient">Hi, I'm Christoph</h1>
		<p>Software engineer with a passion for real-time rendering and Vulkan</p>
		<LinkIcons />
	</div>
	<div class="sdf">
		<SDF {mode} bind:supported bind:stats />
	</div>
	{#if supported}
		<div class="debug">
			{#if debugOpen}
				<section id="hero-debug" class="debug-panel" aria-label="Background shader debugger">
					<header class="panel-title">
						<span><span class="dot"></span>hero.frag</span>
						<button class="close" onclick={toggleDebug} aria-label="Close the debugger">×</button>
					</header>
					<p class="intro">
						This background is raymarched signed distance fields, rendered live on your GPU.
					</p>
					<dl class="stats">
						<dt>fps</dt>
						<dd>{stats.fps > 0 ? stats.fps : 'paused'}</dd>
						<dt>resolution</dt>
						<dd>{stats.width}×{stats.height} · {Math.round(stats.scale * 100)}%</dd>
						<dt>pixels</dt>
						<dd>{pixels} M</dd>
						<dt>max steps</dt>
						<dd>{maxSteps}</dd>
						<dt>primitives</dt>
						<dd>{primitives}, smooth union</dd>
					</dl>
					<p class="label">pass</p>
					<div class="passes">
						{#each renderPasses as pass, i (pass.name)}
							<button class="pass" aria-pressed={mode === i} onclick={() => (mode = i)}>
								<kbd>{i + 1}</kbd>
								{pass.name}
							</button>
						{/each}
					</div>
					<p class="description" aria-live="polite">{renderPasses[mode].description}</p>
					<a class="source" href={sourceUrl} target="_blank">view source ↗</a>
				</section>
			{/if}
			<button
				class="debug-toggle"
				onclick={toggleDebug}
				aria-expanded={debugOpen}
				aria-controls="hero-debug"
			>
				<kbd>D</kbd>
				<span>{debugOpen ? 'close debugger' : 'debug view'}</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.hero {
		position: relative;
		width: 100vw;
		height: 100vh;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.hero-text {
		max-width: 570px;
		width: 50%;
		display: flex;
		flex-direction: column;
		text-align: center;
		align-items: center;
	}

	.hero-text h1 {
		font-size: 3.5rem;
	}

	.hero-text p {
		font-size: var(--font-size-medium);
		text-wrap: balance;
	}

	.sdf {
		position: absolute;
		width: 100%;
		height: 100%;
		z-index: -1;
		/* The glow reaches past the hero; fade it out so the canvas edge isn't visible */
		mask-image: linear-gradient(
			to bottom,
			#000 60%,
			rgb(0 0 0 / 0.6) 80%,
			rgb(0 0 0 / 0.2) 92%,
			transparent 100%
		);
	}

	/* Debugger, styled after an engine's debug overlay */
	.debug {
		position: absolute;
		left: 2.5rem;
		bottom: 2.5rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.02em;
	}

	/* :where() keeps these base rules from outweighing the classes below */
	:where(.debug) button {
		font-family: inherit;
		font-size: inherit;
		color: inherit;
	}

	.debug-toggle {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.4rem 0.6rem;
		color: var(--color-inactive);
		border-radius: 6px;
		transition:
			color 0.2s ease,
			background-color 0.2s ease;
	}

	.debug-toggle:hover,
	.debug-toggle:focus-visible,
	.debug-toggle[aria-expanded='true'] {
		color: var(--color-text);
		background-color: rgba(255, 255, 255, 0.05);
	}

	kbd {
		font-family: inherit;
		padding: 0.05rem 0.4rem;
		border: 1px solid currentColor;
		border-bottom-width: 2px;
		border-radius: 4px;
	}

	@keyframes panel-in {
		from {
			opacity: 0;
			translate: 0 0.5rem;
		}
	}

	.debug-panel {
		width: 19rem;
		padding: 0 1rem 1rem;
		color: var(--color-text);
		background: rgba(10, 10, 10, 0.72);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 10px;
		box-shadow: 0 20px 50px -20px rgba(41, 128, 185, 0.4);
		animation: panel-in 0.2s ease both;
	}

	.panel-title {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 0 -1rem 0.75rem;
		padding: 0.5rem 0.5rem 0.5rem 1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		color: var(--color-inactive);
	}

	.dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.5rem;
		border-radius: 50%;
		background: var(--color-accent);
		box-shadow: 0 0 8px var(--color-accent);
	}

	.close {
		width: 1.5rem;
		height: 1.5rem;
		font-size: 1rem;
		line-height: 1;
		border-radius: 4px;
	}

	.close:hover,
	.close:focus-visible {
		background: rgba(255, 255, 255, 0.08);
	}

	:where(.debug-panel) p {
		font-size: inherit;
		margin: 0;
	}

	.intro {
		line-height: 1.5;
		color: rgba(234, 234, 234, 0.8);
	}

	.stats {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.2rem 1rem;
		margin: 0.9rem 0;
		font-variant-numeric: tabular-nums;
	}

	dt {
		color: var(--color-inactive);
	}

	dd {
		margin: 0;
		text-align: right;
	}

	.label {
		color: var(--color-inactive);
		margin-bottom: 0.35rem;
	}

	.passes {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.pass {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.3rem 0.4rem;
		text-align: left;
		color: rgba(234, 234, 234, 0.75);
		border-radius: 5px;
	}

	.pass kbd {
		padding: 0 0.3rem;
		border-color: rgba(255, 255, 255, 0.2);
	}

	.pass:hover,
	.pass:focus-visible {
		background: rgba(255, 255, 255, 0.05);
	}

	.pass[aria-pressed='true'] {
		color: var(--color-accent);
		background: rgba(46, 204, 112, 0.08);
	}

	.pass[aria-pressed='true'] kbd {
		border-color: currentColor;
	}

	.description {
		min-height: 4.5em;
		margin-top: 0.75rem;
		line-height: 1.5;
		color: rgba(234, 234, 234, 0.8);
	}

	.source {
		display: inline-block;
		margin-top: 0.5rem;
		font-size: inherit;
		font-weight: var(--font-weight-regular);
		text-transform: none;
		color: var(--color-primary);
	}

	.source:hover,
	.source:focus-visible {
		color: var(--color-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.debug-panel {
			animation: none;
		}
	}

	@media (max-width: 768px) {
		/* The mobile header is taller than on desktop, so centering the text in the viewport
		   pushed the heading under the menu. Start the text below the header instead (140px is
		   the overlap set in +page.svelte), and let the hero grow on short screens. */
		.hero {
			box-sizing: border-box;
			height: auto;
			min-height: 90vh;
			padding: calc(140px + 2rem) 0 7rem;
		}

		.hero-text {
			width: 80%;
		}

		/* The animated outline of the blob can still pass behind the heading on small screens.
		   A dark halo keeps it readable; text-shadow would paint over the background-clip gradient. */
		.hero-text h1 {
			filter: drop-shadow(0 0 0.4rem rgb(0 0 0 / 0.9)) drop-shadow(0 0 1rem rgb(0 0 0 / 0.6));
		}

		.debug {
			display: none;
		}
	}
</style>
