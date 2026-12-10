<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import PhotoPlaceholder from './PhotoPlaceholder.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();
</script>

<section class="tiles" aria-label="{t.tiles.homeTitle} · {t.tiles.careTitle}">
	<div class="tile tile--home" id={sectionIds.home}>
		<a class="tile__link" href={resolve('/[lang]', { lang }) + '/#' + sectionIds.home}>
			<div class="tile__media">
				<PhotoPlaceholder label={t.tiles.homePhoto} ratio="16 / 11" />
			</div>
			<div class="tile__body">
				<h2>{t.tiles.homeTitle}</h2>
				<p>{t.tiles.homeText}</p>
				<span class="tile__more">{t.tiles.homeLink}</span>
			</div>
		</a>
	</div>

	<div class="tile tile--care" id={sectionIds.care}>
		<a class="tile__link" href={resolve('/[lang]', { lang }) + '/#' + sectionIds.care}>
			<div class="tile__media">
				<PhotoPlaceholder label={t.tiles.carePhoto} ratio="16 / 11" />
			</div>
			<div class="tile__body">
				<h2>{t.tiles.careTitle}</h2>
				<p>{t.tiles.careText}</p>
				<span class="tile__more">{t.tiles.careLink}</span>
			</div>
		</a>
	</div>
</section>

<style>
	.tiles {
		display: grid;
		border-top: var(--border);
		border-bottom: var(--border);
	}

	.tile__link {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-6) var(--gutter);
		color: inherit;
		text-decoration: none;
		transition: background-color var(--lift-duration) ease;
	}

	.tile--home {
		border-bottom: var(--border);
	}

	.tile__link:hover {
		background: var(--color-alabaster);
	}

	.tile__link:focus-visible {
		outline-offset: -4px;
	}

	.tile__media {
		padding-inline: var(--space-2);
	}

	.tile__body {
		display: grid;
		gap: var(--space-3);
		max-width: 48ch;
	}

	.tile__body p {
		color: var(--color-olive);
	}

	.tile__more {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-display);
		font-weight: 700;
		color: var(--color-teal);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		width: fit-content;
	}

	@media (min-width: 900px) {
		.tiles {
			grid-template-columns: 1fr 1fr;
		}

		.tile--home {
			border-bottom: 0;
			border-right: var(--border);
		}

		.tile__link {
			padding: var(--space-7) var(--space-7);
		}
	}
</style>
