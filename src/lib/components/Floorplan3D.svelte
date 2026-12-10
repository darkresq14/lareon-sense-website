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
	let isVisible = $state(true);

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

	function labelText(key: string): { title: string; sub?: string; tone: string } {
		const s = t.tiles.scene3d;
		switch (key) {
			case 'hub':
				return variant === 'home'
					? { title: s.homeHub, sub: s.homeHubSub, tone: 'hub' }
					: { title: s.careHub, sub: s.careHubSub, tone: 'hub' };
			case 'bath':
				return { title: s.homeBath, tone: 'teal' };
			case 'dad':
				return { title: s.homeDad, tone: 'teal' };
			case 'mum':
				return { title: s.homeMum, tone: 'ochre' };
			case 'doubleRoom':
				return { title: s.careDouble, tone: 'teal' };
			case 'privacy':
				return { title: s.carePrivacy, tone: 'moss' };
			case 'alert':
				return { title: s.careAlert, tone: 'alert' };
			default:
				return { title: '', tone: 'teal' };
		}
	}

	onMount(() => {
		if (!stageEl || !canvasEl) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reducedMotion) {
			playing = false;
		}

		let disposed = false;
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
		let intersectionObserver: IntersectionObserver | null = null;
		let renderSingleFrame: (() => void) | null = null;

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

		(async () => {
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
				sun.shadow.mapSize.set(1024, 1024);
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

				renderSingleFrame = () => renderFrame(elapsed);
				updateSize();
				renderFrame(0);

				resizeObserver = new ResizeObserver(() => {
					updateSize();
					if (!playing) renderFrame(elapsed);
				});
				resizeObserver.observe(stageEl);

				intersectionObserver = new IntersectionObserver(
					(entries) => {
						isVisible = entries[0]?.isIntersecting ?? true;
					},
					{ threshold: 0.05 }
				);
				intersectionObserver.observe(stageEl);

				const loop = (ts: number) => {
					if (disposed) return;
					if (lastTs === 0) lastTs = ts;
					const dt = Math.min(0.05, (ts - lastTs) / 1000);
					lastTs = ts;

					if (playing && isVisible) {
						elapsed += dt;
						renderFrame(elapsed);
					}
					rafId = requestAnimationFrame(loop);
				};
				rafId = requestAnimationFrame(loop);
			} catch {
				webglError = true;
			}
		})();

		$effect(() => {
			if (!playing && renderSingleFrame) {
				renderSingleFrame();
			}
		});

		return () => {
			disposed = true;
			cancelAnimationFrame(rafId);
			resizeObserver?.disconnect();
			intersectionObserver?.disconnect();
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

		<div class="fp3d__badge" aria-hidden="true">
			<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
				<path
					d="M4.5 7V5.2a3.5 3.5 0 0 1 7 0V7M3.5 7h9a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			<span>{t.tiles.scene3d.badgeLocal}</span>
		</div>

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
						<svg class="fp3d__hub-icon" width="13" height="13" viewBox="0 0 16 16" fill="none">
							<path
								d="M8 1.5 13 3.4v4.2c0 3.2-2.1 5.8-5 6.9-2.9-1.1-5-3.7-5-6.9V3.4L8 1.5Z"
								fill="#2E6F5E"
							/>
							<path
								d="M6.2 8.2 7.4 9.4 10 6.8"
								stroke="#FAF7F2"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					{:else}
						<span class="fp3d__dot fp3d__dot--{info.tone}"></span>
					{/if}
					<span class="fp3d__pill-text">
						<span class="fp3d__pill-title">{info.title}</span>
						{#if info.sub}
							<span class="fp3d__pill-sub">{info.sub}</span>
						{/if}
					</span>
				</div>
			{/if}
		{/each}

		{#if webglError}
			<div class="fp3d__fallback">
				<span>{variant === 'home' ? t.tiles.homePhoto : t.tiles.carePhoto}</span>
			</div>
		{/if}

		<button type="button" class="fp3d__toggle" aria-pressed={!playing} onclick={togglePlayback}>
			{playing ? t.tiles.scene3d.pause : t.tiles.scene3d.play}
		</button>
	</div>
</figure>

<style>
	.fp3d {
		margin: 0;
		width: 100%;
	}

	.fp3d__stage {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 11;
		overflow: hidden;
		border: var(--border);
		border-radius: var(--radius-card);
		background: radial-gradient(ellipse at 50% 42%, #faf7f2 0%, #f3ece0 65%, #e9dfd0 100%);
		container-type: inline-size;
	}

	.fp3d__canvas {
		display: block;
		width: 100%;
		height: 100%;
	}

	.fp3d__badge {
		position: absolute;
		top: 12px;
		left: 12px;
		z-index: 3;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 11px;
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		border: var(--border);
		box-shadow: 0 4px 12px rgba(27, 36, 34, 0.08);
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: clamp(10px, 1.9cqi, 12px);
		letter-spacing: 0.05em;
		color: var(--color-moss);
		pointer-events: none;
	}

	.fp3d__pill {
		position: absolute;
		transform: translate(-50%, -100%);
		z-index: 2;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		border-radius: var(--radius-pill);
		background: rgba(250, 247, 242, 0.96);
		border: var(--border);
		box-shadow: 0 6px 16px rgba(27, 36, 34, 0.1);
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: clamp(9.5px, 1.8cqi, 12px);
		line-height: 1.25;
		letter-spacing: 0.04em;
		color: var(--color-charcoal);
		white-space: nowrap;
		pointer-events: none;
	}

	.fp3d__pill--hub {
		border-color: var(--color-teal);
		border-radius: 12px;
		padding: 5px 11px;
		color: var(--color-teal);
		box-shadow: 0 8px 22px rgba(35, 93, 99, 0.16);
		z-index: 3;
	}

	.fp3d__pill--alert {
		border-color: var(--color-terracotta);
		color: var(--color-terracotta);
	}

	.fp3d__pill-text {
		display: grid;
		gap: 1px;
	}

	.fp3d__pill-sub {
		font-family: var(--font-body);
		font-weight: 500;
		font-size: clamp(9.5px, 1.65cqi, 11px);
		letter-spacing: 0;
		color: var(--color-olive);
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

	.fp3d__dot--ochre {
		background: var(--color-ochre);
	}

	.fp3d__dot--moss {
		background: var(--color-moss);
	}

	.fp3d__dot--alert {
		background: var(--color-terracotta);
	}

	.fp3d__toggle {
		position: absolute;
		left: 12px;
		bottom: 12px;
		z-index: 4;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 40px;
		padding: 0 14px;
		border: var(--border);
		border-radius: var(--radius-pill);
		background: var(--color-alabaster);
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: 0.9375rem;
		cursor: pointer;
		box-shadow: 0 4px 12px rgba(27, 36, 34, 0.08);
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
		.fp3d__pill-sub {
			display: none;
		}

		.fp3d__pill {
			padding: 3px 7px;
		}

		.fp3d__badge {
			top: 8px;
			left: 8px;
			padding: 4px 8px;
		}

		.fp3d__toggle {
			left: 8px;
			bottom: 8px;
			min-height: 36px;
			padding: 0 12px;
			font-size: 0.875rem;
		}
	}
</style>
