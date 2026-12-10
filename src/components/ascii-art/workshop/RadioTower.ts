import { flameInk, metalInk } from "./materialInk";
import { fill, stroke } from "./canvasShapes";

function drawTowerLanding(ctx: CanvasRenderingContext2D) {
	const slope = ctx.createLinearGradient(0, 329, 0, 369);
	slope.addColorStop(0, "#635546");
	slope.addColorStop(1, "#33291f00");
	fill(
		ctx,
		"M610 323Q650 320 713 324L742 344Q718 352 708 367Q661 354 619 353L594 343Z",
		slope,
	);
	fill(
		ctx,
		"M610 323L628 310L697 310Q712 312 724 324L713 329Q660 333 615 330L604 327Z",
		"#847464",
	);
	stroke(ctx, "M608 326Q653 333 712 328L723 324", "#a48e74", 1.15);
}

function drawTowerShadows(ctx: CanvasRenderingContext2D) {
	const shadow = ctx.createLinearGradient(671, 318, 724, 340);
	shadow.addColorStop(0, "#211c17");
	shadow.addColorStop(1, "#382d21a0");
	fill(
		ctx,
		"M638 317H668L688 327L662 330L639 321Z M670 316H694L721 329L711 332L691 325L677 321L669 321Z M693 318H701L711 323L703 325Z",
		shadow,
	);
}

function drawTowerTrail(ctx: CanvasRenderingContext2D) {
	const trail = ctx.createLinearGradient(0, 318, 0, 406);
	trail.addColorStop(0, "#877762");
	trail.addColorStop(0.58, "#625545");
	trail.addColorStop(1, "#41362c00");
	fill(
		ctx,
		"M648 318Q632 333 659 344T702 369Q705 383 678 398L666 406H677Q723 381 709 364Q696 350 666 342Q640 333 652 318Z",
		trail,
	);
}

function drawTowerLattice(ctx: CanvasRenderingContext2D) {
	const leftLeg = (y: number) => 680.4 - (y - 253) * 0.107;
	const rightLeg = (y: number) => 682.5 + (y - 253) * 0.108;
	const lattice = ctx.createLinearGradient(0, 253, 0, 318);
	lattice.addColorStop(0, metalInk("#8c7e69"));
	lattice.addColorStop(0.54, metalInk("#70634f"));
	lattice.addColorStop(1, metalInk("#655a4a"));
	for (let y = 249; y < 317; ) {
		const base = Math.min(y + 6 + (y - 249) * 0.064, 318.5);
		stroke(ctx, `M${leftLeg(y)} ${y}L${rightLeg(base)} ${base}`, lattice, 1.35);
		stroke(
			ctx,
			`M${rightLeg(y)} ${y}L${leftLeg(base)} ${base}`,
			metalInk("#62594b"),
			1.16,
		);
		stroke(ctx, `M${leftLeg(base)} ${base}H${rightLeg(base)}`, lattice, 0.95);
		y = base;
	}
}

function drawTowerSpine(ctx: CanvasRenderingContext2D) {
	const spine = ctx.createLinearGradient(0, 249, 0, 310);
	spine.addColorStop(0, metalInk("#b3a287"));
	spine.addColorStop(0.48, metalInk("#998971"));
	spine.addColorStop(1, metalInk("#63554300"));
	fill(ctx, "M680.3 251h1.9l-.6 58h-1.2Z", spine);
}

function drawTowerShelterBody(ctx: CanvasRenderingContext2D) {
	const steel = ctx.createLinearGradient(639, 301, 670, 315);
	steel.addColorStop(0, metalInk("#4e4235"));
	steel.addColorStop(0.55, metalInk("#6c6050"));
	steel.addColorStop(1, metalInk("#332b22"));
	fill(ctx, "M640 301l15-2.1 14.5 1.7V319H640Z", steel);
}

function drawTowerShelterTrim(ctx: CanvasRenderingContext2D) {
	fill(
		ctx,
		"M654.2 300.4h1.6v18.3h-1.6Zm-14.2 2h1.3v15.8H640Zm28-1h1.3v17H668Z",
		metalInk("#766852"),
	);
	fill(ctx, "M638 318.9h32v1h-32Z", metalInk("#786a54"));
}

function drawTowerJunctionBox(ctx: CanvasRenderingContext2D) {
	fill(ctx, "M693 319v-4l2-2h4v6Z", metalInk("#514638"));
	fill(ctx, "M693 315l2-2h4l-1.3 2Zm4.3 0h1v3.4h-1Z", metalInk("#82745e"));
}

function drawTowerBeacon(ctx: CanvasRenderingContext2D, brightness = 1) {
	if (brightness <= 0) return;
	const bright = brightness > 1;
	ctx.beginPath();
	ctx.arc(681.1, 243, bright ? 3.9 : 2.25, 0, Math.PI * 2);
	ctx.fillStyle = bright ? flameInk("#fff3cb") : flameInk("#f5e8c5");
	ctx.fill();
}

