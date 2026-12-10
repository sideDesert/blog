import { useRouterState } from "@tanstack/react-router";
import { CarriedTumbleweed, WalkScenery } from "./eggs/DesertWalk";

export default function Footer() {
	const route = useRouterState({
		select: (state) => state.matches.at(-1)?.routeId,
	});
	const path = useRouterState({
		select: (state) => state.location.pathname.replace(/\/$/, "") || "/",
	});
	const hasScene =
		route === "/" ||
		route === "/projects" ||
		route === "/posts/" ||
		route === "/about";
	return (
		<footer className="relative mx-auto flex w-[min(100rem,calc(100%-2*clamp(1rem,4.35vw,5rem)))] flex-wrap justify-between gap-x-4 gap-y-2 border-t border-[var(--rule)] [padding-block:0.625rem_1rem] type-meta">
			<CarriedTumbleweed />
			{!hasScene && <WalkScenery key={path} page="wayside" location={path} />}
			<p>Siddarth Saha · Personal site</p>
		</footer>
	);
}
