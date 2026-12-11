<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Dictionary, Language } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';
	import Floorplan3D from './Floorplan3D.svelte';

	let { lang, t }: { lang: Language; t: Dictionary } = $props();
</script>

<section class="tiles" aria-label="{t.tiles.homeTitle} · {t.tiles.careTitle}">
	<div class="tile tile--home">
		<a class="tile__body-link" href={resolve('/[lang]', { lang }) + '/#' + sectionIds.home}>
			<div class="tile__body">
				<h2>{t.tiles.homeTitle}</h2>
				<p>{t.tiles.homeText}</p>
				<span class="tile__more">{t.tiles.homeLink}</span>
			</div>
		</a>
		<div class="tile__media">
			<Floorplan3D variant="home" {t} />
		</div>
	</div>

	<div class="tile tile--care">
		<a class="tile__body-link" href={resolve('/[lang]', { lang }) + '/#' + sectionIds.care}>
			<div class="tile__body">
				<h2>{t.tiles.careTitle}</h2>
				<p>{t.tiles.careText}</p>
				<span class="tile__more">{t.tiles.careLink}</span>
			</div>
		</a>
		<div class="tile__media">
			<Floorplan3D variant="care" {t} />
		</div>
	</div>
</section>

<style>
	.tiles {
		display: grid;
		border-top: var(--border);
		border-bottom: var(--border);
	}

	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-6) var(--gutter);
	}

	.tile--home {
		border-bottom: var(--border);
	}

	.tile__media {
		margin-top: auto;
		padding-inline: var(--space-1);
	}

	.tile__body-link {
		display: block;
		padding: var(--space-3);
		margin: calc(-1 * var(--space-3));
		border-radius: var(--radius-control);
		color: inherit;
		text-decoration: none;
		transition: background-color var(--lift-duration) ease;
	}

	.tile__body-link:hover {
		background: var(--color-alabaster);
	}

	.tile__body-link:focus-visible {
		outline: var(--focus-ring);
		outline-offset: 2px;
	}

	.tile__body {
		display: grid;
		gap: var(--space-3);
		max-width: 48ch;
		margin-inline: auto;
		text-align: center;
		justify-items: center;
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
		margin-inline: auto;
	}

	@media (min-width: 900px) {
		.tiles {
			grid-template-columns: 1fr 1fr;
		}

		.tile--home {
			border-bottom: 0;
			border-right: var(--border);
		}

		.tile {
			padding: var(--space-7) var(--space-7);
		}
	}
</style>
