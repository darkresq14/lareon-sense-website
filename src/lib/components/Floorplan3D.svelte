<script lang="ts">
	import { onMount } from 'svelte';
	import type * as ThreeNS from 'three';
	import type { Dictionary } from '#lib/i18n';
	import { buildCareScene } from './floorplan/buildCareScene';
	import { buildHomeScene } from './floorplan/buildHomeScene';

	let { variant, t }: { variant: 'home' | 'care'; t: Dictionary } = $props();

	let stageEl: HTMLDivElement | undefined = $state();
	let canvasEl: HTMLCanvasElement | undefined = $state();
	let playing = $state(true);
	let webglError = $state(false);
	let isVisible = $state(false);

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
		let elapsed = 0;
		let lastTs = 0;
		let pointerX = 0;
		let pointerY = 0;
		let smoothPX = 0;
		let smoothPY = 0;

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

		const onPointerMove = (e: PointerEvent) => {
			if (!stageEl) return;
			const rect = stageEl.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;
			pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
			pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
		};

		const onPointerLeave = () => {
			pointerX = 0;
			pointerY = 0;
		};

		stageEl.addEventListener('pointermove', onPointerMove);
		stageEl.addEventListener('pointerleave', onPointerLeave);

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
				renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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

				const { target, distance, baseAzimuth, baseElevation } = built.cameraConfig;
				const camera = new THREE.PerspectiveCamera(27, 16 / 11, 0.5, 80);
				const projVec = new THREE.Vector3();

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
					smoothPX += (pointerX - smoothPX) * 0.06;
					smoothPY += (pointerY - smoothPY) * 0.06;

					const azim = baseAzimuth + Math.sin(timeSec * 0.22) * 0.16 + smoothPX * 0.04;
					const elev = baseElevation + Math.sin(timeSec * 0.14) * 0.03 + smoothPY * 0.025;

					const cosE = Math.cos(elev);
					camera.position.set(
						target.x + distance * cosE * Math.sin(azim),
						target.y + distance * Math.sin(elev),
						target.z + distance * cosE * Math.cos(azim)
					);
					camera.lookAt(target);

					built.update(timeSec);
					renderer.render(scene, camera);

					const nextLabels: ProjectedLabel[] = [];
					for (const [key, anchor] of Object.entries(built.labelAnchors)) {
						projVec.copy(anchor).project(camera);
						const x = Math.min(88, Math.max(12, (projVec.x * 0.5 + 0.5) * 100));
						const y = Math.min(86, Math.max(16, (-projVec.y * 0.5 + 0.5) * 100));
						nextLabels.push({ key, x, y });
					}
					labels = nextLabels;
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
				renderFrame(0);

				resizeObserver = new ResizeObserver(() => {
					updateSize();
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
			stageEl?.removeEventListener('pointermove', onPointerMove);
			stageEl?.removeEventListener('pointerleave', onPointerLeave);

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
					class:fp3d__pill--alert={info.tone === 'alert'}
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
	}

	.fp3d__pill--alert {
		border-color: var(--color-terracotta);
		color: var(--color-terracotta);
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

	.fp3d__dot--alert {
		background: var(--color-terracotta);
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

	@container (max-width: 420px) {
		.fp3d__pill {
			padding: 3px 7px;
		}
	}
</style>
