<script lang="ts">
	import { resolve } from '$app/paths';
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
					href={resolve('/[lang]', { lang }) + '/#' + sectionIds.home}
				>
					{t.hero.primary}
				</a>
				<a
					class="button button--secondary"
					href={resolve('/[lang]', { lang }) + '/#' + sectionIds.care}
				>
					{t.hero.secondary}
				</a>
			</div>

			<ul class="hero__tags" aria-label={t.hero.tagsLabel}>
				{#each t.hero.tags as tag, index (tag)}
					<li class="hero__tag">
						<span
							class="tag__dot"
							class:tag__dot--ochre={index === t.hero.tags.length - 1}
							aria-hidden="true"
						></span>
						<span>{tag}</span>
					</li>
				{/each}
			</ul>
		</div>

		<div class="hero__media">
			<HeroMedia {t} />
		</div>
	</div>
</section>

<style>
	.hero {
		padding-block: var(--space-5) var(--space-7);
	}

	.hero__grid {
		display: grid;
		gap: var(--space-5);
		align-items: center;
	}

	.hero__text {
		display: grid;
		gap: var(--space-4);
	}

	.hero__text h1 {
		font-size: clamp(1.875rem, 1.25rem + 2.5vw, 2.75rem);
		line-height: 1.14;
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.hero__tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.hero__tag {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 6px 12px;
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-pill);
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		line-height: 1.35;
		color: var(--color-teal);
	}

	.tag__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-teal);
		flex: none;
	}

	.tag__dot--ochre {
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

		.hero__text {
			gap: var(--space-5);
		}
	}
</style>
