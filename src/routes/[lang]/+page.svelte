<script lang="ts">
	import { resolve } from '$app/paths';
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

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(data.t);
	const other = $derived<'ro' | 'en'>(lang === 'ro' ? 'en' : 'ro');

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<title>{t.meta.title}</title>
	<meta name="description" content={t.meta.description} />
	<link rel="canonical" href={resolve('/[lang]', { lang }) + '/'} />
	<link rel="alternate" hreflang={lang} href={resolve('/[lang]', { lang }) + '/'} />
	<link rel="alternate" hreflang={other} href={resolve('/[lang]', { lang: other }) + '/'} />
	<link rel="alternate" hreflang="x-default" href={resolve('/')} />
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
		<WhoWeAre {t} />
		<Faq {t} />
	</main>
</Header>

<Footer {lang} {t} />