function towerWaves(radius: number, tone: string) {
	return (ctx: CanvasRenderingContext2D, brightness = 1) => {
		if (brightness <= 0) return;
		const spread = 0.73;
		ctx.beginPath();
		for (const angle of [0, Math.PI]) {
			ctx.moveTo(
				681.1 + radius * Math.cos(angle - spread),
				243 + radius * Math.sin(angle - spread),
			);
			ctx.arc(681.1, 243, radius, angle - spread, angle + spread);
		}
		ctx.strokeStyle = tone;
		ctx.lineWidth = 1.2;
		ctx.lineCap = "round";
		ctx.stroke();
	};
}

function towerFace(path: string, color: string) {
	return (ctx: CanvasRenderingContext2D) => fill(ctx, path, color);
}

const towerAntenna = "tower-antenna";
const beaconMotion = {
	x: 648,
	y: 216,
	width: 76,
	height: 54,
	trigger: "beacon",
} as const;

export const radioTowerDither = [
	{
		path: "M658 227h46v31h-17l8 65h-27l8-65h-18Z",
		left: 658,
		top: 227,
		right: 704,
		bottom: 323,
		pitchScale: 0.59,
	},
	{
		path: "M637 297h31v25h-31Z",
		left: 637,
		top: 297,
		right: 668,
		bottom: 322,
		pitchScale: 0.68,
	},
] as const;

export const radioTowerLayers = (
	[
		["tower-landing", "Level ground under the tower", drawTowerLanding],
		["tower-trail", "Trail to the tower shelter", drawTowerTrail],
		["tower-shadows", "Tower and shelter shadows", drawTowerShadows],
		[
			"tower-foundation",
			"Tower foundation",
			towerFace("M666 319q16-4 31 0l4 2-37 1Z", metalInk("#29251e")),
		],
		["tower-lattice", "Tower lattice", drawTowerLattice],
		["tower-spine", "Tower center spine", drawTowerSpine],
		[
			"tower-west-leg",
			"Tower west leg",
			towerFace("M680.2 249h1.25l-7.3 70h-1.65Z", metalInk("#7e705b")),
		],
		[
			"tower-east-leg",
			"Tower east leg",
			towerFace("M681.8 249h1.25l7.75 70h-1.7Z", metalInk("#776954")),
		],
		[
			towerAntenna,
			"Tower antenna",
			towerFace("M680.5 242h1.3v12h-1.3Z", metalInk("#9a8c75")),
		],
		[
			"tower-footplates",
			"Tower footplates",
			towerFace("M671 317.6h5v2h-5Zm17.3 0h4.8v2h-4.8Z", metalInk("#7f725d")),
		],
		["tower-shelter", "Shelter walls", drawTowerShelterBody],
		[
			"tower-shelter-roof",
			"Shelter roof",
			towerFace(
				"M640 301l15-2.1 14.5 1.7v1.15l-14.5-1.4-15 2Z",
				metalInk("#7d6e59"),
			),
		],
		[
			"tower-shelter-west-door",
			"Shelter west door",
			(ctx: CanvasRenderingContext2D) => {
				fill(ctx, "M642 304l11-1v14l-11 1Z", metalInk("#2e271f"));
				fill(ctx, "M643 307h2v4h-2Zm5.8.5h2.4v2.2h-2.4Z", metalInk("#7c6d57"));
			},
		],
		[
			"tower-shelter-east-door",
			"Shelter east door",
			(ctx: CanvasRenderingContext2D) => {
				fill(ctx, "M657 302.7l10.5.7V317H657Z", metalInk("#2e271f"));
				fill(ctx, "M660 306h3v4h-3Z", metalInk("#7c6d57"));
			},
		],
		["tower-shelter-trim", "Shelter frame and sill", drawTowerShelterTrim],
		["tower-junction-box", "Tower junction box", drawTowerJunctionBox],
		["signal", "Tower beacon", drawTowerBeacon, beaconMotion],
		[
			"tower-waves",
			"Inner signal waves",
			towerWaves(7.4, metalInk("#584e41")),
			beaconMotion,
		],
		[
			"tower-middle-waves",
			"Middle signal waves",
			towerWaves(13, metalInk("#51493d")),
			beaconMotion,
		],
		[
			"tower-outer-waves",
			"Outer signal waves",
			towerWaves(19.7, metalInk("#524a3f")),
			beaconMotion,
		],
	] as const
).map(([id, label, draw, motion]) => ({
	id,
	label,
	group: "Radio tower",
	draw,
	motion: motion && [motion],
	brightness: motion ? (true as const) : undefined,
	beacon: id === "signal" ? { requires: towerAntenna } : undefined,
}));
