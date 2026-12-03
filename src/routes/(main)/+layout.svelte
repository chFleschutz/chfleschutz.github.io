<script lang="ts">
	import Header from '$lib/layout/header.svelte';
	import Footer from '$lib/layout/footer.svelte';
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();
</script>

<div class="page">
	<Header />
	<main>
		{@render children?.()}
	</main>
	<Footer />
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		/* Clip the 100vw hero without becoming a scroll container (that would break the
		   scroll-driven reveal animations, which track the page scroll) */
		overflow-x: clip;
	}

	main {
		flex: 1;
		margin-bottom: 15rem;
	}

	@media (max-width: 768px) {
		main {
			margin-bottom: 10rem;
		}
	}
</style>
