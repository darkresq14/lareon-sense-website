<script lang="ts">
	import { page } from '$app/state';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import NotFoundSection from '#lib/components/NotFoundSection.svelte';
	import RootNotFound from '#lib/components/RootNotFound.svelte';
	import { dictionaries, isLanguage } from '#lib/i18n';
	import type { Language } from '#lib/i18n';

	const lang = $derived.by<Language | null>(() => {
		if (isLanguage(page.params.lang)) return page.params.lang;
		const firstSegment = page.url.pathname.split('/')[1];
		return isLanguage(firstSegment) ? firstSegment : null;
	});

	const status = $derived(page.status);
	const t = $derived(lang ? dictionaries[lang] : null);
	const pageTitle = $derived.by(() => {
		if (t) {
			return status === 404 ? t.notFound.metaTitle : t.notFound.errorMetaTitle;
		}
		return `${status} · Lareon Sense`;
	});

	$effect(() => {
		if (lang) {
			document.documentElement.lang = lang;
		}
	});
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if lang && t}
	<Header {lang} {t}>
		<main id="main">
			<NotFoundSection {lang} {t} {status} />
		</main>
	</Header>

	<Footer {lang} {t} />
{:else}
	<RootNotFound {status} />
{/if}
