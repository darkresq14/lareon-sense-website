import type * as ThreeNS from 'three';

type THREE = typeof ThreeNS;

export const PALETTE = {
	CREAM: 0xf6f1e7,
	SAND: 0xefe7d8,
	ALABASTER: 0xfaf7f2,
	WALL_BODY: 0xf7f2e8,
	WALL_TOP: 0xd9cfbd,
	DIVIDER: 0xded4c2,
	TEAL: 0x235d63,
	SAGE: 0x4e8a88,
	OCHRE: 0xd39b38,
	MOSS: 0x2e6f5e,
	TERRACOTTA: 0xb84a39,
	WOOD: 0xc8a97e,
	WOOD_DARK: 0xa28157,
	GLASS: 0xdce8e7,
	CHARCOAL: 0x1b2422
} as const;

export function makeMatte(
	THREE: THREE,
	color: number,
	extra?: Partial<ThreeNS.MeshStandardMaterialParameters>
): ThreeNS.MeshStandardMaterial {
	return new THREE.MeshStandardMaterial({
		color,
		roughness: 0.84,
		metalness: 0.04,
		...extra
	});
}

export function addBox(
	THREE: THREE,
	parent: ThreeNS.Object3D,
	w: number,
	h: number,
	d: number,
	x: number,
	y: number,
	z: number,
	material: ThreeNS.Material,
	castShadow = true,
	receiveShadow = true
): ThreeNS.Mesh {
	const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
	mesh.position.set(x, y, z);
	mesh.castShadow = castShadow;
	mesh.receiveShadow = receiveShadow;
	parent.add(mesh);
	return mesh;
}

/**
 * Architectural cutaway wall with a crisp warm-sand top cap strip.
 */
export function addWall(
	THREE: THREE,
	parent: ThreeNS.Object3D,
	x1: number,
	z1: number,
	x2: number,
	z2: number,
	height: number,
	thickness = 0.14
): ThreeNS.Group {
	const group = new THREE.Group();
	const dx = x2 - x1;
	const dz = z2 - z1;
	const length = Math.hypot(dx, dz);
	const angle = Math.atan2(dz, dx);

	const wallMat = makeMatte(THREE, PALETTE.WALL_BODY);
	const capMat = makeMatte(THREE, PALETTE.WALL_TOP, { roughness: 0.9 });

	const body = new THREE.Mesh(new THREE.BoxGeometry(length, height, thickness), wallMat);
	body.position.y = height / 2;
	body.castShadow = true;
	body.receiveShadow = true;
	group.add(body);

	const cap = new THREE.Mesh(
		new THREE.BoxGeometry(length + 0.01, 0.032, thickness + 0.014),
		capMat
	);
	cap.position.y = height + 0.016;
	cap.receiveShadow = true;
	group.add(cap);

	group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
	group.rotation.y = -angle;
	parent.add(group);
	return group;
}

/**
 * Wall segment with an architectural daylight window frame.
 */
export function addWindowWall(
	THREE: THREE,
	parent: ThreeNS.Object3D,
	x1: number,
	z1: number,
	x2: number,
	z2: number,
	height: number,
	thickness = 0.14
): ThreeNS.Group {
	const group = new THREE.Group();
	const dx = x2 - x1;
	const dz = z2 - z1;
	const length = Math.hypot(dx, dz);
	const angle = Math.atan2(dz, dx);

	const wallMat = makeMatte(THREE, PALETTE.WALL_BODY);
	const capMat = makeMatte(THREE, PALETTE.WALL_TOP, { roughness: 0.9 });
	const woodMat = makeMatte(THREE, PALETTE.WOOD);
	const glassMat = new THREE.MeshStandardMaterial({
		color: 0xf4efe3,
		emissive: 0xfff5dc,
		emissiveIntensity: 0.25,
		transparent: true,
		opacity: 0.55,
		roughness: 0.2
	});

	const sillH = height * 0.36;
	const winH = height * 0.46;
	const lintelH = height - sillH - winH;
	const winW = length * 0.48;
	const sideW = (length - winW) / 2;

	// Bottom sill wall
	addBox(THREE, group, length, sillH, thickness, 0, sillH / 2, 0, wallMat);
	// Top lintel
	addBox(THREE, group, length, lintelH, thickness, 0, sillH + winH + lintelH / 2, 0, wallMat);
	// Left & right piers
	addBox(THREE, group, sideW, winH, thickness, -(winW + sideW) / 2, sillH + winH / 2, 0, wallMat);
	addBox(THREE, group, sideW, winH, thickness, (winW + sideW) / 2, sillH + winH / 2, 0, wallMat);

	// Top cap
	const cap = new THREE.Mesh(
		new THREE.BoxGeometry(length + 0.01, 0.032, thickness + 0.014),
		capMat
	);
	cap.position.y = height + 0.016;
	group.add(cap);

	// Window pane + wood frame
	addBox(THREE, group, winW, winH, 0.03, 0, sillH + winH / 2, 0, glassMat, false, false);
	addBox(THREE, group, winW + 0.04, 0.05, thickness + 0.04, 0, sillH + 0.025, 0, woodMat);
	addBox(THREE, group, 0.04, winH, 0.06, 0, sillH + winH / 2, 0, woodMat, false, false);

	group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
	group.rotation.y = -angle;
	parent.add(group);
	return group;
}

