import { type CSSProperties, useEffect, useRef, useState } from "react";
import landscape from "#/assets/projects/shiba.webp";
import cardArt from "#/assets/projects/shiba-card.webp";
import poses from "#/assets/projects/shiba-poses.webp";
import "./shiba-viewers.css";

function Viewer() {
	return (
		<span className="shiba-window">
			<span className="shiba-portrait">
				<span className="shiba-neck" />
				<span className="shiba-head" />
			</span>
		</span>
	);
}

type Gaze = { x: number; y: number };

function showPose(viewer: HTMLElement, { x, y }: Gaze) {
	const turn = Math.abs(x);
	viewer.style.setProperty(
		"--pose",
		turn < 0.23 ? "0%" : turn < 0.73 ? "50%" : "100%",
	);
	viewer.style.setProperty("--facing", x < -0.23 ? "-1" : "1");
	viewer.style.setProperty("--lean", `${x * 3}%`);
	viewer.style.setProperty("--lift", `${y * 3}%`);
	viewer.style.setProperty("--tilt", `${x * 3 + y * 2}deg`);
	viewer.style.setProperty("--shoulders", `${x}%`);
}

export function ShibaViewers() {
	const [open, setOpen] = useState(false);
	const button = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		const element = button.current;
		if (!open || !element) return;
		const viewers = element.querySelectorAll<HTMLElement>(".shiba-portrait");
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let target: Gaze = { x: 0, y: 0 };
		let gaze = target;
		let history = [gaze, gaze, gaze];
		let frame = 0;
		let lastTime = 0;

		function paint(time: number) {
			const elapsed = lastTime ? Math.min(time - lastTime, 64) : 17;
			lastTime = time;
			const amount = 1 - Math.exp(-elapsed / 62);
			const settled =
				Math.abs(target.x - gaze.x) + Math.abs(target.y - gaze.y) < 0.008;
			gaze =
				reducedMotion.matches || settled
					? target
					: {
							x: gaze.x + (target.x - gaze.x) * amount,
							y: gaze.y + (target.y - gaze.y) * amount,
						};
			history = [gaze, history[0], history[1]];
			for (const [index, viewer] of viewers.entries()) {
				showPose(viewer, reducedMotion.matches ? gaze : history[index]);
			}
			if (!reducedMotion.matches && history[2] !== target) {
				frame = requestAnimationFrame(paint);
			} else {
				frame = 0;
				lastTime = 0;
			}
		}
		function aim(x: number, y: number) {
			target = {
				x: Math.max(-1, Math.min(1, x)),
				y: Math.max(-1, Math.min(1, y)),
			};
			if (!frame) frame = requestAnimationFrame(paint);
		}
		const follow = (event: PointerEvent) => {
			const rect = element.getBoundingClientRect();
			aim(
				(event.clientX - rect.left - rect.width / 2) /
					Math.max(28, rect.width * 0.55),
				(event.clientY - rect.top - rect.height / 2) /
					Math.max(32, rect.height),
			);
		};
		function steer(event: KeyboardEvent) {
			if (event.key === "Escape") setOpen(false);
			if (!event.key.startsWith("Arrow")) return;
			event.preventDefault();
			aim(
				Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft"),
				Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp"),
			);
		}
		const visibility = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting && window.matchMedia("(width < 48rem)").matches)
				setOpen(false);
		});
		visibility.observe(element);
		window.addEventListener("pointermove", follow, { passive: true });
		window.addEventListener("pointerdown", follow, { passive: true });
		element.addEventListener("keydown", steer);
		return () => {
			visibility.disconnect();
			window.removeEventListener("pointermove", follow);
			window.removeEventListener("pointerdown", follow);
			element.removeEventListener("keydown", steer);
			cancelAnimationFrame(frame);
		};
	}, [open]);

	return (
		<button
			ref={button}
			type="button"
			aria-label="Show the shared Shiba browser windows"
			aria-pressed={open}
			aria-description={
				open
					? "Move the pointer or use the arrow keys to turn the dog’s head."
					: undefined
			}
			onClick={() => setOpen(!open)}
			className="absolute inset-0 cursor-pointer rounded-sm focus-visible:outline-1"
		>
			{open ? (
				<span
					aria-hidden="true"
					className="shiba-viewers"
					style={{ "--dog-poses": `url("${poses}")` } as CSSProperties}
				>
					<Viewer />
					<Viewer />
					<Viewer />
				</span>
			) : (
				<picture>
					<source media="(width < 48rem)" srcSet={cardArt} />
					<img
						src={landscape}
						alt=""
						width={610}
						height={228}
						className="project-image absolute inset-0 m-auto size-full object-contain md:max-h-24 dark:invert"
					/>
				</picture>
			)}
		</button>
	);
}
