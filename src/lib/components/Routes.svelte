<script lang="ts">
	import type { AssetPath } from '$app/types';
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();
	const contactHref = $derived(resolve('/[lang]', { lang }) + '/#' + sectionIds.contact);
</script>

<section class="section routes" aria-label="{t.routes.homeTitle} · {t.routes.careTitle}">
	<div class="container">
		<div class="routes__grid">
			<article
				id={sectionIds.home}
				class="card card--lift route"
				aria-labelledby="route-home-title"
			>
				<div class="route__header">
					<h2 class="route__title" id="route-home-title">{t.routes.homeTitle}</h2>
					<span class="route__rule" aria-hidden="true"></span>
					<p class="route__subtitle">{t.routes.homeSubtitle}</p>
				</div>

				<dl class="route__list">
					{#each t.routes.homeItems as item (item.label)}
						<div class="route__item">
							<dt>{item.label}</dt>
							<dd>{item.text}</dd>
						</div>
					{/each}
				</dl>

				<div class="route__photos">
					{#each t.routes.homeMedia as media (media.image)}
						<figure class="route-media-card">
							<div class="route-media-card__frame">
								<img
									src={asset(media.image as AssetPath)}
									alt={media.alt}
									width="960"
									height="720"
									loading="lazy"
									decoding="async"
								/>
							</div>
							<figcaption class="route-media-card__caption">{media.caption}</figcaption>
						</figure>
					{/each}
				</div>

				<div class="route__footer">
					<ul class="route__packages">
						{#each t.routes.homePackages as pkg (pkg)}
							<li class="package-pill">{pkg}</li>
						{/each}
					</ul>
					{#if t.routes.homePackagesNote}
						<p class="route__packages-note">{t.routes.homePackagesNote}</p>
					{/if}
					<a class="button button--primary" href={contactHref}>{t.routes.homeCta}</a>
				</div>
			</article>

			<article
				id={sectionIds.care}
				class="card card--lift route"
				aria-labelledby="route-care-title"
			>
				<div class="route__header">
					<h2 class="route__title" id="route-care-title">{t.routes.careTitle}</h2>
					<span class="route__rule route__rule--ochre" aria-hidden="true"></span>
					<p class="route__subtitle">{t.routes.careSubtitle}</p>
				</div>

				<dl class="route__list">
					{#each t.routes.careItems as item (item.label)}
						<div class="route__item">
							<dt>{item.label}</dt>
							<dd>{item.text}</dd>
						</div>
					{/each}
				</dl>

				<div class="route__photo-single">
					<figure class="route-media-card route-media-card--wide">
						<div class="route-media-card__frame route-media-card__frame--wide">
							<img
								src={asset(t.routes.careMedia.image as AssetPath)}
								alt={t.routes.careMedia.alt}
								width="1280"
								height="720"
								loading="lazy"
								decoding="async"
							/>
						</div>
						<figcaption class="route-media-card__caption">
							{t.routes.careMedia.caption}
						</figcaption>
					</figure>
				</div>

				<div class="route__footer">
					<ul class="route__packages">
						{#each t.routes.carePackages as pkg (pkg)}
							<li class="package-pill">{pkg}</li>
						{/each}
					</ul>
					<a class="button button--secondary" href={contactHref}>{t.routes.careCta}</a>
				</div>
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
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-6);
		scroll-margin-top: var(--space-5);
	}

	.route__header {
		display: grid;
		gap: var(--space-3);
		padding-bottom: var(--space-4);
		border-bottom: var(--border);
	}

	.route__title {
		font-size: var(--text-h3);
	}

	.route__rule {
		display: block;
		width: 40px;
		height: 3px;
		border-radius: var(--radius-pill);
		background: var(--color-teal);
	}

	.route__rule--ochre {
		background: var(--color-ochre);
	}

	.route__subtitle {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.0625rem;
		line-height: 1.48;
		color: var(--color-charcoal);
		text-align: left;
		hyphens: none;
	}

	.route__list {
		display: grid;
		gap: var(--space-4);
	}

	.route__item dt {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: var(--text-caption);
		line-height: 1.4;
		color: var(--color-teal);
	}

	.route__item dd {
		margin: var(--space-1) 0 0;
		font-size: var(--text-caption);
		color: var(--color-olive);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.route__photos {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-3);
		align-items: stretch;
	}

	.route-media-card {
		background: var(--color-cream);
		border: var(--border);
		border-radius: var(--radius-control);
		overflow: hidden;
		display: grid;
		grid-template-rows: auto 1fr;
	}

	.route-media-card__frame {
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: var(--color-sand);
	}

	.route-media-card__frame--wide {
		aspect-ratio: 16 / 9;
	}

	.route-media-card__frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.route-media-card__caption {
		padding: 12px 14px;
		background: var(--color-alabaster);
		border-top: var(--border);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: var(--text-caption);
		line-height: 1.45;
		color: var(--color-olive);
	}

	.route__footer {
		margin-top: auto;
		display: grid;
		gap: var(--space-4);
		justify-items: start;
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.route__packages {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.route__packages-note {
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--color-olive);
		max-width: 48ch;
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.package-pill {
		padding: 6px 12px;
		background: var(--color-sand);
		border: var(--border);
		border-radius: var(--radius-pill);
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 0.875rem;
		line-height: 1.3;
		color: var(--color-charcoal);
	}

	@media (min-width: 520px) {
		.route__photos {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (min-width: 900px) {
		.routes__grid {
			grid-template-columns: 1fr 1fr;
			column-gap: var(--space-6);
			row-gap: var(--space-5);
		}

		.route {
			display: grid;
			grid-template-rows: subgrid;
			grid-row: span 4;
			padding: var(--space-7);
		}

		.route__header,
		.route__list {
			align-content: start;
		}

		.route__photos,
		.route__photo-single {
			align-self: end;
		}

		.route__footer {
			margin-top: 0;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--space-4);
		}

		.route__footer .button {
			margin-top: auto;
		}
	}
</style>
