<script lang="ts">
	import { config } from '@fortawesome/fontawesome-svg-core';
	import '@fortawesome/fontawesome-svg-core/styles.css';

	// Self-hosted, so no request goes to Google Fonts
	import '@fontsource/montserrat/300.css';
	import '@fontsource/montserrat/400.css';
	import '@fontsource/montserrat/700.css';

	import '$styles/app.css';
	import '$styles/markdown.css';

	import { onNavigate } from '$app/navigation';

	// Prevent auto css injection of FontAwesome
	config.autoAddCss = false;

	// Animate between pages with the View Transitions API. Elements that share a
	// view-transition-name (project images and titles) morph from one page to the next.
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();
</script>

{@render children?.()}
