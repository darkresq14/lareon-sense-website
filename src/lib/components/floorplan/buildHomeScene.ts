import type * as ThreeNS from 'three';
import {
	createDadWalkingTexture,
	createHubShieldTexture,
	createPictogramStandee,
	createSeniorFallCheckTexture,
	createTileFloorTexture,
	createWoodFloorTexture
} from './pictograms';
import {
	PALETTE,
	addBox,
	addWall,
	addWindowWall,
	buildArmchair,
	buildBathroomFixtures,
	buildBed,
	buildBookshelf,
	buildConsoleTable,
	buildDiningTable,
	buildHomeHub,
	buildLocalDataArc,
	buildPottedPlant,
	buildPresenceRing,
	buildSofa,
	buildWallSensor,
	makeMatte
} from './primitives';

type THREE = typeof ThreeNS;

export type HomeStoryPhase = 'calm' | 'falling' | 'detected' | 'hub' | 'phone';

export interface FloorplanSceneState {
	phase: HomeStoryPhase;
	alertVisible: number;
	hubActive: number;
	phoneAlert: number;
}

export interface FloorplanSceneResult {
	root: ThreeNS.Group;
	cameraConfig: {
		target: ThreeNS.Vector3;
		distance: number;
		baseAzimuth: number;
		baseElevation: number;
	};
	labelAnchors: Record<string, ThreeNS.Vector3>;
	initialElapsed?: number;
	update: (elapsed: number) => FloorplanSceneState | void;
}

function clamp01(v: number): number {
	return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
	const t = clamp01((x - edge0) / (edge1 - edge0));
	return t * t * (3 - 2 * t);
}