export function buildBed(
	THREE: THREE,
	duvetColor: number = PALETTE.SAGE,
	withNightstand = true
): ThreeNS.Group {
	const group = new THREE.Group();
	const wood = makeMatte(THREE, PALETTE.WOOD);
	const cream = makeMatte(THREE, PALETTE.ALABASTER);
	const duvet = makeMatte(THREE, duvetColor);
	const pillow = makeMatte(THREE, PALETTE.CREAM);

	// Base frame & headboard
	addBox(THREE, group, 1.32, 0.18, 1.72, 0, 0.14, 0, wood);
	addBox(THREE, group, 1.36, 0.72, 0.09, 0, 0.42, -0.84, wood);
	// Mattress
	addBox(THREE, group, 1.24, 0.18, 1.62, 0, 0.3, 0, cream);
	// Folded duvet
	addBox(THREE, group, 1.28, 0.14, 1.12, 0, 0.36, 0.24, duvet);
	// Pillows
	addBox(THREE, group, 0.5, 0.11, 0.32, -0.3, 0.43, -0.58, pillow);
	addBox(THREE, group, 0.5, 0.11, 0.32, 0.3, 0.43, -0.58, pillow);

	if (withNightstand) {
		addBox(THREE, group, 0.44, 0.42, 0.42, 0.96, 0.21, -0.64, wood);
		// Warm lamp
		const lampBase = makeMatte(THREE, PALETTE.TEAL);
		const lampShade = new THREE.MeshStandardMaterial({
			color: PALETTE.ALABASTER,
			emissive: 0xffe0a8,
			emissiveIntensity: 0.42,
			roughness: 0.65
		});
		const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 14), lampBase);
		baseMesh.position.set(0.96, 0.5, -0.64);
		group.add(baseMesh);
		const shadeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.18, 16), lampShade);
		shadeMesh.position.set(0.96, 0.64, -0.64);
		group.add(shadeMesh);
	}

	return group;
}

export function buildArmchair(THREE: THREE, fabricColor: number = PALETTE.SAND): ThreeNS.Group {
	const group = new THREE.Group();
	const fabric = makeMatte(THREE, fabricColor);
	const cushion = makeMatte(THREE, PALETTE.OCHRE);
	const wood = makeMatte(THREE, PALETTE.WOOD_DARK);

	addBox(THREE, group, 0.78, 0.22, 0.74, 0, 0.24, 0, fabric);
	addBox(THREE, group, 0.78, 0.52, 0.18, 0, 0.48, -0.28, fabric);
	addBox(THREE, group, 0.16, 0.34, 0.7, -0.33, 0.38, 0, fabric);
	addBox(THREE, group, 0.16, 0.34, 0.7, 0.33, 0.38, 0, fabric);
	// Accent pillow
	addBox(THREE, group, 0.32, 0.26, 0.1, 0, 0.46, -0.13, cushion);

	for (const lx of [-0.3, 0.3]) {
		for (const lz of [-0.26, 0.26]) {
			addBox(THREE, group, 0.06, 0.14, 0.06, lx, 0.07, lz, wood);
		}
	}
	return group;
}

