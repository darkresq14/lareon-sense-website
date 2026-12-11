<script lang="ts">
	import type { Dictionary } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();
</script>

<section class="section section--sand abroad" aria-labelledby="abroad-title">
	<div class="container abroad__grid">
		<div>
			<h2 id="abroad-title">{t.abroad.title}</h2>
			<p class="abroad__subtitle">{t.abroad.subtitle}</p>
			<p class="section__intro">{t.abroad.text}</p>
		</div>

		<ul class="abroad__cards">
			{#each t.abroad.cards as card (card.title)}
				<li class="card abroad-card">
					<div class="abroad-card__head">
						<span class="abroad-card__dot abroad-card__dot--{card.tone}" aria-hidden="true"></span>
						<h3>{card.title}</h3>
					</div>
					<p>{card.text}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.abroad__grid {
		display: grid;
		gap: var(--space-6);
	}

	.abroad__subtitle {
		margin-top: var(--space-4);
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		line-height: 1.3;
		color: var(--color-charcoal);
	}

	.abroad__cards {
		display: grid;
		gap: var(--space-4);
	}

	.abroad-card {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-5);
	}

	.abroad-card__head {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.abroad-card__head h3 {
		font-size: 1.125rem;
		line-height: 1.35;
	}

	.abroad-card__dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex: none;
	}

	.abroad-card__dot--moss {
		background: var(--color-moss);
	}

	.abroad-card__dot--terracotta {
		background: var(--color-terracotta);
	}

	.abroad-card__dot--ochre {
		background: var(--color-ochre);
	}

	.abroad-card p {
		padding-left: 22px;
		color: var(--color-olive);
		font-size: var(--text-caption);
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	@media (min-width: 900px) {
		.abroad__grid {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: var(--space-9);
			align-items: start;
		}
	}
</style>
