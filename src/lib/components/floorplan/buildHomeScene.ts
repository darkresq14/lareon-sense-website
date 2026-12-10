import type * as ThreeNS from 'three';
import {
	createDadWalkingTexture,
	createHubShieldTexture,
	createMumReadingTexture,
	createPictogramStandee,
	createTileFloorTexture,
	createWoodFloorTexture,
	createYorkieTexture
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

export interface FloorplanSceneResult {
	root: ThreeNS.Group;
	cameraConfig: {
		target: ThreeNS.Vector3;
		distance: number;
		baseAzimuth: number;
		baseElevation: number;
	};
	labelAnchors: Record<string, ThreeNS.Vector3>;
	update: (elapsed: number) => void;
}

export function buildHomeScene(THREE: THREE): FloorplanSceneResult {
	const root = new THREE.Group();

	const woodTex = createWoodFloorTexture(THREE);
	const tileTex = createTileFloorTexture(THREE);
	const mumTex = createMumReadingTexture(THREE);
	const dadTex = createDadWalkingTexture(THREE);
	const yorkieTex = createYorkieTexture(THREE);
	const shieldTex = createHubShieldTexture(THREE);

	const plinthEdgeMat = makeMatte(THREE, PALETTE.DIVIDER);
	const woodFloorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 });
	const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78 });
	const rugMat = makeMatte(THREE, PALETTE.CREAM, { roughness: 0.95 });

	// L-shaped apartment plinth & floor slabs
	// 1) Back-left Bathroom + Center Bedroom block: x [-4.4..1.8], z [-3.4..-0.2] -> w=6.2, d=3.2, cx=-1.3, cz=-1.8
	addBox(THREE, root, 6.4, 0.22, 3.4, -1.3, -0.11, -1.8, plinthEdgeMat, false, true);
	// Bathroom floor: x [-4.4..-1.6], z [-3.4..-0.2] -> w=2.8, d=3.2, cx=-3.0, cz=-1.8
	addBox(THREE, root, 2.8, 0.04, 3.2, -3.0, 0.01, -1.8, tileFloorMat, false, true);
	// Bedroom floor: x [-1.6..1.8], z [-3.4..-0.2] -> w=3.4, d=3.2, cx=0.1, cz=-1.8
	addBox(THREE, root, 3.4, 0.04, 3.2, 0.1, 0.01, -1.8, woodFloorMat, false, true);

	// 2) Right & front-right Living Room L-wing: x [-1.6..4.4], z [-0.2..3.2] + x [1.8..4.4], z [-3.4..-0.2]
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

	// Front low cutaway walls (keep interior completely open)
	addWall(THREE, root, -4.4, -0.2, -1.6, -0.2, lowH);
	addWall(THREE, root, -1.6, -0.2, -1.6, 3.2, lowH);
	addWall(THREE, root, -1.6, 3.2, 4.4, 3.2, lowH);

	// Interior partition walls with doorways
	// Bathroom / Bedroom partition with doorway gap
	addWall(THREE, root, -1.6, -3.4, -1.6, -1.3, wallH);
	// Bedroom / Living partition with wide hallway opening
	addWall(THREE, root, 1.8, -3.4, 1.8, -1.2, wallH);
	// Bedroom front partial divider wall (leaves center hallway open for Home Hub)
	addWall(THREE, root, -1.6, -0.2, -0.1, -0.2, wallH * 0.72);

	// --- Furniture ---
	// Bathroom
	const bath = buildBathroomFixtures(THREE);
	bath.position.set(-3.0, 0.02, -1.85);
	root.add(bath);

	// Bedroom
	const bed = buildBed(THREE, PALETTE.SAGE, true);
	bed.position.set(-0.35, 0.02, -2.35);
	root.add(bed);

	// Living Room
	const sofa = buildSofa(THREE, PALETTE.TEAL);
	sofa.position.set(1.5, 0.02, 2.55);
	sofa.rotation.y = Math.PI;
	root.add(sofa);

	const armchair = buildArmchair(THREE, PALETTE.SAND);
	armchair.position.set(2.75, 0.02, 0.78);
	armchair.rotation.y = -Math.PI * 0.65;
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

	// --- Hero-style Pictogram Standees & Presence Rings ---
	const dadPos = new THREE.Vector3(0.92, 0.02, -1.22);
	const dadRing = buildPresenceRing(THREE, PALETTE.TEAL, 0.56, 0.4);
	dadRing.group.position.copy(dadPos);
	root.add(dadRing.group);

	const dadStandee = createPictogramStandee(THREE, dadTex, 1.18, 1.32);
	dadStandee.position.copy(dadPos);
	root.add(dadStandee);

	const mumPos = new THREE.Vector3(2.35, 0.02, 0.92);
	const mumRing = buildPresenceRing(THREE, PALETTE.OCHRE, 0.62, 1.7);
	mumRing.group.position.copy(mumPos);
	root.add(mumRing.group);

	const mumStandee = createPictogramStandee(THREE, mumTex, 1.12, 1.24);
	mumStandee.position.copy(mumPos);
	root.add(mumStandee);

	// Tiny awake Yorkie on living-room rug (NO radar ring)
	const yorkieStandee = createPictogramStandee(THREE, yorkieTex, 0.48, 0.48);
	yorkieStandee.position.set(1.18, 0.04, 1.68);
	root.add(yorkieStandee);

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
		new THREE.Vector3(2.25, 0.2, 0.85),
		PALETTE.SAGE,
		3.85,
		1.28,
		PALETTE.TEAL,
		3.4
	);
	root.add(sensorLiving.group);

	// --- Local-only Data Arcs flowing from every room sensor straight to Home Hub ---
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

	const sensors = [sensorBath, sensorBed, sensorLiving];
	const arcs = [arcBath, arcBed, arcLiving];
	const rings = [dadRing, mumRing];

	function update(elapsed: number) {
		for (const s of sensors) {
			s.coneMaterial.uniforms.uTime.value = elapsed;
		}
		for (const a of arcs) {
			a.update(elapsed);
		}
		for (const r of rings) {
			r.update(elapsed);
		}
		hub.update(elapsed);
		// Gentle breathing sway on standees
		dadStandee.position.y = 0.02 + Math.sin(elapsed * 1.4) * 0.012;
		mumStandee.position.y = 0.02 + Math.sin(elapsed * 1.2 + 1.1) * 0.01;
	}

	return {
		root,
		cameraConfig: {
			target: new THREE.Vector3(0.05, 0.48, -0.15),
			distance: 17.8,
			baseAzimuth: 0.56,
			baseElevation: 0.57
		},
		labelAnchors: {
			hub: new THREE.Vector3(hubPos.x - 0.12, 1.18, hubPos.z + 0.15),
			bath: new THREE.Vector3(-3.05, 1.58, -2.1),
			dad: new THREE.Vector3(dadPos.x + 0.18, 1.72, dadPos.z - 0.12),
			mum: new THREE.Vector3(mumPos.x + 0.12, 1.48, mumPos.z + 0.1)
		},
		update
	};
}