export function buildSofa(THREE: THREE, fabricColor: number = PALETTE.TEAL): ThreeNS.Group {
	const group = new THREE.Group();
	const fabric = makeMatte(THREE, fabricColor);
	const cushion = makeMatte(THREE, PALETTE.OCHRE);
	const wood = makeMatte(THREE, PALETTE.WOOD_DARK);

	addBox(THREE, group, 1.76, 0.22, 0.76, 0, 0.24, 0, fabric);
	addBox(THREE, group, 1.76, 0.48, 0.18, 0, 0.48, -0.29, fabric);
	addBox(THREE, group, 0.18, 0.34, 0.74, -0.79, 0.38, 0, fabric);
	addBox(THREE, group, 0.18, 0.34, 0.74, 0.79, 0.38, 0, fabric);
	addBox(THREE, group, 0.28, 0.24, 0.12, -0.5, 0.45, -0.12, cushion);

	for (const lx of [-0.76, 0.76]) {
		for (const lz of [-0.28, 0.28]) {
			addBox(THREE, group, 0.07, 0.14, 0.07, lx, 0.07, lz, wood);
		}
	}
	return group;
}

export function buildBookshelf(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const wood = makeMatte(THREE, PALETTE.WOOD);
	const teal = makeMatte(THREE, PALETTE.TEAL);
	const ochre = makeMatte(THREE, PALETTE.OCHRE);
	const cream = makeMatte(THREE, PALETTE.ALABASTER);

	addBox(THREE, group, 1.04, 1.06, 0.32, 0, 0.53, 0, wood);
	addBox(THREE, group, 0.92, 0.26, 0.26, 0, 0.34, 0.04, cream);
	addBox(THREE, group, 0.92, 0.26, 0.26, 0, 0.72, 0.04, cream);
	// Colorful book blocks
	addBox(THREE, group, 0.18, 0.2, 0.2, -0.26, 0.72, 0.06, teal);
	addBox(THREE, group, 0.14, 0.18, 0.2, -0.06, 0.71, 0.06, ochre);
	addBox(THREE, group, 0.22, 0.2, 0.2, 0.22, 0.34, 0.06, teal);

	return group;
}

export function buildConsoleTable(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const wood = makeMatte(THREE, PALETTE.WOOD);
	const darkWood = makeMatte(THREE, PALETTE.WOOD_DARK);

	addBox(THREE, group, 0.98, 0.08, 0.54, 0, 0.44, 0, wood);
	addBox(THREE, group, 0.88, 0.2, 0.46, 0, 0.3, 0, darkWood);
	for (const lx of [-0.38, 0.38]) {
		for (const lz of [-0.18, 0.18]) {
			addBox(THREE, group, 0.06, 0.24, 0.06, lx, 0.12, lz, darkWood);
		}
	}
	return group;
}

export function buildDiningTable(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const wood = makeMatte(THREE, PALETTE.WOOD);
	const chairMat = makeMatte(THREE, PALETTE.ALABASTER);

	addBox(THREE, group, 1.12, 0.07, 0.72, 0, 0.54, 0, wood);
	for (const lx of [-0.46, 0.46]) {
		for (const lz of [-0.26, 0.26]) {
			addBox(THREE, group, 0.06, 0.52, 0.06, lx, 0.26, lz, wood);
		}
	}
	// Two chairs
	for (const cx of [-0.72, 0.72]) {
		const dir = cx < 0 ? -1 : 1;
		addBox(THREE, group, 0.36, 0.06, 0.36, cx, 0.32, 0, chairMat);
		addBox(THREE, group, 0.06, 0.38, 0.36, cx + dir * 0.16, 0.51, 0, chairMat);
		addBox(THREE, group, 0.05, 0.32, 0.3, cx, 0.16, 0, wood);
	}
	return group;
}

