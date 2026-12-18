import type * as ThreeNS from 'three';

type THREE = typeof ThreeNS;

const INK = '#2C3533';
const SKIN = '#F0CCA8';
const SKIN_SHADE = '#E3B48D';
const CHEEK = '#E49B82';
const HAIR = '#ECEAE4';
const HAIR_SHADE = '#C5C9C6';
const CREAM = '#FAF7F2';
const OCHRE = '#D39B38';
const OCHRE_SHADE = '#B88226';
const TEAL = '#235D63';
const TEAL_LIGHT = '#31767D';
const SAGE = '#4E8A88';
const SAGE_SHADE = '#3B6F6D';
const OLIVE = '#666B5E';
const SLATE_PANTS = '#4A7375';
const SHOE = '#6B503B';
const MOSS = '#2E6F5E';

function makeCanvas(size = 512): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('2D canvas context unavailable');
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	return { canvas, ctx };
}

function toTexture(THREE: THREE, canvas: HTMLCanvasElement, repeat = false): ThreeNS.CanvasTexture {
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	if (repeat) {
		tex.wrapS = THREE.RepeatWrapping;
		tex.wrapT = THREE.RepeatWrapping;
	}
	tex.needsUpdate = true;
	return tex;
}

function drawRoundedRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number
) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}

