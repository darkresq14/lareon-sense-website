<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import AudienceTiles from '#lib/components/AudienceTiles.svelte';
	import FallSteps from '#lib/components/FallSteps.svelte';
	import WellnessFlow from '#lib/components/WellnessFlow.svelte';
	import WhyCards from '#lib/components/WhyCards.svelte';
	import Abroad from '#lib/components/Abroad.svelte';
	import Routes from '#lib/components/Routes.svelte';
	import WhoWeAre from '#lib/components/WhoWeAre.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import type { PageProps } from './$types';

	const SITE_ORIGIN = 'https://lareonsense.com';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(data.t);
	const other = $derived<'ro' | 'en'>(lang === 'ro' ? 'en' : 'ro');
	const ogLocale = $derived(lang === 'ro' ? 'ro_RO' : 'en_US');
	const ogLocaleAlternate = $derived(other === 'ro' ? 'ro_RO' : 'en_US');
	const canonicalUrl = $derived(`${SITE_ORIGIN}${resolve('/[lang]', { lang })}/`);
	const otherUrl = $derived(`${SITE_ORIGIN}${resolve('/[lang]', { lang: other })}/`);
	const defaultUrl = `${SITE_ORIGIN}${resolve('/[lang]', { lang: 'en' })}/`;
	const ogImage = $derived(`${SITE_ORIGIN}${asset(`og/og-${lang}.png`)}`);

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<title>{t.meta.title}</title>
	<meta name="description" content={t.meta.description} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Lareon Sense" />
	<meta property="og:locale" content={ogLocale} />
	<meta property="og:locale:alternate" content={ogLocaleAlternate} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:title" content={t.meta.title} />
	<meta property="og:description" content={t.meta.description} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={t.meta.ogImageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={t.meta.title} />
	<meta name="twitter:description" content={t.meta.description} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={t.meta.ogImageAlt} />
	<link rel="canonical" href={canonicalUrl} />
	<link rel="alternate" hreflang={lang} href={canonicalUrl} />
	<link rel="alternate" hreflang={other} href={otherUrl} />
	<link rel="alternate" hreflang="x-default" href={defaultUrl} />
</svelte:head>

<Header {lang} {t}>
	<main id="main">
		<Hero {lang} {t} />
		<AudienceTiles {lang} {t} />
		<FallSteps {t} />
		<WellnessFlow {t} />
		<WhyCards {t} />
		<Abroad {t} />
		<Routes {lang} {t} />
		<WhoWeAre {lang} {t} />
		<Faq {t} />
	</main>
</Header>

<Footer {lang} {t} />
