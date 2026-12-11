<script lang="ts">
	import type { Dictionary, WellnessProfile } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();

	let selectedId = $state<'a' | 'b'>('b');
	const uid = $props.id();

	const profile = $derived<WellnessProfile>(
		t.wellness.mockup.profiles.find((p) => p.id === selectedId) ?? t.wellness.mockup.profiles[0]
	);

	// Semi-circle gauge geometry (radius 84, center 110,104)
	const gaugeR = 84;
	const gaugeArcLen = Math.PI * gaugeR;
	const gaugeDashOffset = $derived(gaugeArcLen * (1 - profile.score / 100));
	const gaugeTheta = $derived(Math.PI * (profile.score / 100));
	const gaugeKnobX = $derived(110 - gaugeR * Math.cos(gaugeTheta));
	const gaugeKnobY = $derived(104 - gaugeR * Math.sin(gaugeTheta));

	// Gait chart mapping (SVG 220 x 84, plot area x: 10..210, y: 12..62)
	const gaitMin = 0.68;
	const gaitMax = 1.0;

	function mapGaitX(index: number, count: number): number {
		if (count <= 1) return 110;
		return 12 + (index / (count - 1)) * 196;
	}

	function mapGaitY(value: number): number {
		const clamped = Math.max(gaitMin, Math.min(gaitMax, value));
		const ratio = (clamped - gaitMin) / (gaitMax - gaitMin);
		return 60 - ratio * 46;
	}

	const gaitCoords = $derived(
		profile.gait.points.map((v, i, arr) => ({
			x: mapGaitX(i, arr.length),
			y: mapGaitY(v)
		}))
	);

	const gaitLinePath = $derived(
		gaitCoords
			.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
			.join(' ')
	);

	const gaitAreaPath = $derived(
		gaitCoords.length > 0
			? `${gaitLinePath} L ${gaitCoords[gaitCoords.length - 1].x.toFixed(1)} 64 L ${gaitCoords[0].x.toFixed(1)} 64 Z`
			: ''
	);

	const gaitBaseY = $derived(mapGaitY(profile.gait.baselineValue));

	// Night bars mapping (SVG 220 x 84, 7 bars, y: 14..64)
	const nightMaxCount = 5;
	const nightBaseY = $derived(64 - (profile.night.baselineCount / nightMaxCount) * 48);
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

			<aside class="card mockup" aria-label={profile.title}>
				<div class="mockup__top">
					<span class="mono mockup__eyebrow">{t.wellness.mockup.eyebrow}</span>
					<div class="mockup__badges">
						<span class="mono mockup__badge">{t.wellness.mockup.residentBadge}</span>
						<span class="mono mockup__badge mockup__badge--muted">
							{t.wellness.mockup.periodBadge}
						</span>
					</div>
				</div>

				<div class="mockup__residents" role="group" aria-label={t.wellness.mockup.eyebrow}>
					{#each t.wellness.mockup.profiles as item (item.id)}
						<button
							type="button"
							class="resident-pill"
							class:resident-pill--active={item.id === profile.id}
							class:resident-pill--watch={item.id === profile.id && item.tone === 'ochre'}
							class:resident-pill--calm={item.id === profile.id && item.tone === 'moss'}
							aria-pressed={item.id === profile.id}
							onclick={() => (selectedId = item.id)}
						>
							<span class="dot dot--{item.tone}" aria-hidden="true"></span>
							<span>{item.tabLabel}</span>
						</button>
					{/each}
				</div>

				<div class="gauge-panel" aria-live="polite" aria-atomic="true">
					<div class="gauge-wrap">
						<svg
							class="gauge-svg"
							viewBox="0 0 220 122"
							width="220"
							height="122"
							aria-hidden="true"
						>
							<!-- Soft inner guide arc -->
							<path
								d="M 40 104 A 70 70 0 0 1 180 104"
								fill="none"
								stroke="var(--color-divider)"
								stroke-width="1.5"
								stroke-dasharray="3 5"
							/>
							<!-- Track arc -->
							<path
								d="M 26 104 A 84 84 0 0 1 194 104"
								fill="none"
								stroke="var(--color-sand)"
								stroke-width="16"
								stroke-linecap="round"
							/>
							<!-- Active score arc -->
							<path
								class="gauge-arc"
								d="M 26 104 A 84 84 0 0 1 194 104"
								fill="none"
								stroke={profile.tone === 'ochre' ? 'var(--color-ochre)' : 'var(--color-moss)'}
								stroke-width="16"
								stroke-linecap="round"
								stroke-dasharray={gaugeArcLen}
								stroke-dashoffset={gaugeDashOffset}
							/>
							<!-- Endpoint indicator -->
							<circle
								cx={gaugeKnobX}
								cy={gaugeKnobY}
								r="6"
								fill="var(--color-alabaster)"
								stroke={profile.tone === 'ochre' ? 'var(--color-terracotta)' : 'var(--color-teal)'}
								stroke-width="3"
							/>
							<!-- Scale ticks -->
							<text x="16" y="119" class="gauge-tick">0</text>
							<text x="103" y="14" class="gauge-tick">50</text>
							<text x="188" y="119" class="gauge-tick">100</text>
						</svg>
						<div class="gauge-center">
							<div class="gauge-score">
								<span class="gauge-score__num">{profile.score}</span>
								<span class="gauge-score__den">/100</span>
							</div>
							<span class="gauge-label">{profile.scoreLabel}</span>
						</div>
					</div>

					<div class="gauge-summary">
						<div class="gauge-summary__pills">
							<span class="status-chip status-chip--{profile.tone}">
								<span class="dot dot--{profile.tone}" aria-hidden="true"></span>
								{profile.statusLabel}
							</span>
							<span class="mono delta-tag">{profile.deltaLabel}</span>
						</div>
						<p class="gauge-summary__text">{profile.summary}</p>
					</div>
				</div>

				<div class="plots-grid">
					<div class="plot-card">
						<div class="plot-card__head">
							<span class="plot-card__title">{profile.gait.title}</span>
							<span class="mono delta-pill delta-pill--{profile.gait.deltaTone}">
								{profile.gait.delta}
							</span>
						</div>
						<div class="plot-card__kpi">
							<span class="kpi-value">{profile.gait.value}</span>
							<span class="kpi-unit">{profile.gait.unit}</span>
						</div>
						<svg class="plot-svg" viewBox="0 0 220 84" width="220" height="84" aria-hidden="true">
							<defs>
								<linearGradient id="{uid}-gait-area" x1="0" y1="0" x2="0" y2="1">
									<stop
										offset="0"
										stop-color={profile.gait.deltaTone === 'terracotta'
											? 'var(--color-ochre)'
											: 'var(--color-moss)'}
										stop-opacity="0.22"
									/>
									<stop
										offset="1"
										stop-color={profile.gait.deltaTone === 'terracotta'
											? 'var(--color-ochre)'
											: 'var(--color-moss)'}
										stop-opacity="0.02"
									/>
								</linearGradient>
							</defs>
							<!-- Baseline dashed guide -->
							<line
								x1="10"
								y1={gaitBaseY}
								x2="210"
								y2={gaitBaseY}
								stroke="var(--color-divider)"
								stroke-width="1.5"
								stroke-dasharray="4 4"
							/>
							<text x="210" y={gaitBaseY - 4} text-anchor="end" class="plot-axis-label">
								{profile.gait.baselineLabel}
							</text>
							<!-- Area + line -->
							<path d={gaitAreaPath} fill="url(#{uid}-gait-area)" />
							<path
								d={gaitLinePath}
								fill="none"
								stroke={profile.gait.deltaTone === 'terracotta'
									? 'var(--color-terracotta)'
									: 'var(--color-moss)'}
								stroke-width="2.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							{#each gaitCoords as pt, idx (idx)}
								<circle
									cx={pt.x}
									cy={pt.y}
									r={idx === gaitCoords.length - 1 ? 4.2 : 2.2}
									fill={idx === gaitCoords.length - 1
										? profile.gait.deltaTone === 'terracotta'
											? 'var(--color-terracotta)'
											: 'var(--color-moss)'
										: 'var(--color-alabaster)'}
									stroke={profile.gait.deltaTone === 'terracotta'
										? 'var(--color-terracotta)'
										: 'var(--color-moss)'}
									stroke-width="1.8"
								/>
							{/each}
							<text x="12" y="79" text-anchor="start" class="plot-axis-label">
								{profile.gait.xLabels[0]}
							</text>
							<text x="110" y="79" text-anchor="middle" class="plot-axis-label">
								{profile.gait.xLabels[1]}
							</text>
							<text x="208" y="79" text-anchor="end" class="plot-axis-label">
								{profile.gait.xLabels[2]}
							</text>
						</svg>
						<p class="plot-card__caption">{profile.gait.caption}</p>
					</div>

					<div class="plot-card">
						<div class="plot-card__head">
							<span class="plot-card__title">{profile.night.title}</span>
							<span class="mono delta-pill delta-pill--{profile.night.deltaTone}">
								{profile.night.delta}
							</span>
						</div>
						<div class="plot-card__kpi">
							<span class="kpi-value">{profile.night.value}</span>
							<span class="mono kpi-sub">{profile.night.sleepDuration}</span>
						</div>
						<svg class="plot-svg" viewBox="0 0 220 84" width="220" height="84" aria-hidden="true">
							<line
								x1="10"
								y1={nightBaseY}
								x2="210"
								y2={nightBaseY}
								stroke="var(--color-divider)"
								stroke-width="1.5"
								stroke-dasharray="4 4"
							/>
							<text x="210" y={nightBaseY - 4} text-anchor="end" class="plot-axis-label">
								{profile.night.baselineLabel}
							</text>
							{#each profile.night.bars as bar, idx (idx)}
								{@const barW = 16}
								{@const step = 28}
								{@const bx = 18 + idx * step}
								{@const bh = Math.max(6, (bar.count / nightMaxCount) * 48)}
								{@const by = 64 - bh}
								<rect
									x={bx}
									y={by}
									width={barW}
									height={bh}
									rx="4"
									fill={bar.elevated
										? bar.count >= 4
											? 'var(--color-terracotta)'
											: 'var(--color-ochre)'
										: 'var(--color-sage)'}
								/>
								<text x={bx + barW / 2} y="79" text-anchor="middle" class="plot-axis-label">
									{bar.day}
								</text>
							{/each}
						</svg>
						<p class="plot-card__caption">{profile.night.caption}</p>
					</div>
				</div>

				<div class="activity-box">
					<div class="activity-box__head">
						<span class="plot-card__title">{profile.activityTitle}</span>
						<span class="mono activity-box__delta">{profile.activityDelta}</span>
					</div>
					<div class="activity-bar__track" aria-hidden="true">
						{#each profile.activityStates as state (state.label)}
							<span
								class="activity-bar__seg activity-bar__seg--{state.kind}"
								style="width: {state.pct}%"
							></span>
						{/each}
					</div>
					<ul class="activity-bar__legend">
						{#each profile.activityStates as state (state.label)}
							<li class="activity-bar__item">
								<span class="legend-dot legend-dot--{state.kind}" aria-hidden="true"></span>
								<span class="legend-name">{state.label}</span>
								<span class="mono legend-val">{state.pct}%</span>
								<span class="legend-hours">({state.hours})</span>
							</li>
						{/each}
					</ul>
				</div>

				<div class="mockup__rec mockup__rec--{profile.tone}">
					<span class="dot dot--{profile.tone}" aria-hidden="true"></span>
					<p>
						<strong>{profile.recommendationLabel}:</strong>
						{profile.recommendationText}
					</p>
				</div>

				<p class="mono mockup__footer">{t.wellness.mockup.footerNote}</p>
			</aside>
		</div>
	</div>
</section>

<style>
	.wellness h2,
	.wellness .section__intro {
		text-align: center;
		margin-inline: auto;
	}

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
		gap: var(--space-3);
		padding: var(--space-4);
		max-width: 460px;
		width: 100%;
		margin-inline: auto;
		box-shadow: 0 14px 32px rgba(27, 36, 34, 0.06);
		container-type: inline-size;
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
		font-size: 0.8125rem;
	}

	.mockup__badges {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.mockup__badge {
		padding: 2px 8px;
		background: var(--color-sand);
		border: var(--border);
		border-radius: var(--radius-pill);
		font-size: 0.8125rem;
		color: var(--color-charcoal);
	}

	.mockup__badge--muted {
		background: var(--color-cream);
		color: var(--color-olive);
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
		min-height: 44px;
		padding: 6px 14px;
		border-radius: var(--radius-pill);
		border: var(--border);
		background: var(--color-cream);
		color: var(--color-olive);
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color var(--lift-duration) ease,
			border-color var(--lift-duration) ease;
	}

	.resident-pill:hover {
		background: var(--color-sand);
		color: var(--color-charcoal);
	}

	.resident-pill--active {
		background: var(--color-sand);
		color: var(--color-charcoal);
		font-weight: 700;
	}

	.resident-pill--watch {
		border-color: var(--color-ochre);
	}

	.resident-pill--calm {
		border-color: var(--color-moss);
	}

	.gauge-panel {
		display: grid;
		gap: var(--space-3);
		align-items: center;
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.gauge-wrap {
		position: relative;
		width: 150px;
		margin-inline: auto;
	}

	.gauge-svg {
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.gauge-arc {
		transition:
			stroke-dashoffset 280ms ease,
			stroke 200ms ease;
	}

	.gauge-tick {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--color-olive);
	}

	.gauge-center {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 6px;
		display: grid;
		justify-items: center;
		line-height: 1.1;
	}

	.gauge-score {
		display: inline-flex;
		align-items: baseline;
		gap: 2px;
		font-variant-numeric: tabular-nums;
	}

	.gauge-score__num {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.625rem;
		color: var(--color-charcoal);
	}

	.gauge-score__den {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.gauge-label {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-olive);
		margin-top: 2px;
	}

	.gauge-summary {
		display: grid;
		gap: var(--space-2);
	}

	.gauge-summary__pills {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.status-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 9px;
		border-radius: var(--radius-pill);
		font-size: 0.8125rem;
		font-weight: 700;
		color: var(--color-charcoal);
	}

	.status-chip--ochre {
		background: var(--tint-ochre);
		border: 1px solid var(--color-ochre);
	}

	.status-chip--moss {
		background: var(--tint-moss);
		border: 1px solid var(--color-moss);
	}

	.delta-tag {
		font-size: var(--text-mono);
		color: var(--color-olive);
	}

	.gauge-summary__text {
		font-size: 0.875rem;
		color: var(--color-charcoal);
		line-height: 1.4;
	}

	.plots-grid {
		display: grid;
		gap: var(--space-3);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.plot-card {
		display: grid;
		gap: 6px;
	}

	.plot-card + .plot-card {
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.plot-card__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.plot-card__title {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.875rem;
		color: var(--color-teal);
	}

	.delta-pill {
		padding: 2px 8px;
		border-radius: var(--radius-pill);
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.delta-pill--terracotta {
		background: var(--tint-terracotta);
		color: var(--tint-terracotta-ink);
	}

	.delta-pill--ochre {
		background: var(--tint-ochre);
		color: var(--color-charcoal);
	}

	.delta-pill--moss {
		background: var(--tint-moss);
		color: var(--tint-moss-ink);
	}

	.plot-card__kpi {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		font-variant-numeric: tabular-nums;
	}

	.kpi-value {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.1875rem;
		line-height: 1.2;
		color: var(--color-charcoal);
	}

	.kpi-unit {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--color-olive);
	}

	.kpi-sub {
		font-size: 0.8125rem;
		color: var(--color-olive);
		margin-left: auto;
	}

	.plot-svg {
		width: 100%;
		height: auto;
		max-height: 66px;
	}

	.plot-axis-label {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--color-olive);
	}

	.plot-card__caption {
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--color-olive);
	}

	.activity-box {
		display: grid;
		gap: var(--space-2);
		padding-top: var(--space-3);
		border-top: var(--border);
	}

	.activity-box__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.activity-box__delta {
		font-size: 0.8125rem;
		color: var(--color-olive);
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
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 6px var(--space-2);
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.activity-bar__item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-variant-numeric: tabular-nums;
	}

	.legend-name {
		color: var(--color-charcoal);
		font-weight: 500;
	}

	.legend-val {
		font-size: var(--text-mono);
		color: var(--color-charcoal);
	}

	.legend-hours {
		font-size: var(--text-mono);
		color: var(--color-olive);
	}

	.legend-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex: none;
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

	.dot--moss {
		background: var(--color-moss);
	}

	.mockup__rec {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: start;
		gap: var(--space-2);
		padding-top: var(--space-3);
		border-top: var(--border);
		font-size: 0.875rem;
		color: var(--color-charcoal);
	}

	.mockup__rec .dot {
		margin-top: 6px;
	}

	.mockup__rec--ochre strong {
		color: var(--color-charcoal);
	}

	.mockup__rec--moss strong {
		color: var(--tint-moss-ink);
	}

	.mockup__footer {
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	@container (min-width: 380px) {
		.gauge-panel {
			grid-template-columns: 146px 1fr;
			gap: var(--space-3);
		}

		.gauge-wrap {
			width: 146px;
			margin-inline: 0;
		}

		.plots-grid {
			grid-template-columns: 1fr 1fr;
			gap: var(--space-4);
		}

		.plot-card + .plot-card {
			padding-top: 0;
			border-top: 0;
			padding-left: var(--space-4);
			border-left: var(--border);
		}
	}

	@media (min-width: 960px) {
		.wellness__grid {
			grid-template-columns: minmax(0, 6.2fr) minmax(0, 4.8fr);
			gap: var(--space-7);
		}

		.mockup {
			padding: var(--space-4) var(--space-5);
			max-width: 460px;
			margin-inline: 0;
			justify-self: end;
			position: sticky;
			top: calc(var(--header-height-desktop) + 24px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gauge-arc,
		.resident-pill {
			transition: none;
		}
	}
</style>
