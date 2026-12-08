<script lang="ts">
	import type { Dictionary } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();
</script>

<section class="section section--sand abroad" aria-labelledby="abroad-title">
	<div class="container abroad__grid">
		<div>
			<h2 id="abroad-title">{t.abroad.title}</h2>
			<p class="section__intro">{t.abroad.text}</p>
		</div>

		<div class="abroad__points">
			<dl class="points">
				{#each t.abroad.points as point (point.label)}
					<div class="point">
						<dt class="mono">{point.label}</dt>
						<dd>{point.text}</dd>
					</div>
				{/each}
			</dl>
			<p class="abroad__internet">
				{t.abroad.internet}
			</p>
		</div>
	</div>
</section>

<style>
	.abroad__grid {
		display: grid;
		gap: var(--space-6);
	}

	.abroad__points {
		display: grid;
		gap: var(--space-5);
	}

	.points {
		display: grid;
		gap: var(--space-4);
	}

	.point {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-4) var(--space-5);
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-card);
	}

	.point dd {
		margin: 0;
		color: var(--color-charcoal);
	}

	.abroad__internet {
		display: grid;
		grid-template-columns: 12px 1fr;
		gap: var(--space-3);
		align-items: start;
		padding: var(--space-4) var(--space-5);
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-card);
		font-weight: 500;
	}

	.abroad__internet::before {
		content: '';
		width: 12px;
		height: 12px;
		margin-top: 9px;
		border-radius: 50%;
		background: var(--color-ochre);
	}

	@media (min-width: 900px) {
		.abroad__grid {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: var(--space-9);
			align-items: start;
		}
	}
</style>
