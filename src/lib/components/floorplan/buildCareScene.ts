import type * as ThreeNS from 'three';
import {
	createCareResidentRestingTexture,
	createCareResidentStandingTexture,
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
	buildCareStationDesk,
	buildHomeHub,
	buildLocalDataArc,
	buildPottedPlant,
	buildPresenceRing,
	buildWallSensor,
	makeMatte
} from './primitives';
import type { FloorplanSceneResult } from './buildHomeScene';

type THREE = typeof ThreeNS;

export function buildCareScene(THREE: THREE): FloorplanSceneResult {
	const root = new THREE.Group();

	const woodTex = createWoodFloorTexture(THREE);
	const tileTex = createTileFloorTexture(THREE);
	const residentATex = createDadWalkingTexture(THREE);
	const residentBTex = createCareResidentStandingTexture(THREE);
	const restingTex = createCareResidentRestingTexture(THREE);
	const fallTex = createSeniorFallCheckTexture(THREE);
	const shieldTex = createHubShieldTexture(THREE);

	const plinthEdgeMat = makeMatte(THREE, PALETTE.DIVIDER);
	const woodFloorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 });
	const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78 });
	const rugMat = makeMatte(THREE, PALETTE.CREAM, { roughness: 0.95 });

	// Full wing plinth: x [-5.6..5.6] (w=11.2), z [-3.0..3.0] (d=6.0)
	addBox(THREE, root, 11.45, 0.22, 6.25, 0, -0.11, 0, plinthEdgeMat, false, true);

	// Back row resident room oak floors: z [-3.0..-0.35] (d=2.65, cz=-1.675)
	addBox(THREE, root, 11.2, 0.04, 2.65, 0, 0.01, -1.675, woodFloorMat, false, true);

	// Central corridor tiled floor: z [-0.35..0.85] (d=1.2, cz=0.25)
	addBox(THREE, root, 11.2, 0.04, 1.2, 0, 0.01, 0.25, tileFloorMat, false, true);

	// Front-left bathroom tile floor: x [-5.6..-2.1] (w=3.5, cx=-3.85), z [0.85..3.0] (d=2.15, cz=1.925)
	addBox(THREE, root, 3.5, 0.04, 2.15, -3.85, 0.01, 1.925, tileFloorMat, false, true);

	// Front-center lounge oak floor: x [-2.1..1.5] (w=3.6, cx=-0.3), z [0.85..3.0]
	addBox(THREE, root, 3.6, 0.04, 2.15, -0.3, 0.01, 1.925, woodFloorMat, false, true);
	addBox(THREE, root, 2.2, 0.02, 1.45, -0.3, 0.035, 1.95, rugMat, false, true);

	// Front-right care station tile floor: x [1.5..5.6] (w=4.1, cx=3.55), z [0.85..3.0]
	addBox(THREE, root, 4.1, 0.04, 2.15, 3.55, 0.01, 1.925, tileFloorMat, false, true);

	// --- Architectural Cutaway Walls ---
	const wallH = 1.54;
	const lowH = 0.38;

	// Back wall with daylight windows for each room
	addWindowWall(THREE, root, -5.6, -3.0, -1.6, -3.0, wallH);
	addWindowWall(THREE, root, -1.6, -3.0, 2.0, -3.0, wallH);
	addWindowWall(THREE, root, 2.0, -3.0, 5.6, -3.0, wallH);

	// Side walls (tall back half, low front cutaway)
	addWall(THREE, root, -5.6, -3.0, -5.6, 0.85, wallH);
	addWall(THREE, root, -5.6, 0.85, -5.6, 3.0, lowH);
	addWall(THREE, root, 5.6, -3.0, 5.6, 0.85, wallH);
	addWall(THREE, root, 5.6, 0.85, 5.6, 3.0, lowH);

	// Front low cutaway perimeter
	addWall(THREE, root, -5.6, 3.0, 5.6, 3.0, lowH);

	// Room dividers (back row)
	addWall(THREE, root, -1.6, -3.0, -1.6, -0.35, wallH);
	addWall(THREE, root, 2.0, -3.0, 2.0, -0.35, wallH);

	// Corridor walls with doorways into each room
	addWall(THREE, root, -5.6, -0.35, -4.1, -0.35, wallH * 0.68);
	addWall(THREE, root, -2.9, -0.35, -1.0, -0.35, wallH * 0.68);
	addWall(THREE, root, 0.1, -0.35, 2.5, -0.35, wallH * 0.68);
	addWall(THREE, root, 3.6, -0.35, 5.6, -0.35, wallH * 0.68);

	// Front zone dividers (low cutaway so front row stays completely readable)
	addWall(THREE, root, -2.1, 0.85, -2.1, 3.0, lowH * 1.45);
	addWall(THREE, root, 1.5, 0.85, 1.5, 3.0, lowH * 1.25);

	// --- Room 1 (Left-back): Double Room (2 beds, 2 residents A/B) ---
	const bed1a = buildBed(THREE, PALETTE.SAGE, true);
	bed1a.scale.setScalar(0.86);
	bed1a.position.set(-4.65, 0.02, -2.02);
	root.add(bed1a);

	const bed1b = buildBed(THREE, PALETTE.OCHRE, false);
	bed1b.scale.setScalar(0.86);
	bed1b.position.set(-2.55, 0.02, -2.02);
	root.add(bed1b);

	// --- Room 2 (Center-back): Single Room ---
	const bed2 = buildBed(THREE, PALETTE.SAGE, true);
	bed2.scale.setScalar(0.88);
	bed2.position.set(-0.62, 0.02, -2.02);
	root.add(bed2);

	const arm2 = buildArmchair(THREE, PALETTE.SAND);
	arm2.scale.setScalar(0.85);
	arm2.position.set(1.22, 0.02, -2.18);
	arm2.rotation.y = -Math.PI * 0.25;
	root.add(arm2);

	// --- Room 3 (Right-back): Fall Alert Room ---
	const bed3 = buildBed(THREE, PALETTE.OCHRE, true);
	bed3.scale.setScalar(0.88);
	bed3.position.set(2.92, 0.02, -2.02);
	root.add(bed3);

	const arm3 = buildArmchair(THREE, PALETTE.SAND);
	arm3.scale.setScalar(0.82);
	arm3.position.set(4.85, 0.02, -2.22);
	arm3.rotation.y = -Math.PI * 0.35;
	root.add(arm3);

	// --- Front-Left: Accessible Bathroom ---
	const bath = buildBathroomFixtures(THREE);
	bath.scale.setScalar(0.88);
	bath.position.set(-3.85, 0.02, 1.92);
	root.add(bath);

	// --- Front-Center: Quiet Lounge ---
	const loungeChairA = buildArmchair(THREE, PALETTE.TEAL);
	loungeChairA.scale.setScalar(0.84);
	loungeChairA.position.set(-1.12, 0.02, 1.95);
	loungeChairA.rotation.y = Math.PI * 0.45;
	root.add(loungeChairA);

	const loungeChairB = buildArmchair(THREE, PALETTE.SAND);
	loungeChairB.scale.setScalar(0.84);
	loungeChairB.position.set(0.55, 0.02, 1.95);
	loungeChairB.rotation.y = -Math.PI * 0.45;
	root.add(loungeChairB);

	const loungePlant = buildPottedPlant(THREE);
	loungePlant.position.set(-0.28, 0.02, 2.55);
	root.add(loungePlant);

	// --- Front-Right: Care Station & LOCAL HUB ---
	const desk = buildCareStationDesk(THREE);
	desk.position.set(3.85, 0.02, 1.78);
	root.add(desk);

	const stationPlant = buildPottedPlant(THREE);
	stationPlant.position.set(5.05, 0.02, 2.42);
	root.add(stationPlant);

	const hub = buildHomeHub(THREE, shieldTex, 'care');
	hub.group.position.set(4.15, 0.72, 1.78);
	root.add(hub.group);
	const hubTargetPos = hub.group.position.clone().add(hub.anchorLocalPos);

	// --- Hero-style Pictograms & Presence Rings ---
	// Double room Resident A (Teal) & Resident B (Ochre)
	const resAPos = new THREE.Vector3(-3.95, 0.02, -0.92);
	const resARing = buildPresenceRing(THREE, PALETTE.TEAL, 0.48, 0.2);
	resARing.group.position.copy(resAPos);
	root.add(resARing.group);
	const resAStandee = createPictogramStandee(THREE, residentATex, 1.02, 1.15);
	resAStandee.position.copy(resAPos);
	root.add(resAStandee);

	const resBPos = new THREE.Vector3(-2.45, 0.02, -1.02);
	const resBRing = buildPresenceRing(THREE, PALETTE.OCHRE, 0.48, 1.4);
	resBRing.group.position.copy(resBPos);
	root.add(resBRing.group);
	const resBStandee = createPictogramStandee(THREE, residentBTex, 1.0, 1.12);
	resBStandee.position.copy(resBPos);
	root.add(resBStandee);

	// Room 2 resting resident (Teal)
	const restPos = new THREE.Vector3(1.12, 0.02, -1.45);
	const restRing = buildPresenceRing(THREE, PALETTE.TEAL, 0.48, 2.2);
	restRing.group.position.copy(restPos);
	root.add(restRing.group);
	const restStandee = createPictogramStandee(THREE, restingTex, 0.98, 1.08);
	restStandee.position.copy(restPos);
	root.add(restStandee);

	// Room 3 fall detected pictogram (Terracotta ring)
	const fallPos = new THREE.Vector3(4.32, 0.02, -0.92);
	const fallRing = buildPresenceRing(THREE, PALETTE.TERRACOTTA, 0.56, 0.9);
	fallRing.group.position.copy(fallPos);
	root.add(fallRing.group);
	const fallStandee = createPictogramStandee(THREE, fallTex, 1.08, 0.96);
	fallStandee.position.copy(fallPos);
	root.add(fallStandee);

	// --- Wall Sensors & Volumetric Cones ---
	const sensor1 = buildWallSensor(
		THREE,
		new THREE.Vector3(-5.42, 1.32, -2.82),
		new THREE.Vector3(-3.35, 0.15, -1.2),
		PALETTE.SAGE,
		2.85,
		1.02,
		PALETTE.TEAL,
		0.0
	);
	const sensor2 = buildWallSensor(
		THREE,
		new THREE.Vector3(1.82, 1.32, -2.82),
		new THREE.Vector3(0.35, 0.15, -1.45),
		PALETTE.SAGE,
		2.45,
		0.92,
		PALETTE.TEAL,
		1.6
	);
	const sensor3 = buildWallSensor(
		THREE,
		new THREE.Vector3(5.42, 1.32, -2.82),
		new THREE.Vector3(4.05, 0.12, -1.1),
		PALETTE.TERRACOTTA,
		2.55,
		0.95,
		PALETTE.TERRACOTTA,
		2.9
	);
	const sensor4 = buildWallSensor(
		THREE,
		new THREE.Vector3(-5.42, 1.15, 1.02),
		new THREE.Vector3(-3.7, 0.15, 1.95),
		PALETTE.SAGE,
		2.25,
		0.84,
		PALETTE.TEAL,
		4.2
	);
	root.add(sensor1.group, sensor2.group, sensor3.group, sensor4.group);

	// --- 4 Local Data Arcs flowing directly into the On-Site Care Hub ---
	const arc1 = buildLocalDataArc(
		THREE,
		sensor1.sensorWorldPos,
		hubTargetPos,
		1.85,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.05
	);
	const arc2 = buildLocalDataArc(
		THREE,
		sensor2.sensorWorldPos,
		hubTargetPos,
		1.25,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.32
	);
	const arc3 = buildLocalDataArc(
		THREE,
		sensor3.sensorWorldPos,
		hubTargetPos,
		1.05,
		PALETTE.TERRACOTTA,
		PALETTE.TERRACOTTA,
		0.58
	);
	const arc4 = buildLocalDataArc(
		THREE,
		sensor4.sensorWorldPos,
		hubTargetPos,
		1.65,
		PALETTE.TEAL,
		PALETTE.MOSS,
		0.82
	);
	root.add(arc1.group, arc2.group, arc3.group, arc4.group);

	const sensors = [sensor1, sensor2, sensor3, sensor4];
	const arcs = [arc1, arc2, arc3, arc4];
	const rings = [resARing, resBRing, restRing, fallRing];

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
		resAStandee.position.y = 0.02 + Math.sin(elapsed * 1.4) * 0.01;
		resBStandee.position.y = 0.02 + Math.sin(elapsed * 1.2 + 0.9) * 0.01;
	}

	return {
		root,
		cameraConfig: {
			target: new THREE.Vector3(0, 0.42, 0.05),
			distance: 19.8,
			baseAzimuth: 0.48,
			baseElevation: 0.6
		},
		labelAnchors: {
			hub: new THREE.Vector3(4.15, 1.38, 1.88),
			doubleRoom: new THREE.Vector3(-3.2, 1.75, -1.3),
			privacy: new THREE.Vector3(-3.85, 1.48, 1.95),
			alert: new THREE.Vector3(4.32, 1.52, -0.92)
		},
		update
	};
}
