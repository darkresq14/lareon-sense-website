<script lang="ts">
	import type { Dictionary } from '#lib/i18n';
	import Icon from './Icon.svelte';

	let { t }: { t: Dictionary } = $props();

	const icons = ['camera-free', 'target', 'peace-at-home', 'local-data'];
</script>

<section class="section why" aria-labelledby="why-title">
	<div class="container">
		<h2 id="why-title">{t.why.title}</h2>
		<p class="section__intro">{t.why.intro}</p>

		<ul class="cards">
			{#each t.why.cards as card, index (card.title)}
				<li class="card card--lift why-card">
					<Icon name={icons[index]} size={56} />
					<h3>{card.title}</h3>
					<p>{card.text}</p>
					<p class="mono why-card__proof">{card.proof}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.cards {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-7);
	}

	.why-card {
		display: grid;
		gap: var(--space-3);
		align-content: start;
		padding: var(--space-6);
	}

	.why-card p {
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.why-card p:not(.why-card__proof) {
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.why-card__proof {
		color: var(--color-teal);
		margin-top: var(--space-2);
	}

	@media (min-width: 700px) {
		.cards {
			grid-template-columns: repeat(2, 1fr);
			gap: var(--space-5);
		}
	}
</style>