export function buildBathroomFixtures(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const ceramic = makeMatte(THREE, PALETTE.ALABASTER, { roughness: 0.35 });
	const wood = makeMatte(THREE, PALETTE.WOOD);
	const sage = makeMatte(THREE, PALETTE.SAGE);
	const glass = new THREE.MeshStandardMaterial({
		color: PALETTE.GLASS,
		transparent: true,
		opacity: 0.32,
		roughness: 0.15
	});

	// Walk-in shower tray + glass panel
	addBox(THREE, group, 1.05, 0.05, 1.05, -0.58, 0.025, -0.58, ceramic);
	addBox(THREE, group, 0.03, 1.24, 1.02, -0.06, 0.62, -0.58, glass, false, false);
	// Bath mat
	addBox(THREE, group, 0.62, 0.02, 0.42, 0.28, 0.015, -0.42, sage, false, true);
	// Vanity cabinet + sink
	addBox(THREE, group, 0.72, 0.52, 0.44, 0.62, 0.26, -0.82, wood);
	addBox(THREE, group, 0.44, 0.08, 0.32, 0.62, 0.56, -0.82, ceramic);
	// Toilet
	addBox(THREE, group, 0.36, 0.34, 0.46, -0.76, 0.17, 0.48, ceramic);
	addBox(THREE, group, 0.38, 0.48, 0.18, -0.76, 0.44, 0.28, ceramic);

	return group;
}

export function buildPottedPlant(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const pot = makeMatte(THREE, PALETTE.DIVIDER);
	const leaf = makeMatte(THREE, PALETTE.MOSS);

	const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.24, 14), pot);
	potMesh.position.y = 0.12;
	potMesh.castShadow = true;
	group.add(potMesh);

	for (const [lx, ly, lz, r] of [
		[0, 0.34, 0, 0.16],
		[-0.1, 0.28, 0.06, 0.11],
		[0.11, 0.3, -0.05, 0.12]
	]) {
		const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), leaf);
		s.position.set(lx, ly, lz);
		s.castShadow = true;
		group.add(s);
	}
	return group;
}

export function buildCareStationDesk(THREE: THREE): ThreeNS.Group {
	const group = new THREE.Group();
	const body = makeMatte(THREE, PALETTE.ALABASTER);
	const top = makeMatte(THREE, PALETTE.WOOD);
	const screen = new THREE.MeshStandardMaterial({
		color: PALETTE.TEAL,
		emissive: PALETTE.SAGE,
		emissiveIntensity: 0.35,
		roughness: 0.3
	});

	// L-shaped reception counter
	addBox(THREE, group, 1.85, 0.64, 0.58, 0, 0.32, 0, body);
	addBox(THREE, group, 1.92, 0.06, 0.66, 0, 0.67, 0, top);
	addBox(THREE, group, 0.58, 0.64, 1.05, -0.64, 0.32, 0.72, body);
	addBox(THREE, group, 0.66, 0.06, 1.1, -0.64, 0.67, 0.72, top);

	// Sleek status monitor on left wing
	addBox(THREE, group, 0.46, 0.3, 0.04, -0.62, 0.9, 0.72, screen, false, false);
	addBox(THREE, group, 0.08, 0.1, 0.08, -0.62, 0.74, 0.72, body);

	return group;
}

export interface WallSensorHandle {
	group: ThreeNS.Group;
	coneMaterial: ThreeNS.ShaderMaterial;
	ledMat: ThreeNS.MeshStandardMaterial;
	sensorWorldPos: ThreeNS.Vector3;
	phase: number;
}

/**
 * Wall-mounted Lareon Sense mmWave radar puck + volumetric ShaderMaterial cone.
 */
