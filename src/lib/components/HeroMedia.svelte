<script lang="ts">
	import { asset } from '$app/paths';
	import type { Dictionary } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();

	let playing = $state(true);
	const uid = $props.id();

	function togglePlayback() {
		playing = !playing;
	}
</script>

<figure class="hero-media" class:is-paused={!playing} aria-label={t.hero.videoLabel}>
	<div class="hero-stage">
		<div class="hero-camera">
			<img
				class="hero-room-img"
				src={asset('hero/hero-room-base.webp')}
				width="1600"
				height="1000"
				alt={t.hero.sceneAlt}
				decoding="async"
				fetchpriority="high"
			/>
			<img
				class="hero-tail"
				src={asset('hero/hero-tail.png')}
				width="68"
				height="98"
				alt=""
				aria-hidden="true"
				decoding="async"
			/>

			<svg class="hero-svg-layer" viewBox="0 0 1600 1000" aria-hidden="true">
				<defs>
					<radialGradient id="{uid}-glow" cx="884" cy="185" r="145" gradientUnits="userSpaceOnUse">
						<stop offset="0" stop-color="#4E8A88" stop-opacity="0.30" />
						<stop offset="1" stop-color="#4E8A88" stop-opacity="0" />
					</radialGradient>
					<radialGradient id="{uid}-beam" cx="884" cy="185" r="760" gradientUnits="userSpaceOnUse">
						<stop offset="0" stop-color="#235D63" stop-opacity="0.34" />
						<stop offset="0.55" stop-color="#4E8A88" stop-opacity="0.16" />
						<stop offset="1" stop-color="#4E8A88" stop-opacity="0" />
					</radialGradient>
					<radialGradient
						id="{uid}-dad-fill"
						cx="1048"
						cy="815"
						r="115"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0" stop-color="#235D63" stop-opacity="0.14" />
						<stop offset="1" stop-color="#235D63" stop-opacity="0" />
					</radialGradient>
					<radialGradient
						id="{uid}-mum-fill"
						cx="550"
						cy="865"
						r="160"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0" stop-color="#D39B38" stop-opacity="0.16" />
						<stop offset="1" stop-color="#D39B38" stop-opacity="0" />
					</radialGradient>
					<filter id="{uid}-blur-beam" x="-25%" y="-25%" width="150%" height="150%">
						<feGaussianBlur stdDeviation="12" />
					</filter>
					<filter id="{uid}-blur-ring" x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="3" />
					</filter>
				</defs>

				<circle class="hero-sensor-halo" cx="884" cy="185" r="145" fill="url(#{uid}-glow)" />

				<g class="hero-ripples">
					<path
						class="hero-ripple-1"
						d="M 650 610 A 485 485 0 0 0 1118 610"
						fill="none"
						stroke="#4E8A88"
						stroke-width="3.5"
						stroke-linecap="round"
						filter="url(#{uid}-blur-ring)"
					/>
					<path
						class="hero-ripple-2"
						d="M 540 725 A 640 640 0 0 0 1228 725"
						fill="none"
						stroke="#4E8A88"
						stroke-width="3"
						stroke-linecap="round"
						filter="url(#{uid}-blur-ring)"
					/>
				</g>

				<g class="hero-beam-group">
					<path
						d="M 884 185 L 690 915 A 755 755 0 0 0 1078 915 Z"
						fill="url(#{uid}-beam)"
						filter="url(#{uid}-blur-beam)"
					/>
				</g>

				<g class="hero-ring-dad">
					<ellipse cx="1048" cy="815" rx="112" ry="31" fill="url(#{uid}-dad-fill)" />
					<ellipse
						cx="1048"
						cy="815"
						rx="108"
						ry="30"
						fill="none"
						stroke="#235D63"
						stroke-width="2.5"
						stroke-opacity="0.65"
						stroke-linecap="round"
						stroke-dasharray="14 8"
					/>
					<ellipse
						cx="1048"
						cy="815"
						rx="74"
						ry="21"
						fill="none"
						stroke="#4E8A88"
						stroke-width="2"
						stroke-opacity="0.55"
						stroke-linecap="round"
					/>
				</g>

				<g class="hero-ring-mum">
					<ellipse cx="550" cy="865" rx="160" ry="42" fill="url(#{uid}-mum-fill)" />
					<ellipse
						cx="550"
						cy="865"
						rx="154"
						ry="40"
						fill="none"
						stroke="#D39B38"
						stroke-width="2.8"
						stroke-opacity="0.72"
						stroke-linecap="round"
						stroke-dasharray="16 9"
					/>
					<ellipse
						cx="550"
						cy="865"
						rx="104"
						ry="27"
						fill="none"
						stroke="#D39B38"
						stroke-width="2"
						stroke-opacity="0.55"
						stroke-linecap="round"
					/>
				</g>

				<circle class="hero-sensor-led" cx="894" cy="176" r="3.5" fill="#235D63" />
			</svg>

			<div class="hero-pill hero-pill--sensor" aria-hidden="true">
				<span class="hero-dot hero-dot--teal"></span>{t.hero.pillNoImages}
			</div>
			<div class="hero-pill hero-pill--dad" aria-hidden="true">
				<span class="hero-dot hero-dot--teal"></span>
				<span class="hero-pill__full">{t.hero.pillDad}</span>
				<span class="hero-pill__short">{t.hero.pillDadShort}</span>
			</div>
			<div class="hero-pill hero-pill--mum" aria-hidden="true">
				<span class="hero-dot hero-dot--ochre"></span>
				<span class="hero-pill__full">{t.hero.pillMum}</span>
				<span class="hero-pill__short">{t.hero.pillMumShort}</span>
			</div>

			<div class="hero-phone" aria-hidden="true">
				<div class="hero-phone__bezel">
					<div class="hero-phone__screen">
						<div class="hero-phone__notch"></div>
						<div class="hero-phone__clock">{t.hero.phoneTime}</div>
						<div class="hero-notif-card">
							<div class="hero-notif-card__head">
								<span class="hero-dot hero-dot--moss"></span>
								<span>Lareon Sense</span>
								<span class="hero-notif-card__time">{t.hero.phoneAgo}</span>
							</div>
							<div class="hero-notif-card__title">{t.hero.phoneHeadline}</div>
							<div class="hero-notif-card__rows">
								<div class="hero-notif-card__row">
									<span class="hero-dot hero-dot--teal"></span>{t.hero.phoneDad}
								</div>
								<div class="hero-notif-card__row">
									<span class="hero-dot hero-dot--ochre"></span>{t.hero.phoneMum}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="hero-stage__bar">
			<button
				type="button"
				class="hero-toggle hero-toggle--stage"
				aria-pressed={!playing}
				onclick={togglePlayback}
			>
				{playing ? t.hero.pause : t.hero.play}
			</button>

			<div class="hero-badge">
				<span class="hero-badge__dot" aria-hidden="true"></span>
				<span>{t.hero.mediaBadge}</span>
			</div>
		</div>
	</div>

	<div class="hero-dock">
		<div class="hero-dock__bar">
			<button
				type="button"
				class="hero-toggle hero-toggle--dock"
				aria-pressed={!playing}
				onclick={togglePlayback}
			>
				{playing ? t.hero.pause : t.hero.play}
			</button>
			<span class="hero-dock__meta">{t.hero.mediaBadge}</span>
		</div>

		<div class="hero-dock__card">
			<div class="hero-dock__head">
				<span class="hero-dock__dot hero-dot--moss" aria-hidden="true"></span>
				<span>Lareon Sense</span>
				<span class="hero-dock__time">{t.hero.phoneAgo}</span>
			</div>
			<div class="hero-dock__title">{t.hero.phoneHeadline}</div>
			<div class="hero-dock__rows">
				<span class="hero-dock__row">
					<span class="hero-dock__dot hero-dot--teal" aria-hidden="true"></span>{t.hero.phoneDad}
				</span>
				<span class="hero-dock__row">
					<span class="hero-dock__dot hero-dot--ochre" aria-hidden="true"></span>{t.hero.phoneMum}
				</span>
			</div>
		</div>
	</div>
