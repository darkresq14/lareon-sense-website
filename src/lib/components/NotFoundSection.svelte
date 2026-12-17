<script lang="ts">
	import { resolve } from '$app/paths';
	import { sectionIds } from '#lib/i18n';
	import type { Dictionary, Language } from '#lib/i18n';

	let {
		lang,
		t,
		status = 404
	}: {
		lang: Language;
		t: Dictionary;
		status?: number;
	} = $props();

	const isNotFound = $derived(status === 404);
	const eyebrow = $derived(
		isNotFound ? t.notFound.eyebrow : `${status} · ${t.notFound.errorEyebrow}`
	);
	const title = $derived(isNotFound ? t.notFound.title : t.notFound.errorTitle);
	const description = $derived(isNotFound ? t.notFound.description : t.notFound.errorDescription);
	const homeHref = $derived(resolve('/[lang]', { lang }) + '/');
	const contactHref = $derived(resolve('/[lang]', { lang }) + '/#' + sectionIds.contact);
</script>

<section class="not-found">
	<div class="container">
		<div class="card not-found__card">
			<p class="mono not-found__badge">{eyebrow}</p>
			<h1>{title}</h1>
			<p class="not-found__text">{description}</p>
			<div class="not-found__actions">
				<a class="button button--primary" href={homeHref}>{t.notFound.homeCta}</a>
				<a class="button button--secondary" href={contactHref}>{t.notFound.contactCta}</a>
			</div>
		</div>
	</div>
</section>

<style>
	.not-found {
		padding-block: var(--space-8);
	}

	.not-found__card {
		display: grid;
		justify-items: start;
		gap: var(--space-4);
		max-width: 720px;
		margin-inline: auto;
		padding: var(--space-6);
	}

	.not-found__badge {
		display: inline-flex;
		align-items: center;
		padding: 4px 12px;
		border: 1px solid var(--color-ochre);
		border-radius: var(--radius-pill);
		background: var(--tint-ochre-soft);
		color: var(--color-charcoal);
	}

	.not-found__text {
		max-width: 52ch;
		color: var(--color-olive);
	}

	.not-found__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-2);
	}

	@media (min-width: 760px) {
		.not-found {
			padding-block: var(--space-10);
		}

		.not-found__card {
			padding: var(--space-8);
		}
	}
</style>