export function buildWallSensor(
	THREE: THREE,
	position: ThreeNS.Vector3,
	lookAtTarget: ThreeNS.Vector3,
	coneColor: number = PALETTE.SAGE,
	coneLength = 2.65,
	coneRadius = 1.05,
	ledColor: number = PALETTE.TEAL,
	phase = 0
): WallSensorHandle {
	const group = new THREE.Group();
	group.position.copy(position);

	const pivot = new THREE.Group();
	// Compute direction relative to sensor position because group is not yet in scene graph
	const localTarget = lookAtTarget.clone().sub(position);
	pivot.lookAt(localTarget);
	group.add(pivot);

	// Sleek rounded wall puck facing +Z (toward room)
	const puckMat = makeMatte(THREE, PALETTE.ALABASTER, { roughness: 0.35 });
	const rimMat = makeMatte(THREE, PALETTE.DIVIDER);
	const ledMat = new THREE.MeshStandardMaterial({
		color: ledColor,
		emissive: ledColor,
		emissiveIntensity: 0.9
	});

	const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.045, 24), rimMat);
	rim.rotation.x = Math.PI / 2;
	rim.castShadow = true;
	pivot.add(rim);

	const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.06, 24), puckMat);
	puck.rotation.x = Math.PI / 2;
	puck.position.z = 0.025;
	puck.castShadow = true;
	pivot.add(puck);

	const led = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), ledMat);
	led.position.set(0, -0.05, 0.06);
	pivot.add(led);

	// Soft volumetric radar cone aligned along +Z from apex at z = 0.04
	const coneGeo = new THREE.ConeGeometry(coneRadius, coneLength, 32, 1, true);
	coneGeo.translate(0, -coneLength / 2, 0);
	coneGeo.rotateX(-Math.PI / 2);

	const coneMaterial = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
		uniforms: {
			uColor: { value: new THREE.Color(coneColor) },
			uTime: { value: 0 },
			uPhase: { value: phase },
			uStrength: { value: coneColor === PALETTE.TERRACOTTA ? 0.5 : 0.42 }
		},
		vertexShader: `
			varying vec2 vUv;
			varying vec3 vNormalView;
			varying vec3 vViewDir;
			void main() {
				vUv = uv;
				vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
				vNormalView = normalize(normalMatrix * normal);
				vViewDir = normalize(-mvPos.xyz);
				gl_Position = projectionMatrix * mvPos;
			}
		`,
		fragmentShader: `
			uniform vec3 uColor;
			uniform float uTime;
			uniform float uPhase;
			uniform float uStrength;
			varying vec2 vUv;
			varying vec3 vNormalView;
			varying vec3 vViewDir;
			void main() {
				// vUv.y is 1.0 at apex, 0.0 at wide base
				float axial = smoothstep(0.0, 0.92, vUv.y);
				float wave = 0.78 + 0.22 * sin(vUv.y * 15.0 + uTime * 2.1 + uPhase);
				float rimFade = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.65);
				float alpha = axial * wave * rimFade * uStrength;
				gl_FragColor = vec4(uColor, alpha);
			}
		`
	});

	const cone = new THREE.Mesh(coneGeo, coneMaterial);
	cone.position.z = 0.04;
	pivot.add(cone);

	return {
		group,
		coneMaterial,
		ledMat,
		sensorWorldPos: position.clone(),
		phase
	};
}

export interface HubHandle {
	group: ThreeNS.Group;
	pulseRings: ThreeNS.Mesh[];
	ledMat: ThreeNS.MeshStandardMaterial;
	anchorLocalPos: ThreeNS.Vector3;
	update: (elapsed: number, alertIntensity?: number) => void;
}

/**
 * Prominent 3D Lareon Home Hub / Local Care Hub with top privacy shield & pulsing sanctuary halo.
 */
