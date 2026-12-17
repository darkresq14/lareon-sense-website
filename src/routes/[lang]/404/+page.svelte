<script lang="ts">
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import NotFoundSection from '#lib/components/NotFoundSection.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(data.t);

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<title>{t.notFound.metaTitle}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header {lang} {t}>
	<main id="main">
		<NotFoundSection {lang} {t} />
	</main>
</Header>

<Footer {lang} {t} />