</figure>

<style>
	.hero-media {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
	}

	.hero-stage {
		position: relative;
		width: 100%;
		aspect-ratio: 1600 / 1000;
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--color-cream);
		container-type: inline-size;
		font-family: var(--font-body);
		color: var(--color-charcoal);
	}

	.hero-camera {
		position: absolute;
		inset: 0;
		transform-origin: 58% 48%;
		animation: hero-drift 10s ease-in-out -2.8s infinite;
	}

	.hero-room-img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero-tail {
		position: absolute;
		left: 55.75%;
		top: 70.6%;
		width: 4.25%;
		height: 9.8%;
		transform-origin: 47.06% 79.59%;
		pointer-events: none;
		will-change: transform;
		animation: hero-wag 1.15s ease-in-out infinite;
	}

	.hero-svg-layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.hero-sensor-halo {
		animation: hero-sensor-glow 10s ease-in-out -2.8s infinite;
	}

	.hero-sensor-led {
		transform-box: view-box;
		transform-origin: 894px 176px;
		animation: hero-led-pulse 10s ease-in-out -2.8s infinite;
	}

	.hero-ripples {
		transform-box: view-box;
		transform-origin: 884px 185px;
	}

	.hero-ripple-1 {
		transform-box: view-box;
		transform-origin: 884px 185px;
		animation: hero-ripple-a 10s ease-out -2.8s infinite;
	}

	.hero-ripple-2 {
		transform-box: view-box;
		transform-origin: 884px 185px;
		animation: hero-ripple-b 10s ease-out -2.8s infinite;
	}

	.hero-beam-group {
		transform-box: view-box;
		transform-origin: 884px 185px;
		animation: hero-beam-sweep 10s ease-in-out -2.8s infinite;
	}

	.hero-ring-dad {
		transform-box: view-box;
		transform-origin: 1048px 815px;
		animation: hero-ring-dad 10s ease-out -2.8s infinite;
	}

	.hero-ring-mum {
		transform-box: view-box;
		transform-origin: 550px 865px;
		animation: hero-ring-mum 10s ease-out -2.8s infinite;
	}

	.hero-pill {
		position: absolute;
		display: inline-flex;
		align-items: center;
		gap: clamp(5px, 0.65cqi, 8px);
		padding: clamp(4px, 0.55cqi, 6px) clamp(8px, 1.1cqi, 12px);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		border: var(--border);
		box-shadow: 0 4px 14px rgba(27, 36, 34, 0.08);
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: clamp(0.6875rem, 1.85cqi, 0.875rem);
		letter-spacing: 0.05em;
		line-height: 1.2;
		color: var(--color-charcoal);
		white-space: nowrap;
		pointer-events: none;
	}

	.hero-pill__short {
		display: none;
	}

	.hero-pill--sensor {
		left: 34.5%;
		top: 16.5%;
		color: var(--color-teal);
		animation: hero-pill-a 10s ease-out -2.8s infinite;
	}

	.hero-pill--dad {
		left: 48%;
		top: 6.5%;
		animation: hero-pill-b 10s ease-out -2.8s infinite;
	}

	.hero-pill--mum {
		left: 17%;
		top: 23.6%;
		animation: hero-pill-c 10s ease-out -2.8s infinite;
	}

	.hero-dot {
		width: clamp(6px, 0.85cqi, 8px);
		height: clamp(6px, 0.85cqi, 8px);
		border-radius: 50%;
		flex-shrink: 0;
	}

	.hero-dot--teal {
		background: var(--color-teal);
	}

	.hero-dot--ochre {
		background: var(--color-ochre);
	}

	.hero-dot--moss {
		background: var(--color-moss);
	}

	.hero-phone {
		position: absolute;
		left: 70.5%;
		top: 9%;
		width: 26.8%;
		z-index: 3;
		pointer-events: none;
		animation: hero-phone-rise 10s cubic-bezier(0.16, 1, 0.3, 1) -2.8s infinite;
	}

	.hero-phone__bezel {
		background: var(--color-charcoal);
		border: 1.5px solid rgba(250, 247, 242, 0.25);
		border-radius: 2.8cqi;
		padding: 0.7cqi;
		box-shadow:
			0 20px 40px rgba(27, 36, 34, 0.22),
			0 6px 14px rgba(27, 36, 34, 0.12);
	}

	.hero-phone__screen {
		background: var(--color-cream);
		border-radius: 2.1cqi;
		padding: 1cqi 0.9cqi 1.5cqi;
		display: grid;
		gap: 0.85cqi;
	}

	.hero-phone__notch {
		width: 34%;
		height: 1.25cqi;
		margin: 0 auto;
		border-radius: var(--radius-pill);
		background: var(--color-charcoal);
	}

	.hero-phone__clock {
		text-align: center;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(1rem, 3.6cqi, 1.5rem);
		line-height: 1;
		letter-spacing: -0.03em;
		color: var(--color-charcoal);
		padding-top: 0.5cqi;
		padding-bottom: 0.4cqi;
	}

	.hero-notif-card {
		background: var(--color-alabaster);
		border: var(--border);
		border-radius: 1.45cqi;
		padding: 0.9cqi 1cqi;
		box-shadow: 0 8px 18px rgba(27, 36, 34, 0.09);
		display: grid;
		gap: 0.55cqi;
		animation: hero-notif-land 10s cubic-bezier(0.16, 1, 0.3, 1) -2.8s infinite;
	}

	.hero-notif-card__head {
		display: flex;
		align-items: center;
		gap: 0.55cqi;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(0.6875rem, 1.65cqi, 0.8125rem);
		color: var(--color-charcoal);
	}

	.hero-notif-card__time {
		margin-left: auto;
		font-family: var(--font-body);
		font-weight: 400;
		font-size: clamp(0.625rem, 1.35cqi, 0.75rem);
		color: var(--color-olive);
	}

	.hero-notif-card__title {
		font-weight: 700;
		font-size: clamp(0.6875rem, 1.65cqi, 0.8125rem);
		line-height: 1.25;
		color: var(--color-charcoal);
	}

	.hero-notif-card__rows {
		display: grid;
		gap: 0.35cqi;
		padding-top: 0.25cqi;
		border-top: var(--border);
		font-size: clamp(0.6875rem, 1.5cqi, 0.75rem);
		line-height: 1.3;
		color: var(--color-olive);
	}

	.hero-notif-card__row {
		display: flex;
		align-items: center;
		gap: 0.5cqi;
	}

	.hero-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: var(--touch-target);
		padding: 0 var(--space-4);
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: var(--text-caption);
		cursor: pointer;
		box-shadow: 0 4px 12px rgba(27, 36, 34, 0.08);
	}

	.hero-toggle:hover {
		background: var(--color-sand);
	}

	.hero-toggle:focus-visible {
		outline: var(--focus-ring);
		outline-offset: 2px;
	}

	.hero-stage__bar {
		position: absolute;
		inset-inline: 14px;
		bottom: 14px;
		z-index: 4;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		pointer-events: none;
	}

	.hero-toggle--stage {
		pointer-events: auto;
		flex: none;
	}

	.hero-badge {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: 10px 14px;
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		color: var(--color-teal);
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-mono);
		line-height: 1.2;
		box-shadow: 0 4px 12px rgba(27, 36, 34, 0.08);
		pointer-events: none;
	}

	.hero-badge__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-teal);
		flex: none;
	}

	.hero-dock {
		display: none;
	}

	.hero-dock__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.hero-dock__meta {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 500;
		color: var(--color-olive);
		letter-spacing: 0.04em;
	}

	.hero-dock__card {
		display: none;
	}

	.is-paused .hero-stage,
	.is-paused .hero-stage * {
		animation-play-state: paused !important;
	}

	@keyframes hero-wag {
		0%,
		100% {
			transform: rotate(-9deg);
		}
		50% {
			transform: rotate(12deg);
		}
	}

	@keyframes hero-drift {
		0%,
		42%,
		96%,
		100% {
			transform: scale(1) translate(0, 0);
		}
		54%,
		84% {
			transform: scale(1.015) translate(-0.4%, -0.2%);
		}
	}

	@keyframes hero-sensor-glow {
		0%,
		12%,
		92%,
		100% {
			opacity: 0;
		}
		20%,
		75% {
			opacity: 1;
		}
	}

	@keyframes hero-led-pulse {
		0%,
		12%,
		90%,
		100% {
			opacity: 0.45;
			transform: scale(1);
		}
		22%,
		75% {
			opacity: 1;
		}
	}

	@keyframes hero-beam-sweep {
		0%,
		14% {
			opacity: 0;
			transform: rotate(-42deg);
		}
		20% {
			opacity: 1;
			transform: rotate(-28deg);
		}
		40% {
			opacity: 0.95;
			transform: rotate(52deg);
		}
		48%,
		100% {
			opacity: 0;
			transform: rotate(58deg);
		}
	}

	@keyframes hero-ripple-a {
		0%,
		16%,
		46%,
		100% {
			opacity: 0;
			transform: scale(0.15);
		}
		24% {
			opacity: 0.48;
		}
		42% {
			opacity: 0;
			transform: scale(1);
		}
	}

	@keyframes hero-ripple-b {
		0%,
		22%,
		52%,
		100% {
			opacity: 0;
			transform: scale(0.15);
		}
		30% {
			opacity: 0.42;
		}
		48% {
			opacity: 0;
			transform: scale(1);
		}
	}

	@keyframes hero-ring-dad {
		0%,
		20%,
		93%,
		100% {
			opacity: 0;
			transform: scale(0.75);
		}
		26% {
			opacity: 1;
			transform: scale(1);
		}
		85% {
			opacity: 0.92;
			transform: scale(1);
		}
	}

	@keyframes hero-ring-mum {
		0%,
		28%,
		93%,
		100% {
			opacity: 0;
			transform: scale(0.75);
		}
		34% {
			opacity: 1;
			transform: scale(1);
		}
		85% {
			opacity: 0.92;
			transform: scale(1);
		}
	}

	@keyframes hero-pill-a {
		0%,
		22%,
		91%,
		100% {
			opacity: 0;
			transform: translateY(6px);
		}
		27%,
		85% {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes hero-pill-b {
		0%,
		27%,
		91%,
		100% {
			opacity: 0;
			transform: translateY(6px);
		}
		32%,
		85% {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes hero-pill-c {
		0%,
		33%,
		91%,
		100% {
			opacity: 0;
			transform: translateY(6px);
		}
		38%,
		85% {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes hero-phone-rise {
		0%,
		44%,
		95%,
		100% {
			opacity: 1;
			transform: translateY(0);
		}
		51%,
		85% {
			opacity: 1;
			transform: translateY(-2px);
		}
	}

	@keyframes hero-notif-land {
		0%,
		44%,
		92%,
		100% {
			opacity: 1;
			transform: scale(1);
			box-shadow: 0 8px 18px rgba(27, 36, 34, 0.09);
		}
		52%,
		84% {
			opacity: 1;
			transform: scale(1.02);
			box-shadow: 0 12px 24px rgba(35, 93, 99, 0.18);
		}
	}

	@media (max-width: 1179px) {
		.hero-stage__bar {
			display: none;
		}

		.hero-dock {
			display: grid;
			gap: var(--space-3);
		}
	}

	@media (max-width: 639px) {
		.hero-stage {
			border-radius: 16px;
		}

		.hero-phone,
		.hero-pill--sensor,
		.hero-stage__bar,
		.hero-pill__full {
			display: none;
		}

		.hero-pill__short {
			display: inline;
		}

		.hero-pill {
			font-size: clamp(0.6875rem, 2.3cqi, 0.8125rem);
			padding: 0.8cqi 1.5cqi;
			gap: 1cqi;
		}

		.hero-dot {
			width: 1.4cqi;
			height: 1.4cqi;
		}

		.hero-pill--dad {
			left: 55%;
			top: 6%;
		}

		.hero-pill--mum {
			left: 23%;
			top: 22%;
		}

		.hero-dock__card {
			background: var(--color-alabaster);
			border: var(--border);
			border-radius: 16px;
			padding: 14px 16px;
			display: grid;
			gap: var(--space-2);
			box-shadow: 0 6px 16px rgba(27, 36, 34, 0.06);
		}

		.hero-dock__head {
			display: flex;
			align-items: center;
			gap: var(--space-2);
			font-family: var(--font-display);
			font-weight: 700;
			font-size: var(--text-caption);
			color: var(--color-charcoal);
		}

		.hero-dock__dot {
			width: 10px;
			height: 10px;
			border-radius: 50%;
			flex-shrink: 0;
		}

		.hero-dock__time {
			margin-left: auto;
			font-family: var(--font-body);
			font-weight: 400;
			font-size: var(--text-caption);
			color: var(--color-olive);
		}

		.hero-dock__title {
			font-size: var(--text-caption);
			font-weight: 700;
			color: var(--color-charcoal);
			line-height: 1.35;
		}

		.hero-dock__rows {
			display: flex;
			flex-wrap: wrap;
			gap: var(--space-2) var(--space-4);
			padding-top: var(--space-2);
			border-top: var(--border);
			font-size: var(--text-caption);
			color: var(--color-olive);
		}

		.hero-dock__row {
			display: inline-flex;
			align-items: center;
			gap: 7px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero-stage,
		.hero-stage * {
			animation: none !important;
		}

		.hero-toggle {
			display: none;
		}

		.hero-camera,
		.hero-tail {
			transform: none;
		}

		.hero-sensor-halo {
			opacity: 0.85;
		}

		.hero-sensor-led {
			opacity: 1;
			transform: none;
		}

		.hero-beam-group {
			opacity: 0.55;
			transform: rotate(12deg);
		}

		.hero-ripple-1,
		.hero-ripple-2 {
			opacity: 0.25;
			transform: none;
		}

		.hero-ring-dad,
		.hero-ring-mum,
		.hero-pill,
		.hero-phone,
		.hero-notif-card {
			opacity: 1;
			transform: none;
		}
	}
</style>
