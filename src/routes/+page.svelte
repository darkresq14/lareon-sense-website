<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { languageNames, languages } from '#lib/i18n';

	// In production, Cloudflare Workers redirects / at the edge using Accept-Language.
	// This static fallback remains prerendered for local vite dev/preview and no-JS access,
	// defaulting unmatched languages to /en/ to match production behavior.
	onMount(() => {
		const browserLanguages = navigator.languages?.length
			? navigator.languages
			: [navigator.language];
		const preferred =
			browserLanguages
				.filter(Boolean)
				.map((tag) => tag.toLowerCase().split('-')[0])
				.find((code): code is (typeof languages)[number] =>
					languages.includes(code as (typeof languages)[number])
				) ?? 'en';
		const search = window.location.search;
		const hash = window.location.hash;
		window.location.replace(resolve('/[lang]', { lang: preferred }) + '/' + search + hash);
	});
</script>

<svelte:head>
	<title>Lareon Sense</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="gate">
	<h1>Lareon Sense</h1>
	<p>
		<span lang="ro">Alege limba</span> · <span lang="en">Choose a language</span>
	</p>
	<ul>
		{#each languages as lang (lang)}
			<li>
				<a href={resolve('/[lang]', { lang }) + '/'} hreflang={lang} {lang}>
					{languageNames[lang]}
				</a>
			</li>
		{/each}
	</ul>
</main>

<style>
	.gate {
		min-height: 100vh;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 16px;
		text-align: center;
		padding: 24px;
	}

	ul {
		display: flex;
		gap: 24px;
		font-size: 20px;
	}
</style>