export function buildHomeHub(
	THREE: THREE,
	shieldTexture: ThreeNS.CanvasTexture,
	variant: 'home' | 'care'
): HubHandle {
	const group = new THREE.Group();
	const isCare = variant === 'care';
	const w = isCare ? 0.64 : 0.5;
	const d = isCare ? 0.52 : 0.44;
	const h = isCare ? 0.26 : 0.22;

	const tealBase = makeMatte(THREE, PALETTE.TEAL, { roughness: 0.45 });
	const bodyMat = makeMatte(THREE, PALETTE.ALABASTER, { roughness: 0.35 });
	const shieldMat = new THREE.MeshBasicMaterial({ map: shieldTexture });
	const ledMat = new THREE.MeshStandardMaterial({
		color: PALETTE.MOSS,
		emissive: PALETTE.MOSS,
		emissiveIntensity: 0.9
	});

	// Teal architectural plinth rim
	addBox(THREE, group, w + 0.04, 0.055, d + 0.04, 0, 0.0275, 0, tealBase);
	// Alabaster upper body
	addBox(THREE, group, w, h, d, 0, 0.055 + h / 2, 0, bodyMat);
	// Top recessed privacy shield plate
	const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.64, w * 0.64), shieldMat);
	topPlate.rotation.x = -Math.PI / 2;
	topPlate.position.y = 0.055 + h + 0.005;
	group.add(topPlate);

	// Front glowing Moss Calm status light bar
	addBox(THREE, group, w * 0.48, 0.026, 0.02, 0, 0.055 + h * 0.45, d / 2 + 0.006, ledMat, false);

	// Two static concentric privacy sanctuary rings around the hub
	const pulseRings: ThreeNS.Mesh[] = [];
	const ringColors = [PALETTE.MOSS, PALETTE.TEAL];
	const ringScales = [1.05, 1.45];
	const ringOpacities = [0.34, 0.18];
	for (let i = 0; i < 2; i++) {
		const ringGeo = new THREE.RingGeometry(0.36, 0.42, 40);
		ringGeo.rotateX(-Math.PI / 2);
		const ringMat = new THREE.MeshBasicMaterial({
			color: ringColors[i],
			transparent: true,
			opacity: ringOpacities[i],
			side: THREE.DoubleSide,
			depthWrite: false
		});
		const ring = new THREE.Mesh(ringGeo, ringMat);
		ring.position.y = 0.025;
		ring.scale.set(ringScales[i], 1, ringScales[i]);
		group.add(ring);
		pulseRings.push(ring);
	}

	const anchorLocalPos = new THREE.Vector3(0, 0.055 + h + 0.04, 0);
	const calmLedColor = new THREE.Color(PALETTE.MOSS);
	const tealRingColor = new THREE.Color(PALETTE.TEAL);
	const alertColor = new THREE.Color(PALETTE.TERRACOTTA);

	function update(elapsed: number, alertIntensity = 0) {
		const intensity = Math.max(0, Math.min(1, alertIntensity));
		ledMat.color.copy(calmLedColor).lerp(alertColor, intensity);
		ledMat.emissive.copy(calmLedColor).lerp(alertColor, intensity);
		ledMat.emissiveIntensity =
			0.72 + Math.sin(elapsed * (2.2 + intensity * 3.4)) * 0.24 + intensity * 0.42;

		pulseRings.forEach((ring, idx) => {
			const speed = 0.28 + intensity * 0.22;
			const cycle = (elapsed * speed + idx * 0.5) % 1;
			const scale = 0.92 + cycle * (1.15 + intensity * 0.35);
			ring.scale.set(scale, 1, scale);
			const mat = ring.material as ThreeNS.MeshBasicMaterial;
			mat.color.copy(idx === 0 ? calmLedColor : tealRingColor).lerp(alertColor, intensity);
			mat.opacity = (1 - cycle) * (0.42 + intensity * 0.24);
		});
	}

	return { group, pulseRings, ledMat, anchorLocalPos, update };
}

export interface DataArcHandle {
	group: ThreeNS.Group;
	tubeMat: ThreeNS.MeshBasicMaterial;
	beadMat: ThreeNS.MeshBasicMaterial;
	beads: ThreeNS.Mesh[];
	curve: ThreeNS.QuadraticBezierCurve3;
	update: (elapsed: number) => void;
	setFlow: (opts: {
		tubeColor?: number;
		pulseColor?: number;
		tubeOpacity?: number;
		beadOpacity?: number;
		beadScale?: number;
		progressFn?: (idx: number) => number;
	}) => void;
}

/**
 * Curved local-only data flow arc from a wall sensor directly into the Home Hub.
 */
