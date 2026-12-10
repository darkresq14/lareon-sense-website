<script lang="ts">
	import type { Dictionary } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();
</script>

<section
	class="section section--sand wellness"
	id={sectionIds.wellness}
	aria-labelledby="wellness-title"
>
	<div class="container">
		<h2 id="wellness-title">{t.wellness.title}</h2>
		<p class="section__intro">{t.wellness.intro}</p>

		<div class="wellness__grid">
			<ol class="wellness__steps">
				{#each t.wellness.steps as step, index (step.title)}
					<li class="wellness__step">
						<span class="wellness__number" aria-hidden="true">
							{String(index + 1).padStart(2, '0')}
						</span>
						<div class="wellness__step-body">
							<h3 class="wellness__step-title">{step.title}</h3>
							<p class="wellness__step-text">{step.text}</p>
						</div>
					</li>
				{/each}
			</ol>

			<aside class="card mockup" aria-label={t.wellness.mockup.title}>
				<div class="mockup__top">
					<span class="mono mockup__eyebrow">{t.wellness.mockup.eyebrow}</span>
					<span class="mono mockup__badge">{t.wellness.mockup.residentBadge}</span>
				</div>

				<div class="mockup__residents" aria-hidden="true">
					<span class="resident-pill resident-pill--muted">
						<span class="dot dot--teal"></span>
						{t.wellness.mockup.residentA}
					</span>
					<span class="resident-pill resident-pill--active">
						<span class="dot dot--ochre"></span>
						{t.wellness.mockup.residentB}
					</span>
				</div>

				<h3 class="mockup__title">{t.wellness.mockup.title}</h3>

				<ul class="mockup__metrics">
					{#each t.wellness.mockup.metrics as metric (metric.label)}
						<li class="mockup__metric">
							<div class="mockup__metric-line">
								<span class="dot dot--{metric.tone}" aria-hidden="true"></span>
								<p>
									<strong>{metric.label}:</strong>
									{metric.text}
								</p>
							</div>

							{#if metric === t.wellness.mockup.metrics[0]}
								<div class="sparkline" aria-hidden="true">
									<svg viewBox="0 0 220 34" width="220" height="34">
										<defs>
											<linearGradient id="gait-grad" x1="0" y1="0" x2="1" y2="0">
												<stop offset="0" stop-color="#235D63" />
												<stop offset="0.65" stop-color="#D39B38" />
												<stop offset="1" stop-color="#B84A39" />
											</linearGradient>
										</defs>
										<path
											d="M4 9 C 42 10, 68 8, 96 14 C 126 20, 158 22, 214 28"
											fill="none"
											stroke="url(#gait-grad)"
											stroke-width="3"
											stroke-linecap="round"
										/>
										<circle cx="214" cy="28" r="4" fill="#B84A39" />
									</svg>
								</div>
							{:else if metric === t.wellness.mockup.metrics[2]}
								<div class="activity-bar" aria-hidden="true">
									<div class="activity-bar__track">
										{#each t.wellness.mockup.activityStates as state (state.label)}
											<span
												class="activity-bar__seg activity-bar__seg--{state.kind}"
												style="width: {state.pct}%"
											></span>
										{/each}
									</div>
									<ul class="activity-bar__legend">
										{#each t.wellness.mockup.activityStates as state (state.label)}
											<li class="activity-bar__item">
												<span class="legend-dot legend-dot--{state.kind}"></span>
												<span>{state.label}</span>
											</li>
										{/each}
									</ul>
								</div>
							{/if}
						</li>
					{/each}
				</ul>

				<div class="mockup__rec">
					<p>
						<strong>{t.wellness.mockup.recommendationLabel}:</strong>
						{t.wellness.mockup.recommendationText}
					</p>
				</div>

				<p class="mono mockup__footer">{t.wellness.mockup.footerNote}</p>
			</aside>
		</div>
	</div>
</section>

<style>
	.wellness__grid {
		display: grid;
		gap: var(--space-7);
		margin-top: var(--space-7);
		align-items: start;
	}

	.wellness__steps {
		display: grid;
		gap: var(--space-5);
	}

	.wellness__step {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-4);
		align-items: start;
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.wellness__step:first-child {
		border-top: 2px solid var(--color-teal);
	}

	.wellness__number {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 1.25rem;
		line-height: 1.3;
		color: var(--color-teal);
	}

	.wellness__step-body {
		display: grid;
		gap: var(--space-2);
	}

	.wellness__step-title {
		font-size: 1.25rem;
		line-height: 1.3;
	}

	.wellness__step-text {
		color: var(--color-olive);
		font-size: var(--text-caption);
	}

	.mockup {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-6);
		box-shadow: 0 12px 28px rgba(27, 36, 34, 0.06);
	}

	.mockup__top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.mockup__eyebrow {
		color: var(--color-teal);
	}

	.mockup__badge {
		padding: 3px 10px;
		background: var(--color-sand);
		border: var(--border);
		border-radius: var(--radius-pill);
		font-size: 0.75rem;
		color: var(--color-charcoal);
	}

	.mockup__residents {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.resident-pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 6px 12px;
		border-radius: var(--radius-pill);
		border: var(--border);
		font-size: 0.875rem;
		font-weight: 500;
	}

	.resident-pill--muted {
		background: var(--color-cream);
		color: var(--color-olive);
	}

	.resident-pill--active {
		background: var(--color-sand);
		border-color: var(--color-ochre);
		color: var(--color-charcoal);
		font-weight: 700;
	}

	.mockup__title {
		font-size: 1.25rem;
		line-height: 1.3;
	}

	.mockup__metrics {
		display: grid;
		gap: var(--space-4);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.mockup__metric {
		display: grid;
		gap: var(--space-2);
	}

	.mockup__metric-line {
		display: grid;
		grid-template-columns: 10px 1fr;
		gap: var(--space-3);
		align-items: start;
		font-size: var(--text-caption);
		color: var(--color-charcoal);
	}

	.mockup__metric-line .dot {
		margin-top: 8px;
	}

	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex: none;
	}

	.dot--teal {
		background: var(--color-teal);
	}

	.dot--ochre {
		background: var(--color-ochre);
	}

	.dot--terracotta {
		background: var(--color-terracotta);
	}

	.sparkline {
		padding-left: 22px;
	}

	.sparkline svg {
		width: 100%;
		max-width: 220px;
		height: auto;
	}

	.activity-bar {
		display: grid;
		gap: var(--space-2);
		padding-left: 22px;
	}

	.activity-bar__track {
		display: flex;
		gap: 3px;
		height: 10px;
	}

	.activity-bar__seg {
		display: block;
		height: 100%;
		border-radius: var(--radius-pill);
	}

	.activity-bar__seg--active {
		background: var(--color-teal);
	}

	.activity-bar__seg--rest {
		background: var(--color-ochre);
	}

	.activity-bar__seg--still {
		background: var(--color-sage);
	}

	.activity-bar__seg--away {
		background: var(--color-divider);
	}

	.activity-bar__legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		font-size: 0.875rem;
		color: var(--color-olive);
	}

	.activity-bar__item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.legend-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.legend-dot--active {
		background: var(--color-teal);
	}

	.legend-dot--rest {
		background: var(--color-ochre);
	}

	.legend-dot--still {
		background: var(--color-sage);
	}

	.legend-dot--away {
		background: var(--color-divider);
	}

	.mockup__rec {
		padding: var(--space-4);
		background: var(--color-sand);
		border: var(--border);
		border-left: 4px solid var(--color-ochre);
		border-radius: var(--radius-control);
		font-size: var(--text-caption);
		color: var(--color-charcoal);
	}

	.mockup__footer {
		font-size: 0.875rem;
		color: var(--color-olive);
	}

	@media (min-width: 960px) {
		.wellness__grid {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			gap: var(--space-8);
		}

		.mockup {
			position: sticky;
			top: calc(var(--header-height-desktop) + 24px);
		}
	}
</style>
