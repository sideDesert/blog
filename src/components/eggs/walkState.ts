import { useSyncExternalStore } from "react";
import { type Stop, stops } from "./WalkPostcard";

export type Page = Stop | "wayside";
export type Direction = "left" | "right";
export type Point = { x: number; y: number };
type Weed =
	| { kind: "parked"; location: string; point?: Point }
	| { kind: "thrown"; location: string; direction: Direction }
	| { kind: "carried" };
type Walk = { trail: Stop[]; page?: Page; weed: Weed };

const key = "sideDesert.walk.v2";
const initial: Walk = { trail: [], weed: { kind: "parked", location: "home" } };
const listeners = new Set<() => void>();
let current: Walk | undefined;

function isStop(value: unknown): value is Stop {
	return typeof value === "string" && Object.hasOwn(stops, value);
}

function restore(): Walk {
	try {
		const saved = JSON.parse(
			sessionStorage.getItem(key) ??
				sessionStorage.getItem("sideDesert.walk.v1") ??
				"null",
		);
		if (!saved || !Array.isArray(saved.trail) || !saved.trail.every(isStop))
			return initial;
		const page =
			isStop(saved.page) || saved.page === "wayside" ? saved.page : undefined;
		const walk = { trail: saved.trail, page };
		const weed = saved.weed;
		if (weed?.kind === "carried") return { ...walk, weed: { kind: "carried" } };
		if (typeof weed?.location === "string") {
			if (
				weed.kind === "thrown" &&
				(weed.direction === "left" || weed.direction === "right")
			)
				return { ...walk, weed };
			if (weed.kind === "parked") {
				const point = weed.point;
				return {
					...walk,
					weed: {
						kind: "parked",
						location: weed.location,
						point:
							point &&
							[point.x, point.y].every(
								(n) => Number.isFinite(n) && n >= 0 && n <= 1,
							)
								? point
								: undefined,
					},
				};
			}
		}
		if (page && weed === "travelling")
			return {
				...walk,
				weed: { kind: "thrown", location: page, direction: "right" },
			};
		if (page && weed === "caught")
			return { ...walk, weed: { kind: "parked", location: page } };
		return { ...walk, weed: initial.weed };
	} catch {
		return initial;
	}
}

function snapshot() {
	current ??= restore();
	return current;
}

function save(walk: Walk) {
	current = walk;
	try {
		sessionStorage.setItem(key, JSON.stringify(walk));
	} catch {
		/* Keep playing with storage disabled. */
	}
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
export function useWalk() {
	return useSyncExternalStore<Walk | undefined>(
		subscribe,
		snapshot,
		() => undefined,
	);
}

export function moveWeed(weed: Weed) {
	save({ ...snapshot(), weed });
}

export function hasPostcard(trail: Stop[]) {
	return (
		trail.at(-1) === "about" &&
		new Set(trail).size === Object.keys(stops).length
	);
}

export const restingSpots: Record<Page, Point> = {
	home: { x: 0.48, y: 0.91 },
	blog: { x: 0.46, y: 0.84 },
	projects: { x: 0.46, y: 0.85 },
	about: { x: 0.22, y: 0.8 },
	wayside: { x: 0.3, y: 0 },
};

const stopOrder: Stop[] = ["home", "blog", "projects", "about"];

function stopIndex(location: string) {
	if (isStop(location)) return stopOrder.indexOf(location);
	return location.startsWith("/posts/") ? 1.5 : stopOrder.length;
}

export function visit(page: Page, location: string) {
	const walk = snapshot();
	// The previous format grouped all pages without an illustration under "wayside".
	const weed =
		page === "wayside" &&
		walk.weed.kind !== "carried" &&
		walk.weed.location === "wayside"
			? { ...walk.weed, location }
			: walk.weed;
	const changedScene = weed.kind !== "carried" && weed.location !== location;
	let incoming: { direction: Direction; steps: number } | undefined;
	let landing: Point | undefined;
	if (changedScene && (walk.page || weed.kind === "thrown")) {
		const delta = stopIndex(location) - stopIndex(weed.location);
		const steps = Math.max(1, Math.abs(delta));
		const direction = weed.kind === "thrown" ? weed.direction : delta < 0 ? "left" : "right";
		const reach = 0.40 + 0.14 * (steps - 1);
		incoming = { direction, steps };
		landing = { x: direction === "right" ? reach : 1 - reach, y: restingSpots[page].y };
	}
	if (page !== walk.page || weed !== walk.weed || changedScene) {
		save({
			page,
			trail:
				page !== walk.page && isStop(page) && !hasPostcard(walk.trail)
					? [...walk.trail, page]
					: walk.trail,
			weed: changedScene ? { kind: "parked", location, point: landing } : weed,
		});
	}
	return incoming;
}
