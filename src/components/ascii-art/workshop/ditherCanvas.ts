import {
	createDitherStamps,
	darkInkLevel,
	desertDitherColumns,
	desertDotSize,
	glyphSize,
	monochromeNightInks,
	rowPitchRatio,
	sampleGlyphCell,
	terrainGrainAspect,
} from "../ditherGlyphs";
import { terrainBand } from "../terrain/geometry";
import { materialAt } from "./materialInk";

const daylightWhitePoint = 175;

function luminanceAt(data: ImageData["data"], offset: number) {
	return (
		data[offset] * 0.21 + data[offset + 1] * 0.72 + data[offset + 2] * 0.07
	);
}

function pixelInk(data: ImageData["data"], offset: number, daylight: boolean) {
	const luminance = luminanceAt(data, offset);
	const alpha = data[offset + 3] / 255;
	if (daylight) {
		// The source is painted for night. Reserve bare paper for its brightest surfaces.
		const shadow = Math.max(0, 1 - luminance / daylightWhitePoint);
		return alpha * 255 * shadow * shadow;
	}
	return alpha * Math.max(0, luminance - 17);
}

function sampleInk(frame: ImageData, x: number, y: number, daylight: boolean) {
	const { data, width, height } = frame;
	const sampleX = Math.max(0, x - 0.5);
	const sampleY = Math.max(0, y - 0.5);
	const left = Math.floor(sampleX);
	const top = Math.floor(sampleY);
	const right = Math.min(left + 1, width - 1);
	const bottom = Math.min(top + 1, height - 1);
	const blendX = sampleX - left;
	const blendY = sampleY - top;
	const upper =
		pixelInk(data, (top * width + left) * 4, daylight) * (1 - blendX) +
		pixelInk(data, (top * width + right) * 4, daylight) * blendX;
	const lower =
		pixelInk(data, (bottom * width + left) * 4, daylight) * (1 - blendX) +
		pixelInk(data, (bottom * width + right) * 4, daylight) * blendX;
	return upper * (1 - blendY) + lower * blendY;
}

export const workshopWidth = 1000;
export const workshopHeight = 500;

type DitherBounds = {
	left: number;
	top: number;
	right: number;
	bottom: number;
};

export type DitherDetail = DitherBounds & {
	path: string;
	pitchScale?: number;
	order?: number;
};

export type DitherPaint = {
	daylight: boolean;
	backgroundColor: string;
	solidForeground: boolean;
	deepDaylightShadows?: boolean;
	palette?: ReturnType<typeof readDesertInks>;
	nightInks?: readonly string[];
	detail?: readonly DitherDetail[];
	paperFaces?: readonly string[];
};

export function readMonochromeNightInks(element: HTMLElement) {
	const css = getComputedStyle(element);
	return monochromeNightInks.map((ink) =>
		ink.startsWith("var(")
			? css.getPropertyValue(ink.slice(4, -1)).trim()
			: ink,
	);
}

export function readDesertInks(element: HTMLElement, dark: boolean) {
	const css = getComputedStyle(element);
	const read = (name: string) => {
		const hex = css.getPropertyValue(`--desert-${name}`).trim();
		return [1, 3, 5].map((offset) =>
			Number.parseInt(hex.slice(offset, offset + 2), 16),
		);
	};
	const sand = [
		"sand-shadow",
		"sand-deep",
		"sand-muted",
		"sand",
		"sand-rim",
		"sand-highlight",
	].map(read);
	const grass = read("grass");
	const materialShades = (name: string) => {
		const base = read(name);
		return Array.from({ length: 256 }, (_, ink) => {
			const gain = dark
				? Math.min(1.4, 0.52 + ink / 150)
				: Math.max(0.82, 1.03 - ink / 1200);
			return `rgb(${base
				.map((channel) => Math.round(Math.min(255, channel * gain)))
				.join(" ")})`;
		});
	};
	return {
		sandInk: `rgb(${sand[1].join(" ")})`,
		sandShadow: `rgb(${sand[0].join(" ")})`,
		wood: materialShades("wood"),
		glass: materialShades("glass"),
		metal: materialShades("metal"),
		paper: dark ? materialShades("paper") : Array<string>(256).fill("#111"),
		hemp: materialShades("hemp"),
		flame: materialShades("flame"),
		sand: Array.from({ length: 256 }, (_, ink) => {
			const level = dark ? Math.min(5, 1.65 + ink / 48) : 1;
			const left = Math.floor(level);
			const blend = level - left;
			const right = Math.min(left + 1, sand.length - 1);
			const channels = sand[left].map((channel, index) =>
				Math.round(channel + (sand[right][index] - channel) * blend),
			);
			return `rgb(${channels.join(" ")})`;
		}),
		grass: Array.from(
			{ length: 256 },
			(_, ink) =>
				`rgb(${grass.map((channel) => Math.round(channel * (0.66 + ink / 235))).join(" ")})`,
		),
	};
}

