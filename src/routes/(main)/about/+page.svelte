<script lang="ts">
	import About from '$lib/sections/about.svelte';
	import Contact from '$lib/sections/contact.svelte';
	import Seo from '$lib/components/seo.svelte';
</script>

<Seo title="About" image="/images/about/portrait.webp" />

<div class="fullpage-container about">
	<About />
	<Contact />
</div>

<style>
	.about {
		gap: 7rem;
	}
</style>
