<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import PhotoPlaceholder from './PhotoPlaceholder.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();
	const contactHref = $derived(resolve('/[lang]', { lang }) + '/#' + sectionIds.contact);
</script>

<section class="section routes" aria-label="{t.routes.homeTitle} · {t.routes.careTitle}">
	<div class="container">
		<div class="routes__grid">
			<article
				id={sectionIds.contact}
				class="card card--lift route"
				aria-labelledby="route-home-title"
			>
				<h2 class="route__title" id="route-home-title">{t.routes.homeTitle}</h2>
				<dl class="route__list">
					{#each t.routes.homeItems as item (item.label)}
						<div class="route__item">
							<dt>{item.label}</dt>
							<dd>{item.text}</dd>
						</div>
					{/each}
				</dl>
				<div class="route__photos">
					{#each t.routes.homePhotos as label (label)}
						<PhotoPlaceholder {label} ratio="4 / 3" compact />
					{/each}
				</div>
				<div class="route__photos">
					<PhotoPlaceholder label={t.routes.carePhoto} ratio="16 / 9" compact />
				</div>
				<a class="button button--secondary" href={contactHref}>{t.routes.cta}</a>
			</article>

			<article
				id={sectionIds.contact}
				class="card card--lift route"
				aria-labelledby="route-care-title"
			>
				<h2 class="route__title" id="route-care-title">{t.routes.careTitle}</h2>
				<dl class="route__list">
					{#each t.routes.careItems as item (item.label)}
						<div class="route__item">
							<dt>{item.label}</dt>
							<dd>{item.text}</dd>
						</div>
					{/each}
				</dl>
				<div class="route__photos">
					<PhotoPlaceholder label={t.routes.carePhoto} ratio="16 / 9" compact />
				</div>
				<a class="button button--secondary" href={contactHref}>{t.routes.cta}</a>
			</article>
		</div>
	</div>
</section>

<style>
	.routes__grid {
		display: grid;
		gap: var(--space-5);
	}

	.route {
		display: grid;
		gap: var(--space-5);
		align-content: start;
		padding: var(--space-6);
		scroll-margin-top: var(--space-5);
	}

	.route__title {
		font-size: var(--text-h3);
	}

	.route__list {
		display: grid;
		gap: var(--space-4);
	}

	.route__item dt {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-olive);
	}

	.route__item dd {
		margin: var(--space-1) 0 0;
		font-size: var(--text-caption);
	}

	.route__photos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
	}

	.route .button {
		justify-self: start;
	}

	@media (min-width: 900px) {
		.routes__grid {
			grid-template-columns: 1fr 1fr;
			gap: var(--space-6);
		}

		.route {
			padding: var(--space-7);
		}
	}
</style>