export function buildLocalDataArc(
	THREE: THREE,
	fromPos: ThreeNS.Vector3,
	toHubPos: ThreeNS.Vector3,
	arcHeight = 1.1,
	tubeColor: number = PALETTE.TEAL,
	pulseColor: number = PALETTE.MOSS,
	phase = 0
): DataArcHandle {
	const group = new THREE.Group();
	const mid = fromPos.clone().lerp(toHubPos, 0.5);
	mid.y = Math.max(fromPos.y, toHubPos.y) + arcHeight;

	const curve = new THREE.QuadraticBezierCurve3(fromPos.clone(), mid, toHubPos.clone());
	const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.02, 8, false);
	const tubeMat = new THREE.MeshBasicMaterial({
		color: tubeColor,
		transparent: true,
		opacity: 0.38,
		depthWrite: false
	});
	group.add(new THREE.Mesh(tubeGeo, tubeMat));

	const beads: ThreeNS.Mesh[] = [];
	const beadGeo = new THREE.SphereGeometry(0.068, 12, 12);
	const beadMat = new THREE.MeshBasicMaterial({
		color: pulseColor,
		transparent: true,
		opacity: 1
	});

	for (let i = 0; i < 2; i++) {
		const bead = new THREE.Mesh(beadGeo, beadMat);
		group.add(bead);
		beads.push(bead);
	}

	function update(elapsed: number) {
		beads.forEach((bead, idx) => {
			const t = (elapsed * 0.36 + phase + idx * 0.5) % 1;
			curve.getPoint(t, bead.position);
			const s = 0.75 + Math.sin(t * Math.PI) * 0.45;
			bead.scale.setScalar(s);
		});
	}

	function setFlow(opts: {
		tubeColor?: number;
		pulseColor?: number;
		tubeOpacity?: number;
		beadOpacity?: number;
		beadScale?: number;
		progressFn?: (idx: number) => number;
	}) {
		if (opts.tubeColor !== undefined) tubeMat.color.setHex(opts.tubeColor);
		if (opts.pulseColor !== undefined) beadMat.color.setHex(opts.pulseColor);
		if (opts.tubeOpacity !== undefined) tubeMat.opacity = opts.tubeOpacity;
		if (opts.beadOpacity !== undefined) {
			beadMat.opacity = opts.beadOpacity;
			beads.forEach((b) => {
				b.visible = opts.beadOpacity! > 0.02;
			});
		}
		if (opts.progressFn) {
			const baseScale = opts.beadScale ?? 1;
			beads.forEach((bead, idx) => {
				const t = Math.max(0, Math.min(1, opts.progressFn!(idx)));
				curve.getPoint(t, bead.position);
				const s = (0.75 + Math.sin(t * Math.PI) * 0.45) * baseScale;
				bead.scale.setScalar(s);
			});
		}
	}

	return { group, tubeMat, beadMat, beads, curve, update, setFlow };
}

export interface PresenceRingHandle {
	group: ThreeNS.Group;
	fillMat: ThreeNS.MeshBasicMaterial;
	outerMat: ThreeNS.MeshBasicMaterial;
	innerMat: ThreeNS.MeshBasicMaterial;
	outer: ThreeNS.Mesh;
	inner: ThreeNS.Mesh;
	update: (elapsed: number) => void;
}

/**
 * Concentric floor presence indicator beneath a senior pictogram (no radar ring on pets).
 */
export function buildPresenceRing(
	THREE: THREE,
	color: number,
	radius = 0.58,
	phase = 0
): PresenceRingHandle {
	const group = new THREE.Group();

	const fillGeo = new THREE.CircleGeometry(radius * 0.92, 32);
	fillGeo.rotateX(-Math.PI / 2);
	const fillMat = new THREE.MeshBasicMaterial({
		color,
		transparent: true,
		opacity: 0.14,
		depthWrite: false
	});
	group.add(new THREE.Mesh(fillGeo, fillMat));

	const outerGeo = new THREE.RingGeometry(radius * 0.88, radius * 0.98, 36);
	outerGeo.rotateX(-Math.PI / 2);
	const outerMat = new THREE.MeshBasicMaterial({
		color,
		transparent: true,
		opacity: 0.68,
		side: THREE.DoubleSide,
		depthWrite: false
	});
	const outer = new THREE.Mesh(outerGeo, outerMat);
	outer.position.y = 0.008;
	group.add(outer);

	const innerGeo = new THREE.RingGeometry(radius * 0.56, radius * 0.63, 32);
	innerGeo.rotateX(-Math.PI / 2);
	const innerMat = new THREE.MeshBasicMaterial({
		color,
		transparent: true,
		opacity: 0.45,
		side: THREE.DoubleSide,
		depthWrite: false
	});
	const inner = new THREE.Mesh(innerGeo, innerMat);
	inner.position.y = 0.008;
	group.add(inner);

	function update(elapsed: number) {
		const pulse = 1 + Math.sin(elapsed * 1.5 + phase) * 0.045;
		outer.scale.set(pulse, 1, pulse);
		outerMat.opacity = 0.52 + Math.sin(elapsed * 1.5 + phase) * 0.18;
	}

	return { group, fillMat, outerMat, innerMat, outer, inner, update };
}
