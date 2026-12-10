<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { languageNames, languages } from '#lib/i18n';

	// At prerender time the server does not know the browser language, so the site root is a
	// tiny static page that picks a language on the client and redirects (through `resolve` from $app/paths).
	onMount(() => {
		const preferred = (navigator.languages ?? [navigator.language])
			.map((tag) => tag.toLowerCase().split('-')[0])
			.find((code) => languages.includes(code as (typeof languages)[number]));
		const hash = window.location.hash;
		if (preferred) window.location.replace(resolve('/[lang]', { lang: preferred }) + '/' + hash);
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

<noscript>
	<ul>
		{#each languages as lang (lang)}
			<li>
				<a href={resolve('/[lang]', { lang }) + '/'} hreflang={lang} {lang}>
					{languageNames[lang]}
				</a>
			</li>
		{/each}
	</ul>
</noscript>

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