// The source canvas is scratch space once its original pixels have been sampled.
function drawDaylightWash(
	ctx: CanvasRenderingContext2D,
	source: CanvasRenderingContext2D,
	frame: ImageData,
	color: string,
	opacity: number,
) {
	const wash = source.createImageData(frame.width, frame.height);
	for (let i = 0; i < frame.data.length; i += 4) {
		const alpha = frame.data[i + 3];
		if (alpha)
			wash.data[i + 3] =
				alpha * (1 - luminanceAt(frame.data, i) / daylightWhitePoint);
	}
	source.putImageData(wash, 0, 0);
	source.save();
	source.globalCompositeOperation = "source-in";
	source.fillStyle = color;
	source.fillRect(0, 0, frame.width, frame.height);
	source.restore();
	ctx.globalCompositeOperation = "source-over";
	ctx.globalAlpha = opacity;
	ctx.drawImage(source.canvas, 0, 0);
}

export function ditherCanvas(
	ctx: CanvasRenderingContext2D,
	source: CanvasRenderingContext2D,
	paint: DitherPaint,
	origin = { x: 0, y: 0 },
) {
	const { width, height } = source.canvas;
	const frame = source.getImageData(0, 0, width, height);
	ctx.clearRect(0, 0, width, height);
	if (paint.paperFaces?.length) {
		ctx.save();
		ctx.translate(-origin.x, -origin.y);
		ctx.fillStyle = paint.backgroundColor;
		for (const face of paint.paperFaces) ctx.fill(new Path2D(face));
		ctx.restore();
	}
	if (paint.solidForeground) {
		ctx.save();
		ctx.drawImage(source.canvas, 0, 0);
		ctx.globalCompositeOperation = "source-in";
		ctx.fillStyle = paint.backgroundColor;
		ctx.fillRect(0, 0, width, height);
		if (paint.daylight) {
			drawDaylightWash(
				ctx,
				source,
				frame,
				(paint.deepDaylightShadows
					? paint.palette?.sandShadow
					: paint.palette?.sandInk) ?? "#111",
				paint.deepDaylightShadows ? 0.98 : 0.55,
			);
		} else {
			ctx.globalCompositeOperation = "source-atop";
			ctx.globalAlpha = 0.34;
			if (!paint.palette) ctx.filter = "grayscale(1)";
			ctx.drawImage(source.canvas, 0, 0);
		}
		ctx.restore();
	}
	ctx.fillStyle = paint.daylight ? "#111" : "#efe9da";

	const bounds = {
		left: origin.x,
		top: origin.y,
		right: origin.x + width,
		bottom: origin.y + height,
	};
	const pitch = workshopWidth / desertDitherColumns;
	const details = paint.detail?.filter(
		(detail) =>
			detail.right > bounds.left &&
			detail.bottom > bounds.top &&
			detail.left < bounds.right &&
			detail.top < bounds.bottom,
	);
	if (!details?.length) {
		drawMarks(ctx, frame, paint, origin, bounds, pitch);
		return;
	}

	const transform = new DOMMatrix().translate(-origin.x, -origin.y);
	const outsideDetail = new Path2D();
	const detailPaths = details.map((detail) => {
		const path = new Path2D();
		path.addPath(new Path2D(detail.path), transform);
		outsideDetail.addPath(path);
		return { detail, path };
	});
	outsideDetail.rect(0, 0, width, height);
	ctx.save();
	ctx.clip(outsideDetail, "evenodd");
	drawMarks(ctx, frame, paint, origin, bounds, pitch);
	ctx.restore();

	for (const { detail, path } of detailPaths) {
		const detailBounds = {
			left: Math.max(bounds.left, detail.left - 1),
			top: Math.max(bounds.top, detail.top - 1),
			right: Math.min(bounds.right, detail.right + 1),
			bottom: Math.min(bounds.bottom, detail.bottom + 1),
		};
		ctx.save();
		ctx.clip(path, "evenodd");
		drawMarks(
			ctx,
			frame,
			paint,
			origin,
			detailBounds,
			pitch * (detail.pitchScale ?? 0.78),
		);
		ctx.restore();
	}
}

