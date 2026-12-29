import { useHydrated, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import weed from "#/assets/eggs/tumbleweed.webp";
import "./desert-entrance.css";

function sandPath() {
	let seed = 231;
	const random = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	let path = "";
	for (let i = 0; i < 720; i++) {
		const x = (random() + random() - 1) * 166;
		const y = 15 + Math.sin(x / 31) * 1.4 + random() ** 4 * 15;
		path += `M${(170 + x).toFixed(1)} ${y.toFixed(1)}h1`;
	}
	return path;
}

const sand = sandPath();

const frame = () =>
	new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const pages = ["/posts", "/projects", "/about"] as const;
const artwork = import.meta.glob<string>(
	[
		"/src/assets/{eggs,notebook,projects,puppets}/*.webp",
		"/src/assets/print/*.png",
		"/src/components/ascii-art/grass/*.svg",
	],
	{ eager: true, query: "?url", import: "default" },
);

async function sceneReady(router: ReturnType<typeof useRouter>) {
	const base = import.meta.env.BASE_URL;
	const images = [
		...Object.values(artwork),
		...["favicon.png", "favicon-dark.png"].map(
			(name) => `${base + name}?v=cactus`,
		),
	];
	// Warm both TanStack's client routes and the static documents used by direct links.
	await Promise.allSettled([
		...pages.map((to) => router.preloadRoute({ to })),
		...pages.map(async (path) => {
			const response = await fetch(`${base + path.slice(1)}/`);
			await response.arrayBuffer();
		}),
		...images.map((src) => {
			const image = new Image();
			image.src = src;
			return image.decode();
		}),
		...[400, 600, 700].map((weight) =>
			document.fonts.load(`${weight} 14px "IBM Plex Mono"`),
		),
	]);
	await document.fonts.ready;
	// ResizeObserver paints sky and ground after layout.
	await frame();
	await frame();
}

export function DesertEntrance() {
	const hydrated = useHydrated();
	const router = useRouter();
	const [visible, setVisible] = useState(!hydrated);
	const entrance = useRef<HTMLElement>(null);

	useEffect(() => {
		const layer = entrance.current;
		if (!visible || !layer || !hydrated) return;
		let cancelled = false;
		async function land(overlay: HTMLElement) {
			await sceneReady(router);
			if (cancelled) return;
			const target = document.querySelector<HTMLImageElement>(".walk-weed img");
			const actor = overlay.querySelector("img");
			if (
				!actor?.parentElement ||
				!actor.offsetWidth ||
				!target?.isConnected ||
				matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				setVisible(false);
				return;
			}
			// The loop fades at both edges. Hand off at the next opaque center crossing.
			const roll = actor.parentElement;
			const animations = roll.getAnimations({ subtree: true });
			const timing = animations[0]?.effect?.getComputedTiming();
			const center =
				(timing?.currentIteration ?? 0) +
				((timing?.progress ?? 0) < 0.5 ? 0.5 : 1.5);
			for (const animation of animations) {
				animation.effect?.updateTiming({
					iterations: center,
					fill: "forwards",
				});
			}
			await Promise.allSettled(
				animations.map((animation) => animation.finished),
			);
			if (cancelled) return;
			if (
				!actor.offsetWidth ||
				!target.isConnected ||
				matchMedia("(prefers-reduced-motion: reduce)").matches
			) {
				setVisible(false);
				return;
			}
			const start = roll.getBoundingClientRect();
			const pose = new DOMMatrix(getComputedStyle(actor).transform);
			const angle = (Math.atan2(pose.b, pose.a) * 180) / Math.PI;
			const end = target.getBoundingClientRect();
			const x = end.left + end.width / 2 - start.left - start.width / 2;
			const y = end.top + end.height / 2 - start.top - start.height / 2;
			const scale = end.width / actor.offsetWidth;
			overlay.dataset.landing = "";
			const colored = target.closest('[data-colored="true"]');
			const hop = actor.animate(
				[
					{
						transform: `translate(0, ${pose.f}px) rotate(${angle}deg)`,
						filter: `${getComputedStyle(actor).filter} saturate(1) contrast(1)`,
					},
					{
						transform: `translate(${x / 2}px, ${y / 2 - 48}px) rotate(${angle / 2 + 180}deg) scale(${(1 + scale) / 2})`,
					},
					{
						transform: `translate(${x}px, ${y}px) rotate(360deg) scale(${scale})`,
						filter: colored
							? `grayscale(0) brightness(1) ${getComputedStyle(target).filter}`
							: `${getComputedStyle(target).filter} saturate(1) contrast(1)`,
					},
				],
				{
					duration: 490,
					easing: "cubic-bezier(.3,.08,.24,1)",
					fill: "forwards",
				},
			);
			await hop.finished.catch(() => {});
			if (!cancelled) setVisible(false);
		}
		void land(layer);
		return () => {
			cancelled = true;
		};
	}, [hydrated, visible, router]);

	if (!visible) return null;
	return (
		<section
			className="desert-entrance"
			ref={entrance}
			aria-label="Loading desert"
		>
			<div className="entrance-track">
				<svg className="entrance-sand" viewBox="0 0 340 48" aria-hidden="true">
					<path stroke="currentColor" opacity="0.58" d={sand} />
				</svg>
				<div className="entrance-roll">
					<img src={weed} fetchPriority="high" alt="" />
				</div>
			</div>
			<a href="#latest-posts">Skip intro</a>
		</section>
	);
}
