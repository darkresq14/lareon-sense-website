<script lang="ts">
	import { onMount } from 'svelte';
	import type { Dictionary } from '#lib/i18n';
	import { sectionIds } from '#lib/i18n';

	let { t }: { t: Dictionary } = $props();

	// The loop loads only after the headline is painted, so text stays the
	// largest contentful element. Without JS the poster stays in place.
	let ready = $state(false);
	let playing = $state(true);
	let canPlay = $state(false);
	let video: HTMLVideoElement | undefined = $state();
	let toggle: HTMLButtonElement | undefined = $state();

	onMount(() => {
		let cancelled = false;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) return () => (cancelled = true);

		let started = false;
		const start = () => {
			if (started || cancelled || !video) return;
			started = true;
			ready = true;
			video.preload = 'auto';
			const attempt = video.play();
			if (attempt) attempt.catch(() => (canPlay = false));
			canPlay = true;
		};
		const raf = requestAnimationFrame(() => requestAnimationFrame(start));
		// requestAnimationFrame does not fire in a hidden tab; the timeout is the fallback.
		const timer = setTimeout(start, 500);
		return () => {
			cancelled = true;
			cancelAnimationFrame(raf);
			clearTimeout(timer);
		};
	});

</script>

<figure class="hero-media">
	<video
		class="hero-video"
		bind:this={video}
		autoplay
		muted
		loop
		playsinline
		preload="none"
		poster="/hero/hero-poster.png"
		width="1600"
		height="1000"
		aria-label={t.hero.videoLabel}
		onpause={() => (playing = false)}
		onplay={() => (playing = true)}
	>
		{#if ready}
			<source src="/hero/hero-loop.webm" type="video/webm" />
			<source src="/hero/hero-loop.mp4" type="video/mp4" />
		{/if}
	</video>
	<button
		type="button"
		class="hero-toggle"
		bind:this={toggle}
		hidden={!canPlay}
		onclick={() => (video?.paused ? video?.play() : video?.pause())}
	>
		{playing ? t.hero.pause : t.hero.play}
	</button>
</figure>

<style>
	.hero-media {
		position: relative;
	}

	.hero-video {
		display: block;
		width: 100%;
		height: auto;
		border: var(--border);
		border-radius: var(--radius-card);
		background: var(--color-sand);
	}

	.hero-toggle {
		position: absolute;
		left: var(--space-4);
		bottom: var(--space-4);
		min-height: 40px;
		padding: 0 var(--space-4);
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: var(--text-caption);
		cursor: pointer;
	}

	.hero-toggle:hover {
		background: var(--color-sand);
	}

	@media (prefers-reduced-motion: reduce) {
		.hero-video {
			display: none;
		}

		.hero-media {
			background: url('/hero/hero-poster.png') center / contain no-repeat;
			aspect-ratio: 1600 / 1000;
			border: var(--border);
			border-radius: var(--radius-card);
		}

		.hero-toggle {
			display: none;
		}
	}
</style>