function drawHead(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	opts: { beard?: boolean; bun?: boolean; bob?: boolean; lookingDown?: boolean }
) {
	// Back hair for bob or bun
	if (opts.bun) {
		ctx.fillStyle = HAIR_SHADE;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.arc(cx - rx * 0.88, cy - ry * 0.25, rx * 0.52, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}

	if (opts.bob) {
		ctx.fillStyle = HAIR;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5.5;
		ctx.beginPath();
		ctx.ellipse(cx - 2, cy + 4, rx * 1.24, ry * 1.18, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}

	// Neck
	ctx.fillStyle = SKIN_SHADE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5;
	drawRoundedRect(ctx, cx - rx * 0.34, cy + ry * 0.68, rx * 0.68, ry * 0.52, 8);
	ctx.fill();
	ctx.stroke();

	// Face oval
	ctx.fillStyle = SKIN;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Soft cheeks
	ctx.fillStyle = CHEEK;
	ctx.globalAlpha = 0.35;
	ctx.beginPath();
	ctx.ellipse(cx - rx * 0.48, cy + ry * 0.18, rx * 0.2, ry * 0.12, 0, 0, Math.PI * 2);
	ctx.ellipse(cx + rx * 0.52, cy + ry * 0.18, rx * 0.2, ry * 0.12, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalAlpha = 1;

	// Silver hair crown
	ctx.fillStyle = HAIR;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.moveTo(cx - rx * 1.02, cy - ry * 0.15);
	ctx.bezierCurveTo(
		cx - rx * 1.05,
		cy - ry * 1.25,
		cx + rx * 1.08,
		cy - ry * 1.25,
		cx + rx * 1.0,
		cy - ry * 0.12
	);
	ctx.quadraticCurveTo(cx + rx * 0.35, cy - ry * 0.65, cx - rx * 0.1, cy - ry * 0.52);
	ctx.quadraticCurveTo(cx - rx * 0.65, cy - ry * 0.55, cx - rx * 1.02, cy - ry * 0.15);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Beard for grandfather
	if (opts.beard) {
		ctx.fillStyle = HAIR;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.moveTo(cx - rx * 0.85, cy + ry * 0.15);
		ctx.quadraticCurveTo(cx - rx * 0.92, cy + ry * 1.12, cx, cy + ry * 1.15);
		ctx.quadraticCurveTo(cx + rx * 0.92, cy + ry * 1.12, cx + rx * 0.85, cy + ry * 0.15);
		ctx.quadraticCurveTo(cx + rx * 0.35, cy + ry * 0.38, cx, cy + ry * 0.32);
		ctx.quadraticCurveTo(cx - rx * 0.35, cy + ry * 0.38, cx - rx * 0.85, cy + ry * 0.15);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	}

	// Eyes
	ctx.strokeStyle = INK;
	ctx.fillStyle = INK;
	ctx.lineWidth = 4.2;
	const eyeY = opts.lookingDown ? cy + ry * 0.05 : cy - ry * 0.05;
	if (opts.lookingDown) {
		ctx.beginPath();
		ctx.arc(cx - rx * 0.32, eyeY, rx * 0.12, 0.15 * Math.PI, 0.85 * Math.PI);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(cx + rx * 0.32, eyeY, rx * 0.12, 0.15 * Math.PI, 0.85 * Math.PI);
		ctx.stroke();
	} else {
		ctx.beginPath();
		ctx.arc(cx - rx * 0.32, eyeY, 4.2, 0, Math.PI * 2);
		ctx.arc(cx + rx * 0.32, eyeY, 4.2, 0, Math.PI * 2);
		ctx.fill();
	}

	// Warm gentle smile
	ctx.strokeStyle = INK;
	ctx.lineWidth = 4.2;
	ctx.beginPath();
	ctx.arc(cx + rx * 0.02, cy + ry * 0.34, rx * 0.24, 0.15 * Math.PI, 0.85 * Math.PI);
	ctx.stroke();
}

/**
 * Senior woman seated reading in Warm Hearth Ochre cardigan (matches Hero Mum).
 */
export function createMumReadingTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);

	// Soft feet / slippers
	ctx.fillStyle = '#9E8570';
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(275, 474, 34, 15, 0.08, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.beginPath();
	ctx.ellipse(340, 466, 32, 14, 0.05, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Seated trousers (slate-teal)
	ctx.fillStyle = SLATE_PANTS;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(186, 300);
	ctx.lineTo(298, 308);
	ctx.quadraticCurveTo(324, 316, 326, 355);
	ctx.lineTo(318, 456);
	ctx.lineTo(266, 460);
	ctx.lineTo(268, 366);
	ctx.lineTo(184, 358);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Second lower leg
	ctx.beginPath();
	ctx.moveTo(298, 320);
	ctx.lineTo(352, 336);
	ctx.lineTo(346, 454);
	ctx.lineTo(308, 454);
	ctx.lineTo(308, 365);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Cardigan torso (Ochre) + cream inner blouse
	ctx.fillStyle = OCHRE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(166, 178);
	ctx.quadraticCurveTo(234, 160, 294, 184);
	ctx.lineTo(306, 316);
	ctx.lineTo(164, 312);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Cream blouse front V
	ctx.fillStyle = CREAM;
	ctx.beginPath();
	ctx.moveTo(212, 175);
	ctx.lineTo(260, 175);
	ctx.lineTo(246, 272);
	ctx.lineTo(222, 272);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Cardigan lapel fold shading
	ctx.fillStyle = OCHRE_SHADE;
	ctx.beginPath();
	ctx.moveTo(166, 184);
	ctx.lineTo(192, 188);
	ctx.lineTo(194, 310);
	ctx.lineTo(164, 310);
	ctx.closePath();
	ctx.fill();

	// Open book held in hands
	ctx.fillStyle = CREAM;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.moveTo(246, 260);
	ctx.lineTo(318, 240);
	ctx.lineTo(334, 294);
	ctx.lineTo(260, 312);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.beginPath();
	ctx.moveTo(318, 240);
	ctx.lineTo(372, 258);
	ctx.lineTo(356, 308);
	ctx.lineTo(334, 294);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Arms & hands
	ctx.fillStyle = OCHRE;
	ctx.beginPath();
	ctx.moveTo(172, 202);
	ctx.quadraticCurveTo(186, 274, 256, 286);
	ctx.lineTo(264, 264);
	ctx.quadraticCurveTo(212, 250, 200, 198);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(262, 282, 13, 0, Math.PI * 2);
	ctx.arc(348, 284, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	drawHead(ctx, 236, 118, 46, 52, { bob: true, lookingDown: true });

	return toTexture(THREE, canvas);
}

/**
 * Senior man standing with mug in Deep Sanctuary Teal shirt (matches Hero Dad).
 */
export function createDadWalkingTexture(
	THREE: THREE,
	shirtPalette: { main: string; accent: string } = { main: TEAL, accent: TEAL_LIGHT }
): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);

	// Shoes
	ctx.fillStyle = SHOE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(216, 476, 32, 14, -0.05, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.beginPath();
	ctx.ellipse(302, 472, 32, 14, 0.08, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Trousers (warm olive-grey)
	ctx.fillStyle = OLIVE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(206, 294);
	ctx.lineTo(298, 294);
	ctx.lineTo(318, 462);
	ctx.lineTo(272, 464);
	ctx.lineTo(256, 356);
	ctx.lineTo(234, 466);
	ctx.lineTo(192, 466);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Shirt torso
	ctx.fillStyle = shirtPalette.main;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(186, 174);
	ctx.quadraticCurveTo(252, 158, 316, 178);
	ctx.lineTo(324, 304);
	ctx.lineTo(188, 304);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Shirt highlight & collar
	ctx.fillStyle = shirtPalette.accent;
	drawRoundedRect(ctx, 266, 206, 32, 32, 5);
	ctx.fill();
	ctx.strokeStyle = INK;
	ctx.lineWidth = 4;
	ctx.stroke();

	// Left arm hanging calmly
	ctx.fillStyle = shirtPalette.main;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(188, 182);
	ctx.lineTo(160, 276);
	ctx.lineTo(188, 286);
	ctx.lineTo(208, 212);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(170, 290, 14, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Right arm holding warm tea mug
	ctx.fillStyle = shirtPalette.main;
	ctx.beginPath();
	ctx.moveTo(314, 184);
	ctx.lineTo(348, 246);
	ctx.lineTo(316, 264);
	ctx.lineTo(294, 218);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Cream mug
	ctx.fillStyle = CREAM;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5;
	drawRoundedRect(ctx, 324, 224, 34, 38, 6);
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(328, 250, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	drawHead(ctx, 252, 114, 46, 52, { beard: true });

	return toTexture(THREE, canvas);
}

/**
 * Care home senior woman standing with cane in Calm Sage cardigan.
 */
export function createCareResidentStandingTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);

	// Wooden walking cane
	ctx.strokeStyle = '#8C6A48';
	ctx.lineWidth = 10;
	ctx.beginPath();
	ctx.moveTo(334, 282);
	ctx.lineTo(348, 474);
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(324, 282, 12, Math.PI, 0);
	ctx.stroke();

	// Slippers
	ctx.fillStyle = SHOE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(222, 474, 28, 13, 0, 0, Math.PI * 2);
	ctx.ellipse(286, 474, 28, 13, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Soft linen skirt/trousers
	ctx.fillStyle = '#DED4C2';
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(202, 292);
	ctx.lineTo(298, 292);
	ctx.lineTo(316, 460);
	ctx.lineTo(192, 460);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Sage cardigan
	ctx.fillStyle = SAGE;
	ctx.beginPath();
	ctx.moveTo(188, 174);
	ctx.quadraticCurveTo(250, 158, 310, 176);
	ctx.lineTo(314, 302);
	ctx.lineTo(188, 302);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Cream blouse center
	ctx.fillStyle = CREAM;
	ctx.beginPath();
	ctx.moveTo(232, 174);
	ctx.lineTo(268, 174);
	ctx.lineTo(260, 296);
	ctx.lineTo(240, 296);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Right arm holding cane
	ctx.fillStyle = SAGE_SHADE;
	ctx.beginPath();
	ctx.moveTo(306, 184);
	ctx.lineTo(336, 268);
	ctx.lineTo(312, 276);
	ctx.lineTo(290, 212);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(326, 276, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	drawHead(ctx, 250, 114, 44, 50, { bun: true });

	return toTexture(THREE, canvas);
}

/**
 * Care home senior resting seated in Warm Hearth Ochre sweater.
 */
export function createCareResidentRestingTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);

	// Face left into the room interior (matching the Room 2 armchair orientation)
	ctx.translate(512, 0);
	ctx.scale(-1, 1);

	// Slippers
	ctx.fillStyle = SHOE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(278, 472, 30, 13, 0, 0, Math.PI * 2);
	ctx.ellipse(336, 466, 30, 13, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Trousers
	ctx.fillStyle = OLIVE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(192, 304);
	ctx.lineTo(324, 314);
	ctx.lineTo(322, 458);
	ctx.lineTo(272, 458);
	ctx.lineTo(270, 366);
	ctx.lineTo(190, 358);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Sweater torso
	ctx.fillStyle = OCHRE;
	ctx.beginPath();
	ctx.moveTo(178, 180);
	ctx.quadraticCurveTo(240, 164, 298, 186);
	ctx.lineTo(308, 316);
	ctx.lineTo(176, 312);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Relaxed arms folded in lap
	ctx.fillStyle = OCHRE_SHADE;
	ctx.beginPath();
	ctx.moveTo(184, 202);
	ctx.quadraticCurveTo(196, 278, 274, 290);
	ctx.lineTo(278, 266);
	ctx.quadraticCurveTo(222, 254, 210, 200);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(282, 280, 14, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	drawHead(ctx, 238, 118, 45, 50, { beard: true, lookingDown: true });

	return toTexture(THREE, canvas);
}

/**
 * Calm, respectful storybook pictogram of a senior lying flat on the floor after a fall.
 */
export function createSeniorFallCheckTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);

	// Soft floor shadow under the lying resident
	ctx.fillStyle = 'rgba(184, 74, 57, 0.16)';
	ctx.beginPath();
	ctx.ellipse(260, 444, 206, 30, 0, 0, Math.PI * 2);
	ctx.fill();

	// Back arm resting forward on the floor beneath the shoulder
	ctx.fillStyle = OCHRE_SHADE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.moveTo(168, 404);
	ctx.lineTo(138, 442);
	ctx.lineTo(164, 448);
	ctx.lineTo(192, 418);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.beginPath();
	ctx.arc(140, 445, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Back leg lying stretched along the floor
	ctx.fillStyle = OLIVE;
	ctx.strokeStyle = INK;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(274, 368);
	ctx.quadraticCurveTo(354, 370, 434, 392);
	ctx.lineTo(428, 424);
	ctx.quadraticCurveTo(350, 408, 270, 412);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Back slipper
	ctx.fillStyle = SHOE;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(446, 404, 15, 28, 0.18, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Front leg resting naturally slightly forward on the floor
	ctx.fillStyle = SLATE_PANTS;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(266, 392);
	ctx.quadraticCurveTo(346, 396, 424, 422);
	ctx.lineTo(414, 452);
	ctx.quadraticCurveTo(338, 434, 260, 436);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Front slipper
	ctx.fillStyle = SHOE;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.ellipse(434, 436, 15, 28, 0.24, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Horizontal torso lying flat on the floor (Warm Hearth Ochre sweater)
	ctx.fillStyle = OCHRE;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(148, 358);
	ctx.quadraticCurveTo(216, 342, 286, 364);
	ctx.lineTo(286, 438);
	ctx.quadraticCurveTo(214, 444, 150, 430);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Soft cream shirt collar at the neckline
	ctx.fillStyle = CREAM;
	ctx.lineWidth = 5;
	ctx.beginPath();
	ctx.ellipse(148, 394, 10, 28, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Front arm resting along the body onto the floor
	ctx.fillStyle = OCHRE_SHADE;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.moveTo(176, 368);
	ctx.quadraticCurveTo(216, 396, 264, 422);
	ctx.lineTo(250, 444);
	ctx.quadraticCurveTo(198, 420, 162, 392);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = SKIN;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	ctx.arc(266, 434, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Head resting horizontally on the floor on the left, aligned with the torso
	ctx.save();
	ctx.translate(106, 392);
	ctx.rotate(-Math.PI / 2 + 0.12);
	drawHead(ctx, 0, 0, 38, 43, { beard: true, lookingDown: true });
	ctx.restore();

	return toTexture(THREE, canvas);
}

/**
 * Tiny awake Yorkie matching the Hero scene dog (excluded from radar alerts).
 */
export function createYorkieTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(256);

	// Little wagging tail
	ctx.fillStyle = '#C99B63';
	ctx.strokeStyle = INK;
	ctx.lineWidth = 4.5;
	ctx.beginPath();
	ctx.moveTo(186, 146);
	ctx.quadraticCurveTo(216, 114, 206, 98);
	ctx.quadraticCurveTo(192, 114, 174, 138);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	// Charcoal saddle body
	ctx.fillStyle = '#53585A';
	ctx.beginPath();
	ctx.ellipse(144, 166, 52, 34, -0.05, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Golden tan legs
	ctx.fillStyle = '#D5A76E';
	drawRoundedRect(ctx, 98, 178, 18, 48, 8);
	ctx.fill();
	ctx.stroke();
	drawRoundedRect(ctx, 122, 182, 18, 46, 8);
	ctx.fill();
	ctx.stroke();
	drawRoundedRect(ctx, 166, 178, 18, 48, 8);
	ctx.fill();
	ctx.stroke();

	// Fluffy tan head & pointed ears
	ctx.fillStyle = '#D5A76E';
	ctx.beginPath();
	ctx.moveTo(64, 108);
	ctx.lineTo(74, 62);
	ctx.lineTo(94, 98);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.beginPath();
	ctx.moveTo(96, 98);
	ctx.lineTo(118, 60);
	ctx.lineTo(124, 108);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.beginPath();
	ctx.ellipse(94, 122, 38, 34, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	// Bright eyes & little nose
	ctx.fillStyle = INK;
	ctx.beginPath();
	ctx.arc(78, 118, 4, 0, Math.PI * 2);
	ctx.arc(106, 118, 4, 0, Math.PI * 2);
	ctx.arc(90, 130, 5.5, 0, Math.PI * 2);
	ctx.fill();

	return toTexture(THREE, canvas);
}

/**
 * Top-plate privacy shield + lock badge texture for the 3D Home Hub / Local Hub.
 */
export function createHubShieldTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(256);

	ctx.fillStyle = CREAM;
	ctx.fillRect(0, 0, 256, 256);

	// Outer subtle ring
	ctx.strokeStyle = '#DED4C2';
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(128, 128, 110, 0, Math.PI * 2);
	ctx.stroke();

	// Shield
	ctx.fillStyle = TEAL;
	ctx.beginPath();
	ctx.moveTo(128, 44);
	ctx.lineTo(192, 68);
	ctx.lineTo(192, 128);
	ctx.quadraticCurveTo(192, 182, 128, 214);
	ctx.quadraticCurveTo(64, 182, 64, 128);
	ctx.lineTo(64, 68);
	ctx.closePath();
	ctx.fill();

	// Lock inside shield in Moss / Alabaster
	ctx.strokeStyle = CREAM;
	ctx.lineWidth = 10;
	ctx.beginPath();
	ctx.arc(128, 112, 22, Math.PI, 0);
	ctx.stroke();

	ctx.fillStyle = CREAM;
	drawRoundedRect(ctx, 98, 114, 60, 48, 10);
	ctx.fill();

	ctx.fillStyle = MOSS;
	ctx.beginPath();
	ctx.arc(128, 138, 7, 0, Math.PI * 2);
	ctx.fill();

	return toTexture(THREE, canvas);
}

/**
 * Warm matte oak floor plank texture matching the Hero illustration.
 */
export function createWoodFloorTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);
	ctx.fillStyle = '#E4D0AF';
	ctx.fillRect(0, 0, 512, 512);

	const plankH = 64;
	for (let row = 0; row < 8; row++) {
		const y = row * plankH;
		ctx.fillStyle = row % 2 === 0 ? '#E1CCA9' : '#E7D5B7';
		ctx.fillRect(0, y, 512, plankH);

		ctx.strokeStyle = '#D1B993';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(0, y);
		ctx.lineTo(512, y);
		ctx.stroke();

		const offset = (row % 2) * 128;
		for (let x = offset; x < 512; x += 256) {
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x, y + plankH);
			ctx.stroke();
		}
	}

	const tex = toTexture(THREE, canvas, true);
	tex.repeat.set(2.5, 2.5);
	return tex;
}

/**
 * Warm architectural stone tile texture for bathroom & care corridor.
 */
export function createTileFloorTexture(THREE: THREE): ThreeNS.CanvasTexture {
	const { canvas, ctx } = makeCanvas(512);
	ctx.fillStyle = '#EDE6D9';
	ctx.fillRect(0, 0, 512, 512);

	const step = 128;
	for (let row = 0; row < 4; row++) {
		for (let col = 0; col < 4; col++) {
			ctx.fillStyle = (row + col) % 2 === 0 ? '#EDE6D9' : '#E7DFD0';
			ctx.fillRect(col * step + 2, row * step + 2, step - 4, step - 4);
		}
	}

	ctx.strokeStyle = '#D6CCB9';
	ctx.lineWidth = 3;
	for (let i = 0; i <= 512; i += step) {
		ctx.beginPath();
		ctx.moveTo(i, 0);
		ctx.lineTo(i, 512);
		ctx.stroke();

		ctx.beginPath();
		ctx.moveTo(0, i);
		ctx.lineTo(512, i);
		ctx.stroke();
	}

	const tex = toTexture(THREE, canvas, true);
	tex.repeat.set(2, 2);
	return tex;
}

/**
 * Wraps a CanvasTexture in a floor-anchored Sprite standee + soft ground shadow.
 */
export function createPictogramStandee(
	THREE: THREE,
	texture: ThreeNS.CanvasTexture,
	width: number,
	height: number
): ThreeNS.Group {
	const group = new THREE.Group();

	const shadowGeo = new THREE.CircleGeometry(width * 0.34, 24);
	shadowGeo.rotateX(-Math.PI / 2);
	const shadowMat = new THREE.MeshBasicMaterial({
		color: 0x3b413c,
		transparent: true,
		opacity: 0.18,
		depthWrite: false
	});
	const shadow = new THREE.Mesh(shadowGeo, shadowMat);
	shadow.position.y = 0.014;
	group.add(shadow);

	const spriteMat = new THREE.SpriteMaterial({
		map: texture,
		transparent: true,
		depthWrite: false
	});
	const sprite = new THREE.Sprite(spriteMat);
	sprite.center.set(0.5, 0);
	sprite.scale.set(width, height, 1);
	sprite.position.y = 0.02;
	group.add(sprite);

	group.userData.sprite = sprite;
	group.userData.shadow = shadow;

	return group;
}
