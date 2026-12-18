<script lang="ts">
	import { onMount } from 'svelte';
	import type * as ThreeNS from 'three';
	import type { Dictionary } from '#lib/i18n';
	import { buildCareScene } from './floorplan/buildCareScene';
	import { buildHomeScene, type HomeStoryPhase } from './floorplan/buildHomeScene';

	let { variant, t }: { variant: 'home' | 'care'; t: Dictionary } = $props();

	let stageEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let playing = $state(true);
	let webglError = $state(false);
	let isVisible = $state(false);
	let homePhase = $state<HomeStoryPhase>('phone');

	interface SceneController {
		startLoop: () => void;
		stopLoop: () => void;
		renderSingleFrame: () => void;
	}

	let sceneController = $state<SceneController | null>(null);

	interface ProjectedLabel {
		key: string;
		x: number;
		y: number;
	}

	let labels = $state<ProjectedLabel[]>([]);

	const ariaLabel = $derived(
		variant === 'home' ? t.tiles.scene3d.homeAria : t.tiles.scene3d.careAria
	);

	function togglePlayback() {
		playing = !playing;
	}

	function labelText(key: string): { title: string; tone: string } {
		const s = t.tiles.scene3d;
		switch (key) {
			case 'hub':
				return { title: s.homeHub, tone: 'hub' };
			case 'bath':
				return { title: s.homeBath, tone: 'teal' };
			case 'homeAlert':
				return { title: s.homeAlert, tone: 'alert' };
			case 'doubleRoom':
				return { title: s.careDouble, tone: 'teal' };
			case 'alert':
				return { title: s.careAlert, tone: 'alert' };
			default:
				return { title: '', tone: 'teal' };
		}
	}

	const footerBadge = $derived(
		variant === 'home' ? t.tiles.scene3d.homeFooterBadge : t.tiles.scene3d.careFooterBadge
	);

	$effect(() => {
		const ctrl = sceneController;
		if (!ctrl) return;
		if (playing && isVisible) {
			ctrl.startLoop();
		} else {
			ctrl.stopLoop();
			if (!playing && isVisible) {
				ctrl.renderSingleFrame();
			}
		}
	});

	onMount(() => {
		if (!stageEl || !canvasEl) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reducedMotion) {
			playing = false;
		}

		let disposed = false;
		let started = false;
		let rafId = 0;
		let elapsed = 0.35;
		let lastTs = 0;

		let renderer: ThreeNS.WebGLRenderer | null = null;
		let scene: ThreeNS.Scene | null = null;
		let resizeObserver: ResizeObserver | null = null;
		let loadObserver: IntersectionObserver | null = null;
		let visibilityObserver: IntersectionObserver | null = null;

		const stopLoop = () => {
			if (rafId !== 0) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
			lastTs = 0;
		};

		const initScene = async () => {
			if (started || disposed) return;
			started = true;

			try {
				const THREE = await import('three');
				if (disposed || !stageEl || !canvasEl) return;

				renderer = new THREE.WebGLRenderer({
					canvas: canvasEl,
					antialias: true,
					alpha: true,
					powerPreference: 'high-performance'
				});
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
				renderer.shadowMap.enabled = true;
				renderer.shadowMap.type = THREE.PCFShadowMap;
				renderer.outputColorSpace = THREE.SRGBColorSpace;
				renderer.toneMapping = THREE.ACESFilmicToneMapping;
				renderer.toneMappingExposure = 1.04;

				scene = new THREE.Scene();

				const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd8cbb4, 1.18);
				scene.add(hemi);

				const sun = new THREE.DirectionalLight(0xfff4e0, 1.38);
				sun.position.set(7.5, 13, 8.5);
				sun.castShadow = true;
				const shadowMapSize = window.innerWidth < 768 ? 512 : 1024;
				sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
				sun.shadow.camera.near = 2;
				sun.shadow.camera.far = 32;
				sun.shadow.camera.left = -9;
				sun.shadow.camera.right = 9;
				sun.shadow.camera.top = 9;
				sun.shadow.camera.bottom = -9;
				sun.shadow.bias = -0.0005;
				scene.add(sun);

				const fill = new THREE.DirectionalLight(0xd9eceb, 0.36);
				fill.position.set(-8, 6, -6);
				scene.add(fill);

				const built = variant === 'home' ? buildHomeScene(THREE) : buildCareScene(THREE);
				scene.add(built.root);
				if (built.initialElapsed !== undefined) {
					elapsed = built.initialElapsed;
				}

				const { target, distance, baseAzimuth, baseElevation } = built.cameraConfig;
				const camera = new THREE.PerspectiveCamera(27, 16 / 11, 0.5, 80);
				const projVec = new THREE.Vector3();

				const cosE = Math.cos(baseElevation);
				camera.position.set(
					target.x + distance * cosE * Math.sin(baseAzimuth),
					target.y + distance * Math.sin(baseElevation),
					target.z + distance * cosE * Math.cos(baseAzimuth)
				);
				camera.lookAt(target);
				camera.updateMatrixWorld();

				const projectLabels = () => {
					const nextLabels: ProjectedLabel[] = [];
					for (const [key, anchor] of Object.entries(built.labelAnchors)) {
						projVec.copy(anchor).project(camera);
						const x = Math.min(82, Math.max(18, (projVec.x * 0.5 + 0.5) * 100));
						const y = Math.min(86, Math.max(16, (-projVec.y * 0.5 + 0.5) * 100));
						nextLabels.push({ key, x, y });
					}
					labels = nextLabels;
				};

				const updateSize = () => {
					if (!stageEl || !renderer) return;
					const w = Math.max(1, stageEl.clientWidth);
					const h = Math.max(1, stageEl.clientHeight);
					renderer.setSize(w, h, false);
					camera.aspect = w / h;
					camera.updateProjectionMatrix();
				};

				const renderFrame = (timeSec: number) => {
					if (!renderer || !scene) return;
					const nextState = built.update(timeSec);
					if (nextState && nextState.phase !== homePhase) {
						homePhase = nextState.phase;
					}
					renderer.render(scene, camera);
				};

				const loop = (ts: number) => {
					rafId = 0;
					if (disposed || !playing || !isVisible) {
						lastTs = 0;
						return;
					}
					if (lastTs === 0) lastTs = ts;
					const dt = Math.min(0.05, (ts - lastTs) / 1000);
					lastTs = ts;

					elapsed += dt;
					renderFrame(elapsed);
					rafId = requestAnimationFrame(loop);
				};

				const startLoop = () => {
					if (disposed || rafId !== 0 || !playing || !isVisible) return;
					lastTs = 0;
					rafId = requestAnimationFrame(loop);
				};

				updateSize();
				projectLabels();
				renderFrame(elapsed);

				resizeObserver = new ResizeObserver(() => {
					updateSize();
					projectLabels();
					if (rafId === 0) renderFrame(elapsed);
				});
				resizeObserver.observe(stageEl);

				sceneController = {
					startLoop,
					stopLoop,
					renderSingleFrame: () => renderFrame(elapsed)
				};
			} catch {
				webglError = true;
			}
		};

		visibilityObserver = new IntersectionObserver(
			(entries) => {
				isVisible = entries[0]?.isIntersecting ?? false;
			},
			{ threshold: 0.05 }
		);
		visibilityObserver.observe(stageEl);

		loadObserver = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					loadObserver?.disconnect();
					loadObserver = null;
					void initScene();
				}
			},
			{ rootMargin: '250px' }
		);
		loadObserver.observe(stageEl);

		return () => {
			disposed = true;
			stopLoop();
			sceneController = null;
			resizeObserver?.disconnect();
			loadObserver?.disconnect();
			visibilityObserver?.disconnect();

			if (scene) {
				scene.traverse((obj) => {
					const mesh = obj as ThreeNS.Mesh;
					if (mesh.geometry) mesh.geometry.dispose();
					const mat = mesh.material;
					if (Array.isArray(mat)) {
						mat.forEach((m) => {
							const tex = (m as ThreeNS.MeshBasicMaterial).map;
							if (tex) tex.dispose();
							m.dispose();
						});
					} else if (mat) {
						const tex = (mat as ThreeNS.MeshBasicMaterial).map;
						if (tex) tex.dispose();
						mat.dispose();
					}
				});
			}
			renderer?.dispose();
		};
	});