export function buildHomeScene(THREE: THREE): FloorplanSceneResult {
	const root = new THREE.Group();

	const woodTex = createWoodFloorTexture(THREE);
	const tileTex = createTileFloorTexture(THREE);
	const standingTex = createDadWalkingTexture(THREE, { main: '#D39B38', accent: '#B88226' });
	const fallenTex = createSeniorFallCheckTexture(THREE);
	const shieldTex = createHubShieldTexture(THREE);

	const plinthEdgeMat = makeMatte(THREE, PALETTE.DIVIDER);
	const woodFloorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 });
	const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78 });
	const rugMat = makeMatte(THREE, PALETTE.CREAM, { roughness: 0.95 });

	// L-shaped apartment plinth & floor slabs
	// 1) Back-left Bathroom + Center Bedroom block: x [-4.4..1.8], z [-3.4..-0.2]
	addBox(THREE, root, 6.4, 0.22, 3.4, -1.3, -0.11, -1.8, plinthEdgeMat, false, true);
	addBox(THREE, root, 2.8, 0.04, 3.2, -3.0, 0.01, -1.8, tileFloorMat, false, true);
	addBox(THREE, root, 3.4, 0.04, 3.2, 0.1, 0.01, -1.8, woodFloorMat, false, true);

	// 2) Right & front-right Living Room L-wing
	addBox(THREE, root, 6.2, 0.22, 3.6, 1.4, -0.11, 1.5, plinthEdgeMat, false, true);
	addBox(THREE, root, 2.8, 0.22, 3.4, 3.1, -0.11, -1.8, plinthEdgeMat, false, true);
	addBox(THREE, root, 6.0, 0.04, 3.4, 1.4, 0.01, 1.5, woodFloorMat, false, true);
	addBox(THREE, root, 2.6, 0.04, 3.2, 3.1, 0.01, -1.8, woodFloorMat, false, true);

	// Cream living room rug
	addBox(THREE, root, 2.7, 0.02, 2.35, 1.65, 0.035, 1.45, rugMat, false, true);

	// Exterior & interior cutaway walls
	const wallH = 1.58;
	const lowH = 0.42;

	// Back perimeter wall
	addWall(THREE, root, -4.4, -3.4, -1.6, -3.4, wallH);
	addWindowWall(THREE, root, -1.6, -3.4, 1.8, -3.4, wallH);
	addWindowWall(THREE, root, 1.8, -3.4, 4.4, -3.4, wallH);

	// Left & right perimeter walls
	addWall(THREE, root, -4.4, -3.4, -4.4, -0.2, wallH);
	addWall(THREE, root, 4.4, -3.4, 4.4, 0.4, wallH);
	addWall(THREE, root, 4.4, 0.4, 4.4, 3.2, lowH);

	// Front low cutaway walls
	addWall(THREE, root, -4.4, -0.2, -1.6, -0.2, lowH);
	addWall(THREE, root, -1.6, -0.2, -1.6, 3.2, lowH);
	addWall(THREE, root, -1.6, 3.2, 4.4, 3.2, lowH);

	// Interior partition walls with doorways
	addWall(THREE, root, -1.6, -3.4, -1.6, -1.3, wallH);
	addWall(THREE, root, 1.8, -3.4, 1.8, -1.2, wallH);
	addWall(THREE, root, -1.6, -0.2, -0.1, -0.2, wallH * 0.72);

	// --- Furniture ---
	const bath = buildBathroomFixtures(THREE);
	bath.position.set(-3.0, 0.02, -1.85);
	root.add(bath);

	const bed = buildBed(THREE, PALETTE.SAGE, true);
	bed.position.set(-0.35, 0.02, -2.35);
	root.add(bed);

	const sofa = buildSofa(THREE, PALETTE.TEAL);
	sofa.position.set(1.5, 0.02, 2.55);
	sofa.rotation.y = Math.PI;
	root.add(sofa);

	// Shifted slightly right so the central living-room rug stays open for the single resident
	const armchair = buildArmchair(THREE, PALETTE.SAND);
	armchair.position.set(3.42, 0.02, 0.92);
	armchair.rotation.y = -Math.PI * 0.62;
	root.add(armchair);

	const bookshelf = buildBookshelf(THREE);
	bookshelf.position.set(3.1, 0.02, -3.05);
	root.add(bookshelf);

	const dining = buildDiningTable(THREE);
	dining.position.set(3.05, 0.02, -1.25);
	root.add(dining);

	const plant = buildPottedPlant(THREE);
	plant.position.set(3.95, 0.02, 0.25);
	root.add(plant);

	// Console table + HOME HUB prominently at the open central threshold
	const hubPos = new THREE.Vector3(-0.92, 0.02, 0.88);
	const consoleTable = buildConsoleTable(THREE);
	consoleTable.position.copy(hubPos);
	root.add(consoleTable);

	const hub = buildHomeHub(THREE, shieldTex, 'home');
	hub.group.position.set(hubPos.x, 0.5, hubPos.z);
	root.add(hub.group);
	const hubTargetPos = hub.group.position.clone().add(hub.anchorLocalPos);

	// --- Single Resident in Living Room (standing -> falls -> detected -> Hub -> Phone) ---
	const fallPos = new THREE.Vector3(1.55, 0.04, 0.92);
	const residentRing = buildPresenceRing(THREE, PALETTE.TEAL, 0.66, 0.4);
	residentRing.group.position.copy(fallPos);
	root.add(residentRing.group);

	// Expanding Terracotta alert ripple ring on the floor
	const alertRippleGeo = new THREE.RingGeometry(0.62, 0.7, 40);
	alertRippleGeo.rotateX(-Math.PI / 2);
	const alertRippleMat = new THREE.MeshBasicMaterial({
		color: PALETTE.TERRACOTTA,
		transparent: true,
		opacity: 0,
		side: THREE.DoubleSide,
		depthWrite: false
	});
	const alertRipple = new THREE.Mesh(alertRippleGeo, alertRippleMat);
	alertRipple.position.set(fallPos.x, fallPos.y + 0.015, fallPos.z);
	alertRipple.visible = false;
	root.add(alertRipple);

	const standingStandee = createPictogramStandee(THREE, standingTex, 1.14, 1.28);
	standingStandee.position.copy(fallPos);
	root.add(standingStandee);

	const fallenStandee = createPictogramStandee(THREE, fallenTex, 1.48, 1.25);
	fallenStandee.position.copy(fallPos);
	fallenStandee.renderOrder = 1;
	root.add(fallenStandee);

	const standingSprite = standingStandee.userData.sprite as ThreeNS.Sprite;
	const standingShadow = standingStandee.userData.shadow as ThreeNS.Mesh;
	const fallenSprite = fallenStandee.userData.sprite as ThreeNS.Sprite;
	const fallenShadow = fallenStandee.userData.shadow as ThreeNS.Mesh;
	fallenSprite.renderOrder = 1;

	// Soft, discreet Terracotta radar aura dome covering the fallen resident
	const fallDomeRadius = 0.8;
	const fallDomeGeo = new THREE.SphereGeometry(
		fallDomeRadius,
		32,
		20,
		0,
		Math.PI * 2,
		0,
		Math.PI * 0.5
	);
	const fallDomeMat = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.FrontSide,
		uniforms: {
			uColor: { value: new THREE.Color(PALETTE.TERRACOTTA) },
			uStrength: { value: 0 },
			uTime: { value: 0 }
		},
		vertexShader: `
			varying vec3 vNormalView;
			varying vec3 vViewDir;
			varying float vLocalY;
			void main() {
				vLocalY = position.y / 0.8;
				vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
				vNormalView = normalize(normalMatrix * normal);
				vViewDir = normalize(-mvPos.xyz);
				gl_Position = projectionMatrix * mvPos;
			}
		`,
		fragmentShader: `
			uniform vec3 uColor;
			uniform float uStrength;
			uniform float uTime;
			varying vec3 vNormalView;
			varying vec3 vViewDir;
			varying float vLocalY;
			void main() {
				float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
				float fresnel = pow(1.0 - ndotv, 1.85);
				float pulse = 0.88 + 0.12 * sin(uTime * 3.8);
				float alpha = (0.025 + fresnel * 0.15) * smoothstep(0.0, 0.28, vLocalY) * uStrength * pulse;
				gl_FragColor = vec4(uColor, alpha);
			}
		`
	});
	const fallDome = new THREE.Mesh(fallDomeGeo, fallDomeMat);
	fallDome.position.copy(fallPos);
	fallDome.renderOrder = 2;
	fallDome.visible = false;
	root.add(fallDome);

	// --- Wall-Mounted Radar Sensors + Volumetric Cones ---
	const sensorBath = buildWallSensor(
		THREE,
		new THREE.Vector3(-4.22, 1.32, -3.22),
		new THREE.Vector3(-2.65, 0.15, -1.45),
		PALETTE.SAGE,
		2.55,
		0.95,
		PALETTE.TEAL,
		0
	);
	root.add(sensorBath.group);

	const sensorBed = buildWallSensor(
		THREE,
		new THREE.Vector3(1.62, 1.34, -3.22),
		new THREE.Vector3(-0.05, 0.2, -1.45),
		PALETTE.SAGE,
		2.65,
		1.0,
		PALETTE.TEAL,
		1.8
	);
	root.add(sensorBed.group);

	const sensorLiving = buildWallSensor(
		THREE,
		new THREE.Vector3(4.22, 1.34, -3.22),
		new THREE.Vector3(1.55, 0.08, 0.92),
		PALETTE.SAGE,
		7.2,
		2.05,
		PALETTE.TEAL,
		3.4
	);
	root.add(sensorLiving.group);

	// --- Local Data Arcs flowing from room sensors into the Home Hub ---
	const arcBath = buildLocalDataArc(
		THREE,
		sensorBath.sensorWorldPos,
		hubTargetPos,
		1.15,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.1
	);
	const arcBed = buildLocalDataArc(
		THREE,
		sensorBed.sensorWorldPos,
		hubTargetPos,
		1.05,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.42
	);
	const arcLiving = buildLocalDataArc(
		THREE,
		sensorLiving.sensorWorldPos,
		hubTargetPos,
		1.35,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.75
	);
	root.add(arcBath.group, arcBed.group, arcLiving.group);

	// Pre-allocated colors for zero-GC frame updates
	const sageColor = new THREE.Color(PALETTE.SAGE);
	const tealColor = new THREE.Color(PALETTE.TEAL);
	const mossColor = new THREE.Color(PALETTE.MOSS);
	const terracottaColor = new THREE.Color(PALETTE.TERRACOTTA);
	const workColor = new THREE.Color();

	const LOOP = 9.0;

	function update(elapsed: number): FloorplanSceneState {
		const t = ((elapsed % LOOP) + LOOP) % LOOP;

		let phase: HomeStoryPhase = 'calm';
		if (t >= 4.1 && t < 8.3) phase = 'phone';
		else if (t >= 2.9 && t < 4.1) phase = 'hub';
		else if (t >= 2.0 && t < 2.9) phase = 'detected';
		else if (t >= 1.4 && t < 2.0) phase = 'falling';

		const fallIn = smoothstep(1.4, 2.0, t);
		const resetOut = smoothstep(8.35, 8.95, t);
		const fallProgress = fallIn * (1 - resetOut);

		const alertLevel = smoothstep(2.0, 2.35, t) * (1 - smoothstep(8.3, 8.85, t));
		const hubLevel = smoothstep(2.9, 3.35, t) * (1 - smoothstep(8.3, 8.85, t));
		const phoneLevel = smoothstep(4.1, 4.45, t) * (1 - smoothstep(8.3, 8.85, t));

		// 1) Resident standee cross-fade & tilt
		const standingOpacity = 1 - fallProgress;
		const fallenOpacity = fallProgress;

		standingStandee.visible = standingOpacity > 0.01;
		standingSprite.material.opacity = standingOpacity;
		standingSprite.material.rotation = t < 5 ? -0.32 * fallIn * (1 - fallProgress * 0.15) : 0;
		standingSprite.position.y = 0.02 - 0.14 * fallProgress;
		(standingShadow.material as ThreeNS.MeshBasicMaterial).opacity = 0.18 * standingOpacity;

		fallenStandee.visible = fallenOpacity > 0.01;
		fallenSprite.material.opacity = fallenOpacity;
		(fallenShadow.material as ThreeNS.MeshBasicMaterial).opacity = 0.18 * fallenOpacity;

		// 2) Resident floor ring + expanding Terracotta ripple
		residentRing.update(elapsed);
		workColor.copy(tealColor).lerp(terracottaColor, alertLevel);
		residentRing.fillMat.color.copy(workColor);
		residentRing.outerMat.color.copy(workColor);
		residentRing.innerMat.color.copy(workColor);
		residentRing.fillMat.opacity = 0.14 + alertLevel * 0.12;
		residentRing.innerMat.opacity = 0.45 + alertLevel * 0.25;

		if (alertLevel > 0.02) {
			alertRipple.visible = true;
			const rippleCycle = (elapsed * 0.95) % 1;
			const s = 1 + rippleCycle * 0.85;
			alertRipple.scale.set(s, 1, s);
			alertRippleMat.opacity = (1 - rippleCycle) * 0.65 * alertLevel;

			fallDome.visible = true;
			fallDomeMat.uniforms.uStrength.value = alertLevel;
			fallDomeMat.uniforms.uTime.value = elapsed;
		} else {
			alertRipple.visible = false;
			alertRippleMat.opacity = 0;

			fallDome.visible = false;
			fallDomeMat.uniforms.uStrength.value = 0;
		}

		// 3) Sensors: calm Sage/Teal in bath & bed; living sensor lights up Terracotta on fall
		sensorBath.coneMaterial.uniforms.uTime.value = elapsed;
		sensorBed.coneMaterial.uniforms.uTime.value = elapsed;
		sensorLiving.coneMaterial.uniforms.uTime.value = elapsed * (1 + alertLevel * 0.8);

		workColor.copy(sageColor).lerp(terracottaColor, alertLevel);
		sensorLiving.coneMaterial.uniforms.uColor.value.copy(workColor);
		sensorLiving.coneMaterial.uniforms.uStrength.value = 0.34 + alertLevel * 0.18;

		workColor.copy(tealColor).lerp(terracottaColor, alertLevel);
		sensorLiving.ledMat.color.copy(workColor);
		sensorLiving.ledMat.emissive.copy(workColor);
		sensorLiving.ledMat.emissiveIntensity = 0.9 + alertLevel * 0.6;

		// 4) Local data arcs
		arcBath.update(elapsed);
		arcBed.update(elapsed);

		workColor.copy(tealColor).lerp(terracottaColor, hubLevel);
		arcLiving.tubeMat.color.copy(workColor);
		arcLiving.tubeMat.opacity = 0.36 + hubLevel * 0.44;
		workColor.copy(mossColor).lerp(terracottaColor, hubLevel);
		arcLiving.beadMat.color.copy(workColor);
		arcLiving.setFlow({
			beadOpacity: 0.95,
			beadScale: 1 + hubLevel * 0.38,
			progressFn: (idx) => (elapsed * 0.45 + 0.75 + idx * 0.5) % 1
		});

		// 5) Home Hub pulse
		hub.update(elapsed, hubLevel);

		return {
			phase,
			alertVisible: alertLevel,
			hubActive: hubLevel,
			phoneAlert: phoneLevel
		};
	}

	return {
		root,
		cameraConfig: {
			target: new THREE.Vector3(-0.1, 0.44, 0.06),
			distance: 18.0,
			baseAzimuth: 0.54,
			baseElevation: 0.57
		},
		labelAnchors: {
			hub: new THREE.Vector3(hubPos.x - 1.0, 0.62, hubPos.z + 0.55),
			bath: new THREE.Vector3(-3.05, 1.58, -2.1),
			homeAlert: new THREE.Vector3(fallPos.x + 1.15, 1.4, fallPos.z - 0.22)
		},
		initialElapsed: 5.6,
		update
	};
}
