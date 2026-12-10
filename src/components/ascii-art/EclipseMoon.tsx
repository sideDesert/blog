import { type ReactNode, useLayoutEffect, useRef } from "react";
import { useAppearance } from "#/lib/appearance";
import type { Circle } from "./Sun";

type Point = { x: number; y: number };
const home: Point = { x: 0, y: 0 };
const hiddenSun: Point = { x: -1, y: 0 };
const clamp = (n: number, min: number, max: number) =>
	Math.max(min, Math.min(n, max));

export function EclipseMoon({
	circle,
	color,
	onToggleColor,
	children,
}: {
	circle: Circle;
	color: boolean;
	onToggleColor: () => void;
	children: ReactNode;
}) {
	const button = useRef<HTMLButtonElement>(null);
	const moved = useRef(false);
	const diameter = circle.r * 2;
	const { toggleTheme } = useAppearance();
	useLayoutEffect(() => {
		const moon = button.current;
		const anchor = moon?.parentElement;
		const landscape = moon?.closest<HTMLElement>(".home-landscape");
		const scene = landscape?.parentElement;
		const sky = anchor?.closest<HTMLElement>(".eclipse-sky");
		const ridge =
			landscape?.querySelector<SVGPolygonElement>("[data-ridgeline]");
		const terrain = ridge?.ownerSVGElement;
		if (!moon || !anchor || !landscape || !scene || !sky || !ridge || !terrain)
			return;

		// One unit is one moon diameter on either axis, independent of viewport width.
		let position = home;
		let target = home;
		let grip: { id: number; x: number; y: number; start: Point } | undefined;
		let frame = 0;
		let previous = 0;
		let pixels = 0;
		let origin = home;
		let skyline: Point[] = [];
		let canSet = false;
		let rising: Animation | undefined;
		let min = home,
			max = home;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const paint = (p: Point) => {
			position = p;
			moon.style.transform = `translate(${p.x * diameter}%, ${p.y * diameter}%)`;
			const d = Math.min(1, Math.hypot(p.x - hiddenSun.x, p.y - hiddenSun.y));
			const coverage =
				(2 / Math.PI) * (Math.acos(d) - d * Math.sqrt(1 - d * d));
			scene.style.setProperty("--eclipse-coverage", coverage.toFixed(4));
			moon.toggleAttribute("data-totality", d < 0.00001);

			const cx = origin.x + p.x * pixels;
			const cy = origin.y + p.y * pixels;
			const radius = pixels / 2;
			// A disk is fully set when every ridge segment across it is above its upper arc.
			const hidden =
				canSet &&
				skyline.length > 1 &&
				skyline.every((b, i) => {
					if (!i) return true;
					const a = skyline[i - 1];
					if (b.x <= cx - radius || a.x >= cx + radius || a.x === b.x)
						return true;
					const slope = (b.y - a.y) / (b.x - a.x);
					const x = clamp(
						cx + (radius * slope) / Math.hypot(1, slope),
						a.x,
						b.x,
					);
					const arc = cy - Math.sqrt(Math.max(0, radius ** 2 - (x - cx) ** 2));
					return arc >= a.y + slope * (x - a.x);
				});
			if (!hidden) return;
			canSet = false;
			grip = undefined;
			target = position = home;
			moon.style.transform = "";
			toggleTheme();

			// The next body rises directly above the ridge beneath its resting position.
			const horizon =
				skyline.find((point) => point.x >= origin.x) ??
				skyline[skyline.length - 1];
			const depth = horizon.y - origin.y + radius;
			rising = moon.animate(
				reduced.matches
					? [{ opacity: 0 }, { opacity: 1 }]
					: [
							{ translate: `0 ${depth}px`, opacity: 0 },
							{ translate: `0 ${depth * 0.55}px`, opacity: 0.45, offset: 0.36 },
							{ translate: "0 0", opacity: 1 },
						],
				{
					duration: reduced.matches ? 150 : 950,
					easing: "cubic-bezier(.24,.60,.30,1)",
				},
			);
		};
		const tick = (now: number) => {
			frame = 0;
			const dx = target.x - position.x,
				dy = target.y - position.y;
			if (reduced.matches || Math.hypot(dx, dy) * pixels < 0.25) {
				paint(target);
				return;
			}
			const blend = 1 - Math.exp(-(now - previous) / 72);
			previous = now;
			paint({ x: position.x + dx * blend, y: position.y + dy * blend });
			frame = requestAnimationFrame(tick);
		};
		const aim = (p: Point) => {
			target = { x: clamp(p.x, min.x, max.x), y: clamp(p.y, min.y, max.y) };
			if (reduced.matches) paint(target);
			else if (!frame) {
				previous = performance.now();
				frame = requestAnimationFrame(tick);
			}
		};
		const measure = () => {
			const box = anchor.getBoundingClientRect();
			const bounds = landscape.getBoundingClientRect();
			if (!box.width || !bounds.width) return;
			const nextPixels = (box.width * diameter) / 100;
			const scale = pixels ? pixels / nextPixels : 1;
			position = { x: position.x * scale, y: position.y * scale };
			target = { x: target.x * scale, y: target.y * scale };
			if (grip)
				grip.start = { x: grip.start.x * scale, y: grip.start.y * scale };
			pixels = nextPixels;
			const ridgeBox = terrain.getBoundingClientRect();
			const view = terrain.viewBox.baseVal;
			origin = {
				x: box.left - bounds.left + (box.width * circle.x) / 100,
				y: box.top - bounds.top + (box.height * circle.y) / 100,
			};
			skyline = Array.from(ridge.points)
				.slice(1, -1)
				.map((point) => ({
					x:
						ridgeBox.left -
						bounds.left +
						((point.x - view.x) * ridgeBox.width) / view.width,
					y:
						ridgeBox.top -
						bounds.top +
						((point.y - view.y) * ridgeBox.height) / view.height,
				}));
			sky.style.clipPath = `polygon(0 0, 100% 0, ${skyline
				.map((p) => `${p.x}px ${p.y}px`)
				.reverse()
				.join(",")})`;
			min = {
				x: 0.5 - origin.x / pixels,
				y: 0.5 - origin.y / pixels,
			};
			max = {
				x: (bounds.width - origin.x) / pixels - 0.5,
				y: (bounds.height - origin.y) / pixels - 0.5,
			};
			aim(target);
		};
		const down = (e: PointerEvent) => {
			if (e.button !== 0 || !e.isPrimary) return;
			if (rising?.playState === "running") {
				const dy =
					moon.getBoundingClientRect().top - anchor.getBoundingClientRect().top;
				rising.cancel();
				paint({ x: position.x, y: dy / pixels });
			}
			canSet = true;
			cancelAnimationFrame(frame);
			frame = 0;
			target = position;
			moved.current = false;
			grip = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position };
			moon.setPointerCapture(e.pointerId);
		};
		const move = (e: PointerEvent) => {
			if (grip?.id !== e.pointerId) return;
			const dx = e.clientX - grip.x,
				dy = e.clientY - grip.y;
			if (!moved.current && Math.hypot(dx, dy) < 3) return;
			moved.current = true;
			aim({ x: grip.start.x + dx / pixels, y: grip.start.y + dy / pixels });
		};
		const release = () => {
			if (grip && moved.current && Math.hypot(target.x + 1, target.y) < 0.08)
				aim(hiddenSun);
			grip = undefined;
		};
		const key = (e: KeyboardEvent) => {
			if (e.key.startsWith("Arrow")) {
				if (e.repeat && !canSet) {
					e.preventDefault();
					return;
				}
				rising?.cancel();
				canSet = true;
			}
			const step = 0.1;
			switch (e.key) {
				case "ArrowLeft":
					aim({ x: target.x - step, y: target.y });
					break;
				case "ArrowRight":
					aim({ x: target.x + step, y: target.y });
					break;
				case "ArrowUp":
					aim({ x: target.x, y: target.y - step });
					break;
				case "ArrowDown":
					aim({ x: target.x, y: target.y + step });
					break;
				case "Home":
					aim(home);
					break;
				default:
					return;
			}
			e.preventDefault();
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(landscape);
		observer.observe(anchor);
		observer.observe(terrain);
		const ridgeChanges = new MutationObserver(measure);
		ridgeChanges.observe(ridge, {
			attributes: true,
			attributeFilter: ["points"],
		});
		moon.addEventListener("pointerdown", down);
		moon.addEventListener("pointermove", move);
		moon.addEventListener("lostpointercapture", release);
		moon.addEventListener("keydown", key);
		return () => {
			observer.disconnect();
			ridgeChanges.disconnect();
			cancelAnimationFrame(frame);
			moon.removeEventListener("pointerdown", down);
			moon.removeEventListener("pointermove", move);
			moon.removeEventListener("lostpointercapture", release);
			moon.removeEventListener("keydown", key);
			rising?.cancel();
			scene.style.removeProperty("--eclipse-coverage");
		};
	}, [diameter, circle.x, circle.y, toggleTheme]);
	const disc = { top: `${circle.y}%`, width: `${diameter}%` };
	return (
		<>
			<span
				aria-hidden="true"
				className="eclipse-corona absolute aspect-square -translate-1/2 rounded-full"
				style={{ ...disc, left: `${circle.x - diameter}%` }}
			/>
			<button
				type="button"
				ref={button}
				className="eclipse-moon pointer-events-auto absolute inset-0 w-full touch-none select-none cursor-grab rounded-full active:cursor-grabbing"
				aria-label="Desert colors"
				aria-pressed={color}
				aria-description="Click to toggle desert colors. Drag below the ridge to switch between day and night. The next sun or moon rises automatically. The hidden sun is one moon-width left of the starting point. Use the arrow keys to move or Home to return."
				aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
				title="Drag below the ridge for day or night · click for desert colors"
				onClick={(e) => {
					if (!moved.current || e.detail === 0) onToggleColor();
					moved.current = false;
				}}
			>
				<span className="eclipse-face block">{children}</span>
				<span
					aria-hidden="true"
					className="eclipse-shadow pointer-events-none absolute aspect-square -translate-1/2 rounded-full"
					style={{ ...disc, left: `${circle.x}%` }}
				/>
				<span
					aria-hidden="true"
					className="eclipse-disc-focus pointer-events-none absolute aspect-square -translate-1/2 rounded-full"
					style={{ ...disc, left: `${circle.x}%` }}
				/>
			</button>
		</>
	);
}