</script>

<figure class="fp3d" aria-label={ariaLabel}>
	<div class="fp3d__stage" bind:this={stageEl}>
		<canvas class="fp3d__canvas" bind:this={canvasEl} aria-hidden="true"></canvas>

		{#each labels as lbl (lbl.key)}
			{@const info = labelText(lbl.key)}
			{#if info.title}
				<div
					class="fp3d__pill"
					class:fp3d__pill--hub={info.tone === 'hub'}
					class:fp3d__pill--hub-active={lbl.key === 'hub' &&
						variant === 'home' &&
						(homePhase === 'hub' || homePhase === 'phone')}
					class:fp3d__pill--alert={info.tone === 'alert'}
					class:fp3d__pill--hidden={lbl.key === 'homeAlert' &&
						(homePhase === 'calm' || homePhase === 'falling')}
					style="left: {lbl.x.toFixed(2)}%; top: {lbl.y.toFixed(2)}%;"
					aria-hidden="true"
				>
					{#if info.tone === 'hub'}
						<svg class="fp3d__hub-icon" width="12" height="12" viewBox="0 0 16 16" fill="none">
							<path
								d="M8 1.5 13 3.4v4.2c0 3.2-2.1 5.8-5 6.9-2.9-1.1-5-3.7-5-6.9V3.4L8 1.5Z"
								fill="var(--color-moss)"
							/>
							<path
								d="M6.2 8.2 7.4 9.4 10 6.8"
								stroke="var(--color-alabaster)"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					{:else}
						<span class="fp3d__dot fp3d__dot--{info.tone}"></span>
					{/if}
					<span class="fp3d__pill-title">{info.title}</span>
				</div>
			{/if}
		{/each}

		{#if variant === 'home'}
			{@const isPhoneAlert = homePhase === 'phone'}
			<div class="fp3d__phone" class:fp3d__phone--alert={isPhoneAlert} aria-hidden="true">
				<div class="fp3d__phone-head">
					<svg class="fp3d__phone-icon" width="12" height="12" viewBox="0 0 16 16" fill="none">
						<rect
							x="4.25"
							y="1.5"
							width="7.5"
							height="13"
							rx="1.6"
							stroke="currentColor"
							stroke-width="1.4"
						/>
						<path
							d="M6.8 12.2h2.4"
							stroke="currentColor"
							stroke-width="1.4"
							stroke-linecap="round"
						/>
					</svg>
					<span class="fp3d__phone-label">{t.tiles.scene3d.homePhoneLabel}</span>
					<span class="fp3d__phone-time">{t.tiles.scene3d.homePhoneTime}</span>
				</div>
				<div class="fp3d__phone-title">
					<span
						class="fp3d__dot"
						class:fp3d__dot--alert={isPhoneAlert}
						class:fp3d__dot--alert-pulse={isPhoneAlert}
						class:fp3d__dot--moss={!isPhoneAlert}
					></span>
					<span>
						{isPhoneAlert
							? t.tiles.scene3d.homePhoneAlertTitle
							: t.tiles.scene3d.homePhoneCalmTitle}
					</span>
				</div>
				<div class="fp3d__phone-sub">
					<svg width="11" height="11" viewBox="0 0 16 16" fill="none">
						<path
							d="M8 1.6 13 3.5v4c0 3.1-2.1 5.7-5 6.8-2.9-1.1-5-3.7-5-6.8v-4L8 1.6Z"
							fill="currentColor"
							fill-opacity="0.16"
							stroke="currentColor"
							stroke-width="1.3"
						/>
						<path
							d="M6.1 8.1 7.4 9.4 10.1 6.7"
							stroke="currentColor"
							stroke-width="1.4"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
					<span>
						{isPhoneAlert ? t.tiles.scene3d.homePhoneAlertSub : t.tiles.scene3d.homePhoneCalmSub}
					</span>
				</div>
			</div>
		{/if}

		{#if webglError}
			<div class="fp3d__fallback">
				<span>{variant === 'home' ? t.tiles.homePhoto : t.tiles.carePhoto}</span>
			</div>
		{/if}
	</div>

	<div class="fp3d__bar">
		<span class="fp3d__badge">
			<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
				<path
					d="M4.5 7V5.2a3.5 3.5 0 0 1 7 0V7M3.5 7h9a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			<span>{footerBadge}</span>
		</span>

		<button type="button" class="fp3d__toggle" aria-pressed={!playing} onclick={togglePlayback}>
			{playing ? t.tiles.scene3d.pause : t.tiles.scene3d.play}
		</button>
	</div>
</figure>

<style>
	.fp3d {
		margin: 0;
		width: 100%;
		border: var(--border);
		border-radius: var(--radius-card);
		overflow: hidden;
		background: var(--color-alabaster);
	}

	.fp3d__stage {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 10.5;
		overflow: hidden;
		background: radial-gradient(
			ellipse at 50% 42%,
			var(--color-alabaster) 0%,
			var(--color-cream) 65%,
			var(--color-sand) 100%
		);
		container-type: inline-size;
	}

	.fp3d__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.fp3d__pill {
		position: absolute;
		transform: translate(-50%, -100%);
		z-index: 2;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 9px;
		border-radius: var(--radius-pill);
		background: rgba(250, 247, 242, 0.94);
		border: var(--border);
		box-shadow: 0 4px 12px rgba(27, 36, 34, 0.08);
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: clamp(12px, 2cqi, 13px);
		line-height: 1.2;
		letter-spacing: 0.04em;
		color: var(--color-charcoal);
		white-space: nowrap;
		pointer-events: none;
	}

	.fp3d__pill--hub {
		border-color: var(--color-teal);
		color: var(--color-teal);
		z-index: 3;
		transition:
			border-color 220ms ease,
			background-color 220ms ease,
			box-shadow 220ms ease;
	}

	.fp3d__pill--hub-active {
		border-color: var(--color-terracotta);
		color: var(--tint-terracotta-ink);
		background: rgba(246, 224, 220, 0.96);
		box-shadow: 0 6px 16px rgba(184, 74, 57, 0.16);
	}

	.fp3d__pill--alert {
		border-color: var(--color-terracotta);
		color: var(--tint-terracotta-ink);
		background: rgba(246, 224, 220, 0.95);
		transition:
			opacity 240ms ease,
			transform 240ms ease;
	}

	.fp3d__pill--hidden {
		opacity: 0;
		transform: translate(-50%, -85%);
	}

	.fp3d__hub-icon {
		flex: none;
	}

	.fp3d__dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		flex: none;
	}

	.fp3d__dot--teal {
		background: var(--color-teal);
	}

	.fp3d__dot--moss {
		background: var(--color-moss);
	}

	.fp3d__dot--alert {
		background: var(--color-terracotta);
	}

	.fp3d__dot--alert-pulse {
		box-shadow: 0 0 0 3px rgba(184, 74, 57, 0.24);
	}

	.fp3d__phone {
		position: absolute;
		left: 2.6%;
		bottom: 3.4%;
		z-index: 4;
		display: grid;
		gap: 3px;
		max-width: min(56%, 248px);
		padding: 8px 11px;
		border-radius: var(--radius-control);
		border: 1px solid rgba(46, 111, 94, 0.28);
		background: rgba(250, 247, 242, 0.95);
		box-shadow: 0 8px 20px rgba(27, 36, 34, 0.1);
		color: var(--color-charcoal);
		pointer-events: none;
		transition:
			background-color 240ms ease,
			border-color 240ms ease,
			box-shadow 240ms ease;
	}

	.fp3d__phone--alert {
		background: var(--tint-terracotta);
		border-color: var(--color-terracotta);
		box-shadow: 0 10px 24px rgba(184, 74, 57, 0.18);
		color: var(--tint-terracotta-ink);
	}

	.fp3d__phone-head {
		display: flex;
		align-items: center;
		gap: 5px;
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: clamp(10px, 1.8cqi, 11px);
		letter-spacing: 0.05em;
		line-height: 1.2;
		color: var(--color-olive);
	}

	.fp3d__phone--alert .fp3d__phone-head {
		color: var(--tint-terracotta-ink);
	}

	.fp3d__phone-icon {
		flex: none;
	}

	.fp3d__phone-time {
		margin-left: auto;
		font-weight: 500;
		opacity: 0.85;
	}

	.fp3d__phone-title {
		display: flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(11.5px, 2.15cqi, 13px);
		line-height: 1.25;
	}

	.fp3d__phone-sub {
		display: flex;
		align-items: center;
		gap: 5px;
		font-family: var(--font-body);
		font-weight: 500;
		font-size: clamp(10.5px, 1.9cqi, 12px);
		line-height: 1.25;
		color: var(--tint-moss-ink);
	}

	.fp3d__phone--alert .fp3d__phone-sub {
		color: var(--tint-terracotta-ink);
	}

	.fp3d__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: 10px 14px;
		background: var(--color-alabaster);
		border-top: var(--border);
	}

	.fp3d__badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		color: var(--color-moss);
	}

	.fp3d__toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 16px;
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-cream);
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: 0.875rem;
		cursor: pointer;
	}

	.fp3d__toggle:hover {
		background: var(--color-sand);
	}

	.fp3d__toggle:focus-visible {
		outline: var(--focus-ring);
		outline-offset: 2px;
	}

	.fp3d__fallback {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: var(--space-4);
		text-align: center;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--color-olive);
	}

	@container (max-width: 440px) {
		.fp3d__pill {
			padding: 2px 6px;
			gap: 4px;
			font-size: 10.5px;
		}

		.fp3d__phone {
			max-width: 60%;
			padding: 6px 8px;
			gap: 2px;
		}
	}
</style>
