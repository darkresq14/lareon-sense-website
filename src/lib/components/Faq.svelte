<script lang="ts">
	import type { Dictionary } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();

	let open = $state<number | null>(0);
</script>

<section class="section faq" id={sectionIds.faq} aria-labelledby="faq-title">
	<div class="container faq__grid">
		<h2 id="faq-title">{t.faq.title}</h2>

		<ul class="faq__list">
			{#each t.faq.items as item, index (item.q)}
				{@const openIndex = open === index}
				<li class="faq__item">
					<h3 class="faq__heading">
						<button
							type="button"
							class="faq__button"
							id="faq-button-{index}"
							aria-expanded={openIndex}
							aria-controls="faq-panel-{index}"
							onclick={() => (open = openIndex ? null : index)}
						>
							<span>{item.q}</span>
							<svg
								class="faq__chevron"
								class:faq__chevron--open={openIndex}
								viewBox="0 0 20 20"
								width="20"
								height="20"
								aria-hidden="true"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M5 8l5 5 5-5" />
							</svg>
						</button>
					</h3>
					<div
						class="faq__panel"
						id="faq-panel-{index}"
						role="region"
						aria-labelledby="faq-button-{index}"
						hidden={!openIndex}
					>
						<p class="faq__text">{item.a}</p>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.faq__grid {
		display: grid;
		gap: var(--space-6);
	}

	.faq__list {
		display: grid;
		border-top: var(--border);
	}

	.faq__item {
		border-bottom: var(--border);
	}

	.faq__heading {
		margin: 0;
	}

	.faq__button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		width: 100%;
		min-height: var(--touch-target);
		padding: var(--space-4) 0;
		background: none;
		border: 0;
		text-align: left;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.125rem;
		line-height: 1.4;
		color: var(--color-teal);
		cursor: pointer;
	}

	.faq__chevron {
		flex: none;
		color: var(--color-teal);
		transition: transform var(--lift-duration) ease;
	}

	.faq__chevron--open {
		transform: rotate(180deg);
	}

	.faq__panel {
		padding: 0 0 var(--space-5);
		max-width: 55ch;
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.faq__panel p {
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	@media (prefers-reduced-motion: reduce) {
		.faq__chevron {
			transition: none;
		}
	}

	@media (min-width: 900px) {
		.faq__grid {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			gap: var(--space-8);
			align-items: start;
		}
	}
</style>
