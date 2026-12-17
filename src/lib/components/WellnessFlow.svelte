<script lang="ts">
	import type { Dictionary, WellnessProfile } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();

	let selectedId = $state<'a' | 'b'>('b');
	let activeTab = $state<'overview' | 'signals' | 'routine'>('overview');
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

	// Gait chart mapping (SVG 360 x 104, plot area x: 14..346, y: 16..76)
	const gaitMin = 0.32;
	const gaitMax = 0.64;

	function mapGaitX(index: number, count: number): number {
		if (count <= 1) return 180;
		return 14 + (index / (count - 1)) * 332;
	}

	function mapGaitY(value: number): number {
		const clamped = Math.max(gaitMin, Math.min(gaitMax, value));
		const ratio = (clamped - gaitMin) / (gaitMax - gaitMin);
		return 76 - ratio * 60;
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
			? `${gaitLinePath} L ${gaitCoords[gaitCoords.length - 1].x.toFixed(1)} 82 L ${gaitCoords[0].x.toFixed(1)} 82 Z`
			: ''
	);

	const gaitBaseY = $derived(mapGaitY(profile.gait.baselineValue));

	// Night bars mapping (SVG 360 x 104, 7 bars, y: 16..76)
	const nightMaxCount = 5;
	const nightBaseY = $derived(76 - (profile.night.baselineCount / nightMaxCount) * 60);

	const tabItems = $derived([
		{ id: 'overview', label: t.wellness.mockup.tabs.overview },
		{ id: 'signals', label: t.wellness.mockup.tabs.signals },
		{ id: 'routine', label: t.wellness.mockup.tabs.routine }
	] as const);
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
				<span class="mono mockup__eyebrow">{t.wellness.mockup.eyebrow}</span>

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
							<span class="resident-pill__label">{item.tabLabel}</span>
						</button>
					{/each}
				</div>

				<div class="mockup__tabs" role="tablist" aria-label={profile.title}>
					{#each tabItems as tab (tab.id)}
						<button
							type="button"
							role="tab"
							class="tab-btn"
							class:tab-btn--active={activeTab === tab.id}
							aria-selected={activeTab === tab.id}
							aria-controls="{uid}-panel"
							onclick={() => (activeTab = tab.id)}
						>
							{tab.label}
						</button>
					{/each}
				</div>

				<div
					id="{uid}-panel"
					class="tab-panel"
					role="tabpanel"
					aria-live="polite"
					aria-atomic="true"
				>
					{#if activeTab === 'overview'}
						<div class="overview-stack">
							<div class="gauge-panel">
								<div class="gauge-block">
									<div class="gauge-wrap">
										<svg
											class="gauge-svg"
											viewBox="0 0 220 118"
											width="220"
											height="118"
											aria-hidden="true"
										>
											<path
												d="M 40 104 A 70 70 0 0 1 180 104"
												fill="none"
												stroke="var(--color-divider)"
												stroke-width="1.5"
												stroke-dasharray="3 5"
											/>
											<path
												d="M 26 104 A 84 84 0 0 1 194 104"
												fill="none"
												stroke="var(--color-sand)"
												stroke-width="16"
												stroke-linecap="round"
											/>
											<path
												class="gauge-arc"
												d="M 26 104 A 84 84 0 0 1 194 104"
												fill="none"
												stroke={profile.tone === 'ochre'
													? 'var(--color-ochre)'
													: 'var(--color-moss)'}
												stroke-width="16"
												stroke-linecap="round"
												stroke-dasharray={gaugeArcLen}
												stroke-dashoffset={gaugeDashOffset}
											/>
											<circle
												cx={gaugeKnobX}
												cy={gaugeKnobY}
												r="6"
												fill="var(--color-alabaster)"
												stroke={profile.tone === 'ochre'
													? 'var(--color-terracotta)'
													: 'var(--color-teal)'}
												stroke-width="3"
											/>
										</svg>
										<div class="gauge-center">
											<div class="gauge-score">
												<span class="gauge-score__num">{profile.score}</span>
												<span class="gauge-score__den">/100</span>
											</div>
											<span class="gauge-label">{profile.scoreLabel}</span>
										</div>
									</div>
									<div class="mono gauge-scale" aria-hidden="true">
										<span>0</span>
										<span>50</span>
										<span>100</span>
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

							<div class="kpi-list">
								<button type="button" class="kpi-row" onclick={() => (activeTab = 'signals')}>
									<span class="kpi-row__left">
										<span class="kpi-row__title">{profile.gait.title}</span>
										<span class="kpi-row__hint">{t.wellness.mockup.openChartHint}</span>
									</span>
									<span class="kpi-row__right">
										<span class="kpi-row__val">
											<span class="kpi-value">{profile.gait.value}</span>
											<span class="kpi-unit">{profile.gait.unit}</span>
										</span>
										<span class="mono delta-pill delta-pill--{profile.gait.deltaTone}">
											{profile.gait.delta}
										</span>
									</span>
								</button>

								<button type="button" class="kpi-row" onclick={() => (activeTab = 'signals')}>
									<span class="kpi-row__left">
										<span class="kpi-row__title">{profile.night.title}</span>
										<span class="kpi-row__hint">
											{profile.night.sleepDuration} · {t.wellness.mockup.openChartHint}
										</span>
									</span>
									<span class="kpi-row__right">
										<span class="kpi-row__val">
											<span class="kpi-value">{profile.night.value}</span>
											<span class="kpi-unit">{profile.night.unit}</span>
										</span>
										<span class="mono delta-pill delta-pill--{profile.night.deltaTone}">
											{profile.night.delta}
										</span>
									</span>
								</button>

								<button type="button" class="kpi-row" onclick={() => (activeTab = 'routine')}>
									<span class="kpi-row__left">
										<span class="kpi-row__title">{profile.activitySummaryLabel}</span>
										<span class="kpi-row__hint">{t.wellness.mockup.openRoutineHint}</span>
									</span>
									<span class="kpi-row__right">
										<span class="kpi-row__val">
											<span class="kpi-value">{profile.activitySummaryValue}</span>
										</span>
										<span
											class="mono delta-pill delta-pill--{profile.tone === 'ochre'
												? 'ochre'
												: 'moss'}"
										>
											{profile.activitySummaryDelta}
										</span>
									</span>
								</button>
							</div>

							<div class="mockup__rec mockup__rec--{profile.tone}">
								<span class="dot dot--{profile.tone}" aria-hidden="true"></span>
								<p>
									<strong>{profile.recommendationLabel}:</strong>
									{profile.recommendationText}
								</p>
							</div>
						</div>
					{:else if activeTab === 'signals'}
						<div class="signals-stack">
							<div class="signal-block">
								<div class="signal-block__head">
									<div>
										<span class="plot-card__title">{profile.gait.title}</span>
										<div class="plot-card__kpi">
											<span class="kpi-value kpi-value--lg">{profile.gait.value}</span>
											<span class="kpi-unit">{profile.gait.unit}</span>
										</div>
									</div>
									<span class="mono delta-pill delta-pill--{profile.gait.deltaTone}">
										{profile.gait.delta}
									</span>
								</div>

								<div class="mono chart-legend" aria-hidden="true">
									<span class="chart-legend__dash"></span>
									<span>{profile.gait.baselineLabel}</span>
								</div>

								<svg
									class="plot-svg"
									viewBox="0 0 360 104"
									width="360"
									height="104"
									aria-hidden="true"
								>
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
									<line
										x1="14"
										y1={gaitBaseY}
										x2="346"
										y2={gaitBaseY}
										stroke="var(--color-divider)"
										stroke-width="1.5"
										stroke-dasharray="5 5"
									/>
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
											r={idx === gaitCoords.length - 1 ? 4.8 : 2.8}
											fill={idx === gaitCoords.length - 1
												? profile.gait.deltaTone === 'terracotta'
													? 'var(--color-terracotta)'
													: 'var(--color-moss)'
												: 'var(--color-alabaster)'}
											stroke={profile.gait.deltaTone === 'terracotta'
												? 'var(--color-terracotta)'
												: 'var(--color-moss)'}
											stroke-width="2"
										/>
									{/each}
									<text x="14" y="98" text-anchor="start" class="plot-axis-label">
										{profile.gait.xLabels[0]}
									</text>
									<text x="180" y="98" text-anchor="middle" class="plot-axis-label">
										{profile.gait.xLabels[1]}
									</text>
									<text x="346" y="98" text-anchor="end" class="plot-axis-label">
										{profile.gait.xLabels[2]}
									</text>
								</svg>
								<p class="plot-card__caption">{profile.gait.caption}</p>
							</div>

							<div class="signal-block signal-block--divided">
								<div class="signal-block__head">
									<div>
										<span class="plot-card__title">{profile.night.title}</span>
										<div class="plot-card__kpi">
											<span class="kpi-value kpi-value--lg">{profile.night.value}</span>
											<span class="kpi-unit">{profile.night.unit}</span>
											<span class="mono kpi-sub">· {profile.night.sleepDuration}</span>
										</div>
									</div>
									<span class="mono delta-pill delta-pill--{profile.night.deltaTone}">
										{profile.night.delta}
									</span>
								</div>

								<div class="mono chart-legend" aria-hidden="true">
									<span class="chart-legend__dash"></span>
									<span>{profile.night.baselineLabel}</span>
								</div>

								<svg
									class="plot-svg"
									viewBox="0 0 360 104"
									width="360"
									height="104"
									aria-hidden="true"
								>
									<line
										x1="12"
										y1={nightBaseY}
										x2="348"
										y2={nightBaseY}
										stroke="var(--color-divider)"
										stroke-width="1.5"
										stroke-dasharray="5 5"
									/>
									{#each profile.night.bars as bar, idx (idx)}
										{@const barW = 24}
										{@const step = 45.7}
										{@const bx = 26 + idx * step}
										{@const bh = Math.max(8, (bar.count / nightMaxCount) * 60)}
										{@const by = 76 - bh}
										<rect
											x={bx}
											y={by}
											width={barW}
											height={bh}
											rx="6"
											fill={bar.elevated
												? bar.count >= 4
													? 'var(--color-terracotta)'
													: 'var(--color-ochre)'
												: 'var(--color-sage)'}
										/>
										<text x={bx + barW / 2} y="98" text-anchor="middle" class="plot-axis-label">
											{bar.day}
										</text>
									{/each}
								</svg>
								<p class="plot-card__caption">{profile.night.caption}</p>
							</div>
						</div>
					{:else}
						<div class="routine-panel">
							<div class="activity-box__head">
								<span class="plot-card__title">{profile.activityTitle}</span>
								<span
									class="mono delta-pill delta-pill--{profile.tone === 'ochre' ? 'ochre' : 'moss'}"
								>
									{profile.activityDelta}
								</span>
							</div>

							<div class="activity-bar__track" aria-hidden="true">
								{#each profile.activityStates as state (state.label)}
									<span
										class="activity-bar__seg activity-bar__seg--{state.kind}"
										style="width: {state.pct}%"
									></span>
								{/each}
							</div>

							<ul class="activity-list">
								{#each profile.activityStates as state (state.label)}
									<li class="activity-list__item">
										<span class="activity-list__left">
											<span class="legend-dot legend-dot--{state.kind}" aria-hidden="true"></span>
											<span class="legend-name">{state.label}</span>
										</span>
										<span class="activity-list__right">
											<span class="mono legend-hours">{state.hours}</span>
											<span class="legend-val">{state.pct}%</span>
										</span>
									</li>
								{/each}
							</ul>

							<p class="plot-card__caption">{t.wellness.mockup.routineNote}</p>
						</div>
					{/if}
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
		text-align: justify;
		text-align-last: left;
		hyphens: auto;
		-webkit-hyphens: auto;
	}

	.mockup {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-5);
		max-width: 460px;
		width: 100%;
		margin-inline: auto;
		box-shadow: 0 14px 32px rgba(27, 36, 34, 0.06);
		container-type: inline-size;
	}

	.mockup__eyebrow {
		color: var(--color-teal);
		font-size: 0.8125rem;
	}

	.mockup__residents {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-2);
	}

	.resident-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		min-height: 44px;
		padding: 6px 12px;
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

	.resident-pill__label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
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

	.mockup__tabs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 4px;
		padding: 4px;
		border-radius: var(--radius-control);
		border: var(--border);
		background: var(--color-sand);
	}

	.tab-btn {
		min-height: 40px;
		padding: 6px 8px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--color-olive);
		font-family: var(--font-display);
		font-size: 0.8125rem;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
		transition:
			background-color var(--lift-duration) ease,
			color var(--lift-duration) ease,
			box-shadow var(--lift-duration) ease;
	}

	.tab-btn:hover {
		color: var(--color-charcoal);
	}

	.tab-btn--active {
		background: var(--color-alabaster);
		color: var(--color-teal);
		box-shadow: 0 1px 3px rgba(27, 36, 34, 0.08);
	}

	.overview-stack,
	.signals-stack,
	.routine-panel {
		display: grid;
		gap: var(--space-4);
	}

	.gauge-panel {
		display: grid;
		gap: var(--space-3);
		align-items: center;
		padding-top: var(--space-1);
	}

	.gauge-block {
		display: grid;
		justify-items: center;
		gap: 2px;
	}

	.gauge-wrap {
		position: relative;
		width: 156px;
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

	.gauge-center {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 4px;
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

	.gauge-scale {
		width: 156px;
		display: flex;
		justify-content: space-between;
		padding-inline: 4px;
		font-size: 0.75rem;
		color: var(--color-olive);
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
		padding: 3px 10px;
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
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.gauge-summary__text {
		font-size: 0.9375rem;
		color: var(--color-charcoal);
		line-height: 1.45;
	}

	.kpi-list {
		display: grid;
		border-top: var(--border);
		border-bottom: var(--border);
	}

	.kpi-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		width: 100%;
		min-height: 52px;
		padding: var(--space-3) var(--space-2);
		border: 0;
		border-radius: 8px;
		background: transparent;
		text-align: left;
		cursor: pointer;
		transition: background-color var(--lift-duration) ease;
	}

	.kpi-row + .kpi-row {
		border-top: var(--border);
		border-top-left-radius: 0;
		border-top-right-radius: 0;
	}

	.kpi-row:hover {
		background: var(--color-sand);
	}

	.kpi-row__left {
		display: grid;
		gap: 2px;
		min-width: 0;
	}

	.kpi-row__title {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.9375rem;
		color: var(--color-teal);
	}

	.kpi-row__hint {
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.kpi-row__right {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		flex-wrap: wrap;
		justify-content: flex-end;
		font-variant-numeric: tabular-nums;
	}

	.kpi-row__val {
		display: inline-flex;
		align-items: baseline;
		gap: 4px;
	}

	.signal-block {
		display: grid;
		gap: var(--space-2);
	}

	.signal-block--divided {
		padding-top: var(--space-4);
		border-top: var(--border);
	}

	.signal-block__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.plot-card__title {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 0.9375rem;
		color: var(--color-teal);
	}

	.delta-pill {
		padding: 2px 9px;
		border-radius: var(--radius-pill);
		font-size: 0.8125rem;
		font-weight: 600;
		white-space: nowrap;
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
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 2px;
		font-variant-numeric: tabular-nums;
	}

	.kpi-value {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.125rem;
		line-height: 1.2;
		color: var(--color-charcoal);
	}

	.kpi-value--lg {
		font-size: 1.5rem;
	}

	.kpi-unit {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.kpi-sub {
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.chart-legend {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 6px;
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.chart-legend__dash {
		width: 16px;
		border-top: 2px dashed var(--color-divider);
	}

	.plot-svg {
		width: 100%;
		height: auto;
	}

	.plot-axis-label {
		font-family: var(--font-mono);
		font-size: 12px;
		fill: var(--color-olive);
	}

	.plot-card__caption {
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--color-olive);
	}

	.activity-box__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.activity-bar__track {
		display: flex;
		gap: 4px;
		height: 14px;
	}

	.activity-bar__seg {
		display: block;
		height: 100%;
		border-radius: var(--radius-pill);
	}

	.activity-bar__seg--active {
		background: var(--color-teal);
	}

	.activity-bar__seg--sedentary {
		background: var(--color-ochre);
	}

	.activity-bar__seg--away {
		background: var(--color-divider);
	}

	.activity-list {
		display: grid;
		border-top: var(--border);
		border-bottom: var(--border);
	}

	.activity-list__item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) 0;
		font-variant-numeric: tabular-nums;
	}

	.activity-list__item + .activity-list__item {
		border-top: var(--border);
	}

	.activity-list__left,
	.activity-list__right {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
	}

	.legend-name {
		font-size: 0.9375rem;
		color: var(--color-charcoal);
		font-weight: 500;
	}

	.legend-val {
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.0625rem;
		color: var(--color-charcoal);
		min-width: 3ch;
		text-align: right;
	}

	.legend-hours {
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	.legend-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex: none;
	}

	.legend-dot--active {
		background: var(--color-teal);
	}

	.legend-dot--sedentary {
		background: var(--color-ochre);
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
		font-size: 0.9375rem;
		line-height: 1.45;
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
		padding-top: var(--space-3);
		border-top: var(--border);
		font-size: 0.8125rem;
		color: var(--color-olive);
	}

	@container (min-width: 360px) {
		.mockup__residents {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@container (min-width: 390px) {
		.gauge-panel {
			grid-template-columns: 156px 1fr;
			gap: var(--space-4);
		}

		.gauge-wrap {
			margin-inline: 0;
		}
	}

	@media (min-width: 960px) {
		.wellness__grid {
			grid-template-columns: minmax(0, 6.2fr) minmax(0, 4.8fr);
			gap: var(--space-7);
		}

		.mockup {
			padding: var(--space-5);
			max-width: 460px;
			margin-inline: 0;
			justify-self: end;
			position: sticky;
			top: calc(var(--header-height-desktop) + 24px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gauge-arc,
		.resident-pill,
		.tab-btn,
		.kpi-row {
			transition: none;
		}
	}
</style>
