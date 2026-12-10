import {
	type CSSProperties,
	type PointerEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import tumbleweed from "#/assets/eggs/tumbleweed.webp";
import { useAppearance } from "#/lib/appearance";
import { WalkPostcard } from "./WalkPostcard";
import {
	type Direction,
	hasPostcard,
	moveWeed,
	type Page,
	type Point,
	restingSpots,
	useWalk,
	visit,
} from "./walkState";
import "./walk.css";

type Flight =
	| { phase: "arriving"; direction: Direction; steps: number }
	| { phase: "leaving"; direction: Direction };
let hand: Point | undefined;

function pointInScene(rect: DOMRect, x: number, y: number): Point {
	const coordinate = (px: number, size: number) => {
		const margin = Math.min(14, size / 2);
		return Math.max(margin, Math.min(size - margin, px)) / Math.max(size, 1);
	};
	return {
		x: coordinate(x - rect.left, rect.width),
		y: coordinate(y - rect.top, rect.height),
	};
}

export function CarriedTumbleweed() {
	const carried = useWalk()?.weed.kind === "carried";
	const { colorEnabled } = useAppearance();
	const sprite = useRef<HTMLImageElement>(null);
	useEffect(() => {
		const image = sprite.current;
		if (!carried || !image) return;
		function draw() {
			if (!hand || !image) return;
			image.style.left = `${Math.min(innerWidth - 25, hand.x + 13)}px`;
			image.style.top = `${Math.max(0, hand.y - 24)}px`;
		}
		const follow = (e: globalThis.PointerEvent) => {
			hand = { x: e.clientX, y: e.clientY };
			draw();
		};
		draw();
		window.addEventListener("pointermove", follow, { passive: true });
		window.addEventListener("pointerdown", follow, { passive: true });
		return () => {
			window.removeEventListener("pointermove", follow);
			window.removeEventListener("pointerdown", follow);
		};
	}, [carried]);
	return carried ? (
		<img
			ref={sprite}
			src={tumbleweed}
			data-colored={colorEnabled}
			className="weed-in-hand"
			alt=""
		/>
	) : null;
}

export function WalkScenery({
	page,
	location = page,
}: {
	page: Page;
	location?: string;
}) {
	const walk = useWalk();
	const { colorEnabled } = useAppearance();
	const [flight, setFlight] = useState<Flight | null>(null);
	const [dragPoint, setDragPoint] = useState<Point>();
	const drag = useRef<{
		id: number;
		x: number;
		y: number;
		dx: number;
		dy: number;
		caught: boolean;
	} | null>(null);
	const scene = useRef<HTMLDivElement>(null);
	const handledDrag = useRef(false);
	useEffect(() => {
		const incoming = visit(page, location);
		if (incoming) setFlight({ phase: "arriving", ...incoming });
	}, [page, location]);

	if (!walk) return null;
	const parked = walk.weed.kind === "parked" && walk.weed.location === location;
	const point =
		dragPoint ??
		(walk.weed.kind === "parked" && parked ? walk.weed.point : undefined);
	function send(direction: Direction) {
		setDragPoint(point);
		setFlight({ phase: "leaving", direction });
		moveWeed({ kind: "thrown", location, direction });
	}
	function press(e: PointerEvent<HTMLButtonElement>) {
		if (e.button !== 0 || !e.isPrimary || !scene.current) return;
		handledDrag.current = false;
		const box = e.currentTarget.getBoundingClientRect();
		const cx = box.left + box.width / 2,
			cy = box.top + box.height / 2;
		const point = pointInScene(scene.current.getBoundingClientRect(), cx, cy);
		drag.current = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			dx: cx - e.clientX,
			dy: cy - e.clientY,
			caught: Boolean(flight),
		};
		e.currentTarget.setPointerCapture(e.pointerId);
		setFlight(null);
		setDragPoint(point);
		moveWeed({ kind: "parked", location, point });
	}
	function release(e: PointerEvent<HTMLButtonElement>) {
		const start = drag.current;
		if (!start || e.pointerId !== start.id || !scene.current) return;
		drag.current = null;
		const dx = e.clientX - start.x;
		if (Math.abs(dx) >= 18 && Math.abs(dx) >= Math.abs(e.clientY - start.y)) {
			handledDrag.current = true;
			send(dx < 0 ? "left" : "right");
		} else if (start.caught || Math.hypot(dx, e.clientY - start.y) > 6) {
			handledDrag.current = true;
			moveWeed({
				kind: "parked",
				location,
				point: pointInScene(
					scene.current.getBoundingClientRect(),
					e.clientX + start.dx,
					e.clientY + start.dy,
				),
			});
			setDragPoint(undefined);
		}
	}
	return (
		<div
			ref={scene}
			className="desert-walk"
			data-stop={page}
			data-colored={colorEnabled}
		>
			{(parked || flight?.phase === "leaving") && (
				<button
					type="button"
					className="walk-weed"
					data-weed={flight?.phase ?? "parked"}
					data-direction={flight?.direction}
					style={{
						"--weed-x": `${(point ?? restingSpots[page]).x * 100}%`,
						"--weed-y": `${(point ?? restingSpots[page]).y * 100}%`,
						...(flight?.phase === "arriving" && { "--weed-steps": flight.steps }),
					} as CSSProperties}
					aria-label="Pick up the tumbleweed"
					title="Click to carry · drag to throw"
					aria-keyshortcuts="ArrowLeft ArrowRight"
					onAnimationEnd={(e) => {
						if (e.target === e.currentTarget) {
							setFlight(null);
							setDragPoint(undefined);
						}
					}}
					onPointerDown={press}
					onPointerMove={(e) => {
						const start = drag.current;
						if (start?.id === e.pointerId && scene.current)
							setDragPoint(
								pointInScene(
									scene.current.getBoundingClientRect(),
									e.clientX + start.dx,
									e.clientY + start.dy,
								),
							);
					}}
					onPointerUp={release}
					onPointerCancel={() => {
						drag.current = null;
						setDragPoint(undefined);
					}}
					onKeyDown={(e) => {
						if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
							e.preventDefault();
							send(e.key === "ArrowLeft" ? "left" : "right");
						}
					}}
					onClick={(e) => {
						if (e.detail && handledDrag.current) return;
						const box = e.currentTarget.getBoundingClientRect();
						hand = e.detail
							? { x: e.clientX, y: e.clientY }
							: { x: box.left + box.width / 2, y: box.top + box.height / 2 };
						setFlight(null);
						setDragPoint(undefined);
						moveWeed({ kind: "carried" });
					}}
				>
					<img src={tumbleweed} alt="" draggable={false} />
				</button>
			)}
			{walk.weed.kind === "carried" && (
				<button
					className="weed-drop"
					type="button"
					aria-label="Set down the tumbleweed here"
					title="Set down the tumbleweed"
					onClick={(e) => {
						const point =
							e.detail && scene.current
								? pointInScene(
										scene.current.getBoundingClientRect(),
										e.clientX,
										e.clientY,
									)
								: undefined;
						setFlight(null);
						setDragPoint(undefined);
						moveWeed({ kind: "parked", location, point });
					}}
				/>
			)}
			{page === "about" && hasPostcard(walk.trail) && (
				<WalkPostcard trail={walk.trail} />
			)}
		</div>
	);
}
