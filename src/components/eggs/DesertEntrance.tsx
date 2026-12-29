import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import weed from "#/assets/eggs/tumbleweed.webp";
import "./desert-entrance.css";

const frame = () =>
	new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

async function sceneReady() {
	// Window load includes the CSS masks used for grass and paper grain.
	if (document.readyState !== "complete") {
		await new Promise<void>((resolve) =>
			window.addEventListener("load", () => resolve(), { once: true }),
		);
	}
	// The terrain mounts on hydration. ResizeObserver paints sky and ground after layout.
	await frame();
	await frame();
	await Promise.allSettled([
		document.fonts.ready,
		...Array.from(
			document.querySelectorAll<HTMLImageElement>("main img"),
			(image) => image.decode(),
		),
	]);
	await frame();
}

export function DesertEntrance() {
	const hydrated = useHydrated();
	const [visible, setVisible] = useState(!hydrated);
	const entrance = useRef<HTMLElement>(null);

	useEffect(() => {
		const layer = entrance.current;
		if (!visible || !layer || !hydrated) return;
		let cancelled = false;
		let target: HTMLImageElement | null = null;
		async function land(overlay: HTMLElement) {
			await sceneReady();
			if (cancelled) return;
			target = document.querySelector<HTMLImageElement>(".walk-weed img");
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
			for (const animation of actor.parentElement.getAnimations({
				subtree: true,
			}))
				animation.pause();
			actor.parentElement.animate([{ opacity: 1 }], {
				duration: 100,
				fill: "forwards",
			});
			const start = actor.parentElement.getBoundingClientRect();
			const pose = new DOMMatrix(getComputedStyle(actor).transform);
			const angle = (Math.atan2(pose.b, pose.a) * 180) / Math.PI;
			const end = target.getBoundingClientRect();
			const x = end.left + end.width / 2 - start.left - start.width / 2;
			const y = end.top + end.height / 2 - start.top - start.height / 2;
			const scale = end.width / actor.offsetWidth;
			target.style.visibility = "hidden";
			overlay.dataset.landing = "";
			const hop = actor.animate(
				[
					{ transform: `translate(0, ${pose.f}px) rotate(${angle}deg)` },
					{
						transform: `translate(${x / 2}px, ${y / 2 - 48}px) rotate(${angle / 2 + 180}deg) scale(${(1 + scale) / 2})`,
					},
					{
						transform: `translate(${x}px, ${y}px) rotate(360deg) scale(${scale})`,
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
			if (target) target.style.visibility = "";
		};
	}, [hydrated, visible]);

	if (!visible) return null;
	return (
		<section
			className="desert-entrance"
			ref={entrance}
			aria-label="Loading desert"
		>
			<div className="entrance-track">
				<div className="entrance-roll">
					<img src={weed} fetchPriority="high" alt="" />
				</div>
			</div>
			<a href="#latest-posts">Skip intro</a>
		</section>
	);
}
