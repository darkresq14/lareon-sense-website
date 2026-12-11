<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { languageNames, languages } from '#lib/i18n';
	import type { Language, LegalDocId } from '#lib/i18n';

	let {
		lang,
		label,
		variant = 'header',
		currentLegal
	}: {
		lang: Language;
		label: string;
		variant?: 'header' | 'footer';
		currentLegal?: LegalDocId;
	} = $props();

	// Both versions share their section ids, so the switch keeps the visitor's place.
	let hash = $state('');
	onMount(() => {
		hash = window.location.hash;
	});

	function hrefFor(code: Language) {
		return currentLegal
			? resolve('/[lang]/[doc]', { lang: code, doc: currentLegal }) + '/' + hash
			: resolve('/[lang]', { lang: code }) + '/' + hash;
	}
</script>

{#if variant === 'header'}
	<nav class="lang" aria-label={label}>
		<ul>
			{#each languages as code (code)}
				<li>
					<a
						href={hrefFor(code)}
						onfocus={() => (hash = window.location.hash)}
						onmouseenter={() => (hash = window.location.hash)}
						hreflang={code}
						lang={code}
						aria-current={code === lang ? 'page' : undefined}
					>
						<span class="sr-only">{languageNames[code]}</span>
						<span aria-hidden="true">{code.toUpperCase()}</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{:else}
	<nav class="lang lang--footer" aria-label={label}>
		<ul>
			{#each languages as code (code)}
				<li>
					<a
						href={hrefFor(code)}
						onfocus={() => (hash = window.location.hash)}
						onmouseenter={() => (hash = window.location.hash)}
						hreflang={code}
						lang={code}
						aria-current={code === lang ? 'page' : undefined}
					>
						{languageNames[code]}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<style>
	.lang ul {
		display: flex;
		gap: 4px;
		padding: 4px;
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
	}

	.lang--footer ul {
		flex-wrap: wrap;
		border: 0;
		padding: 0;
		gap: var(--space-2) var(--space-4);
		background: none;
	}

	.lang a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0 10px;
		border-radius: var(--radius-pill);
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		letter-spacing: 0.04em;
		text-decoration: none;
		color: var(--color-olive);
	}

	.lang--footer a {
		font-family: var(--font-body);
		font-size: var(--text-caption);
		min-height: var(--touch-target);
		text-decoration: underline;
	}

	.lang a[aria-current='page'] {
		background: var(--color-teal);
		color: var(--color-alabaster);
		text-decoration: none;
	}

	.lang--footer a[aria-current='page'] {
		background: none;
		color: var(--color-teal);
		font-weight: 700;
	}

	.lang a:hover:not([aria-current='page']) {
		background: var(--color-sand);
		color: var(--color-teal);
	}
</style>
