<script lang="ts">
	import { page } from '$app/state';
	import { SITE_DESCRIPTION, SITE_IMAGE, SITE_NAME, SITE_URL } from '$lib/site';

	interface Props {
		/** Page title; the site name is appended. Omit on the home page. */
		title?: string;
		description?: string;
		/** Root-relative image path for link previews */
		image?: string;
		type?: 'website' | 'article';
		noindex?: boolean;
	}

	let {
		title,
		description = SITE_DESCRIPTION,
		image = SITE_IMAGE,
		type = 'website',
		noindex = false
	}: Props = $props();

	// Prerendering runs on a fake origin, so build absolute URLs from SITE_URL
	const fullTitle = $derived(title ? `${title} | ${SITE_NAME}` : SITE_NAME);
	const url = $derived(new URL(page.url.pathname, SITE_URL).href);
	const imageUrl = $derived(new URL(image, SITE_URL).href);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={imageUrl} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
