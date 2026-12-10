import { useEffect, useRef } from "react";
import { type ResolvedTheme, useAppearance } from "#/lib/appearance";
import { drawLizard, lizardSprites, printSprite } from "./lizardInk";

type Point = { x: number; y: number };
type Phase = "sheltered" | "walking" | "resting" | "turning" | "returning";
const bound = (value: number, low: number, high: number) =>
	Math.max(low, Math.min(high, value));

function animateBurrow(
	canvas: HTMLCanvasElement,
	button: HTMLElement,
	ctx: CanvasRenderingContext2D,
	theme: ResolvedTheme,
	colorEnabled: boolean,
) {
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	const style = getComputedStyle(button);
	const dark = theme === "dark";
	const ink = colorEnabled
		? dark
			? "#bbaf84"
			: "#544d35"
		: dark
			? "#c8c5b9"
			: "#302d27";
	const sprites = lizardSprites({
		paper: style.getPropertyValue("--background").trim(),
		ink,
		dark,
	});
	const animalSize = 0.68;
	let width = 0,
		height = 0,
		scale = 1;
	let phase: Phase = "sheltered";
	let frame = 0,
		previous = 0,
		progress = 0,
		stride = 0,
		turn = 0;
	let length = 1,
		direction = 1;
	let timer: ReturnType<typeof setTimeout>;
	let home: Point = { x: 0, y: 0 };
	let origin: Point = home;
	let end: Point = home;
	let lastPointer: Point | undefined;
	let tracks: { x: number; y: number; angle: number }[] = [];
	let visible = true;

	function setPhase(next: Phase) {
		phase = next;
		button.dataset.phase = next;
		button.setAttribute(
			"aria-pressed",
			String(next === "walking" || next === "resting"),
		);
	}

	// A low arc lets the animal slip around the front of the rock in both directions.
	function pose(t: number) {
		const bow = Math.min(13 * scale, length * 0.14);
		return {
			x: origin.x + (end.x - origin.x) * t,
			y: origin.y + (end.y - origin.y) * t + Math.sin(t * Math.PI) * bow,
			angle: Math.atan2(
				end.y - origin.y + Math.cos(t * Math.PI) * bow * Math.PI,
				end.x - origin.x,
			),
		};
	}

	function paint() {
		ctx.clearRect(0, 0, width, height);
		ctx.save();
		ctx.strokeStyle = ink;
		ctx.lineWidth = 0.85 * scale;
		ctx.globalAlpha = 0.6;
		for (const print of tracks) {
			ctx.save();
			ctx.translate(print.x, print.y);
			ctx.rotate(print.angle);
			ctx.scale(scale, scale);
			ctx.beginPath();
			ctx.moveTo(-1.7, -1.1);
			ctx.lineTo(0, 0);
			ctx.lineTo(-1.6, 1.4);
			ctx.moveTo(0, 0);
			ctx.lineTo(-2.2, 0.2);
			ctx.stroke();
			ctx.restore();
		}
		ctx.restore();
		if (phase !== "sheltered") {
			const pos = pose(progress);
			ctx.save();
			// The burrow lip occludes the tail until it passes the entrance.
			ctx.beginPath();
			const lip = home.x + direction * 4 * scale;
			ctx.rect(
				direction > 0 ? lip : 0,
				0,
				direction > 0 ? width - lip : lip,
				height,
			);
			ctx.clip();
			ctx.translate(pos.x, pos.y);
			ctx.rotate(pos.angle + Math.PI * turn);
			ctx.scale(scale * animalSize, scale * animalSize);
			drawLizard(ctx, sprites.torso, stride, phase !== "resting", ink);
			ctx.restore();
		}
		ctx.save();
		ctx.translate(home.x, home.y);
		ctx.scale(scale, scale);
		printSprite(ctx, sprites.shelter);
		ctx.restore();
	}

	function tick(now: number) {
		frame = 0;
		const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
		previous = now;
		const speed = phase === "returning" ? 265 : 76;
		if (phase === "walking" || phase === "returning") {
			const step = speed * scale * dt;
			stride += step / (3.6 * scale);
			progress = bound(
				progress + (phase === "walking" ? step : -step) / length,
				0,
				1,
			);
			if (phase === "walking" && progress === 1) setPhase("resting");
			if (phase === "returning" && progress === 0) setPhase("sheltered");
		} else if (phase === "turning") {
			turn = Math.min(1, turn + dt * 5.5);
			stride += dt * 15;
			if (turn === 1) setPhase("returning");
		} else if (phase === "resting") {
			stride += dt * 1.55;
		}
		paint();
		if (visible && !motion.matches && phase !== "sheltered")
			frame = requestAnimationFrame(tick);
	}

	function wake() {
		if (!frame && visible && !motion.matches) {
			previous = 0;
			frame = requestAnimationFrame(tick);
		}
		paint();
	}

	function emerge(point: Point) {
		if (phase !== "sheltered") return;
		direction = point.x < home.x ? -1 : 1;
		// Start behind the lip so even the last length of tail slips under the stone.
		origin = { x: home.x - direction * 36 * scale, y: home.y };
		const reach = Math.max(Math.abs(point.x - home.x), 46 * scale);
		end = {
			x: bound(home.x + reach * direction, 23 * scale, width - 23 * scale),
			y: bound(point.y, height * 0.25, height - 10 * scale),
		};
		length = Math.max(1, Math.hypot(end.x - origin.x, end.y - origin.y));
		progress = motion.matches ? 1 : 0;
		turn = stride = 0;
		tracks = [];
		setPhase(motion.matches ? "resting" : "walking");
		wake();
	}

	function retreat() {
		clearTimeout(timer);
		if (phase !== "walking" && phase !== "resting") return;
		tracks = [0, 1, 2, 3].map((i) => {
			const pos = pose(Math.max(0, progress - (i * 6 * scale) / length));
			const side = (i % 2 ? -4.6 : 4.6) * animalSize;
			return {
				x: pos.x - Math.sin(pos.angle) * side * scale,
				y: pos.y + Math.cos(pos.angle) * side * scale,
				angle: pos.angle,
			};
		});
		setPhase(motion.matches ? "sheltered" : "turning");
		wake();
	}

	function pointAt(event: MouseEvent) {
		const rect = canvas.getBoundingClientRect();
		return { x: event.clientX - rect.left, y: event.clientY - rect.top };
	}

	function move(event: PointerEvent) {
		if (event.pointerType === "touch") return;
		const point = pointAt(event);
		const jump =
			lastPointer &&
			Math.hypot(point.x - lastPointer.x, point.y - lastPointer.y) > 12;
		lastPointer = point;
		if (phase !== "sheltered") {
			if (jump) retreat();
			return;
		}
		clearTimeout(timer);
		timer = setTimeout(() => emerge(point), 1050);
	}

	function leave(event: PointerEvent) {
		if (event.pointerType === "touch") return;
		lastPointer = undefined;
		retreat();
	}

	function activate(event: MouseEvent) {
		clearTimeout(timer);
		if (phase === "sheltered")
			emerge(
				event.detail ? pointAt(event) : { x: width * 0.5, y: height * 0.76 },
			);
		else retreat();
	}

	function resize() {
		const rect = button.getBoundingClientRect();
		width = rect.width;
		height = rect.height;
		scale = bound(width / 860, 0.65, 1.2);
		home = { x: width * 0.326, y: height * 0.82 };
		const dpr = devicePixelRatio || 1;
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		clearTimeout(timer);
		tracks = [];
		setPhase("sheltered");
		paint();
	}

	const size = new ResizeObserver(resize);
	size.observe(button);
	const sight = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible && phase !== "sheltered") wake();
	});
	sight.observe(button);
	button.addEventListener("pointermove", move);
	button.addEventListener("pointerleave", leave);
	button.addEventListener("click", activate);
	motion.addEventListener("change", resize);
	return () => {
		clearTimeout(timer);
		cancelAnimationFrame(frame);
		size.disconnect();
		sight.disconnect();
		button.removeEventListener("pointermove", move);
		button.removeEventListener("pointerleave", leave);
		button.removeEventListener("click", activate);
		motion.removeEventListener("change", resize);
	};
}

export function SandLizard() {
	const surface = useRef<HTMLCanvasElement>(null);
	const { theme, colorEnabled } = useAppearance();

	useEffect(() => {
		const canvas = surface.current;
		const button = canvas?.parentElement;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !button || !ctx) return;
		return animateBurrow(canvas, button, ctx, theme, colorEnabled);
	}, [theme, colorEnabled]);

	return (
		<button
			type="button"
			className="sand-lizard-target absolute inset-0"
			aria-label="Look for the lizard in the sand"
			aria-pressed="false"
		>
			<canvas ref={surface} className="absolute inset-0 size-full" />
		</button>
	);
}
