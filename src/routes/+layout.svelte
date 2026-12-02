<script lang="ts">
	import { config } from '@fortawesome/fontawesome-svg-core';
	import '@fortawesome/fontawesome-svg-core/styles.css';

	// Self-hosted, so no request goes to Google Fonts
	import '@fontsource/montserrat/300.css';
	import '@fontsource/montserrat/400.css';
	import '@fontsource/montserrat/700.css';

	import '$styles/app.css';
	import '$styles/markdown.css';

	// Prevent auto css injection of FontAwesome
	config.autoAddCss = false;

	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();
</script>

{@render children?.()}
