<script lang="ts">
	import { FontAwesomeIcon } from '@fortawesome/svelte-fontawesome';
	import { faCopy } from '@fortawesome/free-solid-svg-icons';

	import LinkIcons from '$lib/components/link-icons.svelte';

	const email = 'ch.fleschutz@gmail.com';
	let copied = $state(false);

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(email);
			copied = true;
			setTimeout(() => (copied = false), 2000); // Reset after 2 seconds
		} catch (err) {
			console.error('Failed to copy:', err);
		}
	}
</script>

<div class="contact reveal">
	<h2 class="text-gradient">Let's Get In Touch</h2>
	<p>If you have any questions feel free to contact me</p>
	<span class="copied-message" class:visible={copied} role="status">
		{copied ? 'Copied' : '\u00a0'}
	</span>
	<div class="email-container">
		<a class="email-link" href="mailto:{email}">{email}</a>
		<button class="copy-button hover-effect" onclick={copyEmail} aria-label="Copy email address">
			<FontAwesomeIcon icon={faCopy} />
		</button>
	</div>
	<LinkIcons />
</div>

<style>
	.contact {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 1rem;
	}

	.email-container {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.5rem 0.25rem 2rem;
		margin: 0.5rem 0 2rem 0;
		border: 1px solid var(--color-text);
		border-radius: 10px;
	}

	.email-link {
		font-size: var(--font-size-medium);
		font-weight: var(--font-weight-regular);
		text-transform: none;
	}

	.email-link:hover {
		text-decoration: underline;
	}

	.copy-button {
		padding: 0.5rem 1rem;
	}

	.copied-message {
		font-weight: var(--font-weight-bold);
		background-color: var(--color-accent);
		border-radius: 10px;
		padding: 0.25rem 1rem;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.copied-message.visible {
		opacity: 1;
	}

	@media (max-width: 768px) {
		.contact {
			margin-top: 15rem;
		}

		.email-container {
			padding: 0.25rem 0.25rem 0.25rem 1.5rem;
		}

		.email-link {
			font-size: var(--font-size-base);
		}
	}
</style>
