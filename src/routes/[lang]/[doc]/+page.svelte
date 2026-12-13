<script lang="ts">
	import { resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import LegalPage from '#lib/components/LegalPage.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import type { PageProps } from './$types';

	const SITE_ORIGIN = 'https://lareonsense.com';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const docId = $derived(data.docId);
	const t = $derived(data.t);
	const legal = $derived(data.legal);
	const doc = $derived(data.doc);
	const other = $derived<'ro' | 'en'>(lang === 'ro' ? 'en' : 'ro');
	const ogLocale = $derived(lang === 'ro' ? 'ro_RO' : 'en_US');
	const canonicalUrl = $derived(`${SITE_ORIGIN}${resolve('/[lang]/[doc]', { lang, doc: docId })}/`);
	const otherUrl = $derived(
		`${SITE_ORIGIN}${resolve('/[lang]/[doc]', { lang: other, doc: docId })}/`
	);
	const defaultUrl = $derived(
		`${SITE_ORIGIN}${resolve('/[lang]/[doc]', { lang: 'en', doc: docId })}/`
	);

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<title>{doc.metaTitle}</title>
	<meta name="description" content={doc.metaDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Lareon Sense" />
	<meta property="og:locale" content={ogLocale} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:title" content={doc.metaTitle} />
	<meta property="og:description" content={doc.metaDescription} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={doc.metaTitle} />
	<meta name="twitter:description" content={doc.metaDescription} />
	<link rel="canonical" href={canonicalUrl} />
	<link rel="alternate" hreflang={lang} href={canonicalUrl} />
	<link rel="alternate" hreflang={other} href={otherUrl} />
	<link rel="alternate" hreflang="x-default" href={defaultUrl} />
</svelte:head>

<Header {lang} {t} currentLegal={docId}>
	<main id="main">
		<LegalPage {lang} {legal} {doc} />
	</main>
</Header>

<Footer {lang} {t} currentLegal={docId} />
