type Ink = { paper: string; ink: string; dark: boolean };
type Context = CanvasRenderingContext2D;

function grain(x: number, y: number) {
	const hash = Math.imul(x + 373, 2654435761) ^ Math.imul(y + 71, 1597334677);
	return (Math.imul(hash ^ (hash >>> 16), 2246822507) >>> 0) / 4294967296;
}

function stipple(
	ctx: Context,
	shape: Path2D,
	palette: Ink,
	density: (x: number, y: number) => number,
) {
	ctx.save();
	ctx.fillStyle = palette.paper;
	ctx.fill(shape);
	ctx.clip(shape);
	ctx.fillStyle = palette.ink;
	for (let y = -24; y <= 14; y += 1) {
		for (let x = -32; x <= 32; x += 1) {
			if (grain(x, y) < density(x, y)) ctx.fillRect(x, y, 0.95, 0.85);
		}
	}
	ctx.restore();
}

// Rock and torso keep the same ink grain as the moving limbs change pose.
function stamp(paint: (ctx: Context) => void) {
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 84;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.setTransform(2, 0, 0, 2, 64, 50);
		paint(ctx);
	}
	return canvas;
}

export function lizardSprites(palette: Ink) {
	const { paper, ink, dark } = palette;
	const shelter = stamp((ctx) => {
		const rock = new Path2D(
			"M-25 2-22-4-14-11-4-14 7-12 18-5 23 1 15 4 2 4-8 6-19 4Z",
		);
		stipple(ctx, rock, palette, (x, y) => {
			const crest = y < -7 - 0.19 * x;
			const shade = x > 7 + y * 0.94 || y > 1 + Math.sin(x / 6);
			return dark
				? crest
					? 0.62
					: shade
						? 0.12
						: 0.34
				: crest
					? 0.11
					: shade
						? 0.79
						: 0.34;
		});
		ctx.fillStyle = dark ? paper : ink;
		ctx.globalAlpha = dark ? 1 : 0.82;
		ctx.fill(new Path2D("M-8 4-4 0 2-2 9 0 14 4 2 3Z"));
		ctx.fillStyle = ink;
		ctx.globalAlpha = 0.45;
		for (let x = -22; x < 26; x += 2)
			ctx.fillRect(x, 4 + grain(x, 29) * 3, 1.15, 0.7);
	});
	const torso = stamp((ctx) => {
		const shape = new Path2D(
			"M-12 0Q-7-5 0-4Q5-4 8-2.5Q10-3 11-4.4Q15-7 19-4.3Q23-1.4 21 1.6Q18 4.8 12 3.2L8 2.8Q3 6-4 4.3Q-9 3-12 1.7Z",
		);
		stipple(ctx, shape, palette, (x, y) => {
			const stripe = Math.abs(y + 1.9 - Math.sin(x * 0.35) * 0.55) < 0.7;
			if (stripe) return dark ? 0.82 : 0.12;
			return dark ? 0.5 - y * 0.08 : 0.62 + y * 0.075;
		});
		ctx.fillStyle = ink;
		ctx.beginPath();
		ctx.arc(16, -2.35, 2.25, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = paper;
		ctx.beginPath();
		ctx.arc(16.6, -2.35, 1.15, 0, Math.PI * 2);
		ctx.fill();
	});
	return { shelter, torso };
}

export function printSprite(ctx: Context, sprite: HTMLCanvasElement) {
	ctx.drawImage(sprite, -32, -25, 64, 42);
}

export function drawLizard(
	ctx: Context,
	torso: HTMLCanvasElement,
	stride: number,
	walking: boolean,
	ink: string,
) {
	const swing = walking ? 1 : 0.18;
	const breathe = Math.sin(stride) * (walking ? 0.45 : 0.22);
	ctx.fillStyle = ink;
	ctx.strokeStyle = ink;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	const tailY = (t: number) =>
		1 +
		Math.sin(stride * 0.78 - t * 4.3) * swing * (1.8 + t * 3.2) +
		t * t * 2.7;
	ctx.beginPath();
	for (let n = 0; n <= 14; n++) {
		const t = n / 14;
		const x = -9 - 25 * t;
		const y = tailY(t) - 2.2 * (1 - t);
		if (n === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	for (let n = 14; n >= 0; n--) {
		const t = n / 14;
		ctx.lineTo(-9 - 25 * t, tailY(t) + 1.5 * (1 - t));
	}
	ctx.fill();
	for (const hip of [-7, 7]) {
		for (const side of [-1, 1]) {
			const phase = stride + (side * hip > 0 ? 0 : Math.PI);
			const reach = Math.sin(phase) * 3.0 * swing;
			const kneeX = hip + (hip > 0 ? -1 : 1) * 2.8 + reach * 0.42;
			const footX = hip + (hip > 0 ? 3.6 : -3.2) + reach;
			const footY = side * (6.7 + Math.cos(phase) * 1.4 * swing);
			ctx.beginPath();
			ctx.moveTo(hip, side * 2);
			ctx.quadraticCurveTo(kneeX - 1, side * 6.5, footX, footY);
			ctx.lineWidth = 1.35;
			ctx.stroke();
			ctx.beginPath();
			for (let toe = -1; toe <= 1; toe++) {
				ctx.moveTo(footX, footY);
				ctx.lineTo(footX + 2.3 - Math.abs(toe) * 0.6, footY + toe * 1.2);
			}
			ctx.lineWidth = 0.65;
			ctx.stroke();
		}
	}
	ctx.translate(0, breathe);
	ctx.rotate(Math.sin(stride) * 0.026 * swing);
	printSprite(ctx, torso);
}
