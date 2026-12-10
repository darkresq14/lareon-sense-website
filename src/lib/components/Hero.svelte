<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import HeroMedia from './HeroMedia.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="container hero__grid">
		<div class="hero__text">
			<h1 id="hero-title">{t.hero.title}</h1>
			<p class="lede">{t.hero.sub}</p>

			<div class="hero__actions">
				<a
					class="button button--primary"
					href={resolve('/[lang]', { lang }) + '/#' + sectionIds.contact}
				>
					{t.hero.primary}
				</a>
				<a
					class="button button--secondary"
					href={resolve('/[lang]', { lang }) + '/#' + sectionIds.contact}
				>
					{t.hero.secondary}
				</a>
			</div>

			<ul class="hero__anchors" aria-label="Fără camere · Date locale">
				<li class="anchor">
					<span class="anchor__dot" aria-hidden="true"></span>{t.hero.anchorNoCameras}
				</li>
				<li class="anchor">
					<span class="anchor__dot anchor__dot--ochre" aria-hidden="true"></span>{t.hero
						.anchorLocalData}
				</li>
			</ul>

			<p class="status">
				<span class="status__label">Status</span>
				<span class="mono">{t.hero.status}</span>
			</p>
		</div>

		<div class="hero__media">
			<HeroMedia {t} />
		</div>
	</div>
</section>

<style>
	.hero {
		padding-block: var(--space-7) var(--space-8);
	}

	.hero__grid {
		display: grid;
		gap: var(--space-6);
		align-items: center;
	}

	.hero__text {
		display: grid;
		gap: var(--space-5);
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.hero__anchors {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3) var(--space-5);
	}

	.anchor {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		letter-spacing: 0.04em;
		color: var(--color-teal);
	}

	.anchor__dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-teal);
	}

	.anchor__dot--ochre {
		background: var(--color-ochre);
	}

	.status {
		display: inline-flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-4);
		background: var(--color-sand);
		border: var(--border);
		border-radius: var(--radius-pill);
		width: fit-content;
	}

	.status__label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: var(--text-caption);
		color: var(--color-charcoal);
	}

	.status__label::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-ochre);
	}

	@media (min-width: 1000px) {
		.hero {
			padding-block: var(--space-8) var(--space-9);
		}

		.hero__grid {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: var(--space-8);
		}
	}
</style>