function drawMarks(
	ctx: CanvasRenderingContext2D,
	frame: ImageData,
	{ daylight, palette, nightInks }: DitherPaint,
	origin: { x: number; y: number },
	bounds: DitherBounds,
	columnPitch: number,
) {
	const { width } = frame;
	const terrainHeight = (workshopHeight * terrainBand.height) / 100;
	const rowOrigin = (workshopHeight * terrainBand.top) / 100;
	const squareRowPitch =
		(columnPitch * terrainHeight) / (workshopWidth * terrainGrainAspect);
	const rowPitch = squareRowPitch * rowPitchRatio;
	const stamps = createDitherStamps(
		columnPitch,
		squareRowPitch,
		desertDotSize,
		daylight,
	);
	const firstColumn = Math.max(0, Math.floor(bounds.left / columnPitch));
	const firstRow = Math.max(0, Math.floor((bounds.top - rowOrigin) / rowPitch));
	const lastColumn = bounds.right / columnPitch - 0.5;
	const lastRow = (bounds.bottom - rowOrigin) / rowPitch - 0.5;

	for (let column = firstColumn; column < lastColumn; column++) {
		for (let row = firstRow; row < lastRow; row++) {
			const x = (column + 0.5) * columnPitch - origin.x;
			const y = rowOrigin + (row + 0.5) * rowPitch - origin.y;
			const ink = sampleInk(frame, x, y, daylight);
			const coverage = ink / (daylight ? 255 : 104);
			if (coverage <= 0) continue;
			const cell = sampleGlyphCell(column, row);
			const intensity = Math.min(1, coverage);
			const size = glyphSize(intensity, cell.rank);
			if (!size) continue;
			let materialColor: string | undefined;
			if (palette) {
				const offset =
					(Math.max(0, Math.floor(y)) * width + Math.max(0, Math.floor(x))) * 4;
				const material = materialAt(
					frame.data[offset],
					frame.data[offset + 1],
					frame.data[offset + 2],
				);
				if (material !== "fabric")
					materialColor = palette[material][Math.round(ink)];
			}
			if (materialColor) {
				ctx.fillStyle = materialColor;
			} else if (nightInks) {
				const tone = Math.min(1, 0.24 + ink / 190);
				ctx.fillStyle = nightInks[darkInkLevel(tone, cell.toneThreshold)];
			} else if (palette) {
				ctx.fillStyle = palette.sandInk;
			}
			const centerX = x + cell.scatterX * columnPitch;
			const centerY = y + cell.scatterY * rowPitch;

			for (const { x: left, y: top, width, height } of stamps[size][
				cell.glyph
			]) {
				const x = centerX + left;
				const y = centerY + top;
				ctx.fillRect(x, y, width, height);
			}
		}
	}
}
