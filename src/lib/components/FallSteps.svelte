<script lang="ts">
	import type { Dictionary } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();
</script>

<section class="section fall" id={sectionIds.how} aria-labelledby="fall-title">
	<div class="container">
		<h2 id="fall-title">{t.fall.title}</h2>
		<p class="section__intro">{t.fall.intro}</p>

		<ol class="steps">
			{#each t.fall.steps as step, index (step.title)}
				<li class="step">
					<span class="step__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
					<h3 class="step__title">{step.title}</h3>
					<p class="step__text">{step.text}</p>
				</li>
			{/each}
		</ol>

		<div class="fall__notes">
			<p class="fall__note">
				<span>{t.fall.closingTitle}</span>
				<span class="fall__note-text">{t.fall.closingText}</span>
			</p>
			<p class="mono fall__target">{t.fall.nonMedicalNote}</p>
		</div>
	</div>
</section>

<style>
	.fall h2,
	.fall .section__intro {
		text-align: center;
		margin-inline: auto;
	}

	.steps {
		display: grid;
		gap: var(--space-6);
		margin-top: var(--space-7);
		counter-reset: step;
	}

	.step {
		display: grid;
		gap: var(--space-2);
		align-content: start;
		justify-items: center;
		text-align: center;
		padding-top: var(--space-4);
		border-top: 2px solid var(--color-teal);
	}

	.step__number {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 1.25rem;
		line-height: 1.2;
		color: var(--color-terracotta);
	}

	.step__title {
		font-size: 1.25rem;
		line-height: 1.3;
	}

	.step__text {
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.fall__notes {
		display: grid;
		gap: var(--space-3);
		margin-top: var(--space-7);
		padding: var(--space-5) var(--space-6);
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: var(--radius-card);
		text-align: center;
		justify-items: center;
	}

	.fall__note {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-2);
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		line-height: 1.35;
		color: var(--color-teal);
	}

	.fall__note-text {
		font-family: var(--font-body);
		font-weight: 400;
		font-size: var(--text-caption);
		line-height: 1.6;
		color: var(--color-charcoal);
	}

	@media (min-width: 700px) {
		.steps {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (min-width: 1000px) {
		.steps {
			grid-template-columns: repeat(4, 1fr);
			gap: var(--space-7);
		}
	}
</style>
