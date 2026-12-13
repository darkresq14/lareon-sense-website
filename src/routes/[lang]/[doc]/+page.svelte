<script lang="ts">
	import { resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import LegalPage from '#lib/components/LegalPage.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const docId = $derived(data.docId);
	const t = $derived(data.t);
	const legal = $derived(data.legal);
	const doc = $derived(data.doc);
	const other = $derived<'ro' | 'en'>(lang === 'ro' ? 'en' : 'ro');
	const ogLocale = $derived(lang === 'ro' ? 'ro_RO' : 'en_US');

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
	<meta property="og:title" content={doc.metaTitle} />
	<meta property="og:description" content={doc.metaDescription} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={doc.metaTitle} />
	<meta name="twitter:description" content={doc.metaDescription} />
	<link rel="canonical" href={resolve('/[lang]/[doc]', { lang, doc: docId }) + '/'} />
	<link
		rel="alternate"
		hreflang={lang}
		href={resolve('/[lang]/[doc]', { lang, doc: docId }) + '/'}
	/>
	<link
		rel="alternate"
		hreflang={other}
		href={resolve('/[lang]/[doc]', { lang: other, doc: docId }) + '/'}
	/>
</svelte:head>

<Header {lang} {t} currentLegal={docId}>
	<main id="main">
		<LegalPage {lang} {legal} {doc} />
	</main>
</Header>

<Footer {lang} {t} currentLegal={docId} />
