import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import {
	type CSSProperties,
	type PointerEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import bustubArt from "#/assets/projects/bustub.webp";
import bustubCard from "#/assets/projects/bustub-card.webp";
import rabbitholeArt from "#/assets/projects/rabbithole.webp";
import rabbitholeCard from "#/assets/projects/rabbithole-card.webp";
import smallocArt from "#/assets/projects/smalloc.webp";
import smallocCard from "#/assets/projects/smalloc-card.webp";
import { scenes } from "#/components/ascii-art/workshop/scenes";
import { WalkScenery } from "#/components/eggs/DesertWalk";
import { ShibaViewers } from "#/components/projects/ShibaViewers";
import { DesertMasthead } from "#/components/ui/DesertMasthead";
import { desertMain } from "#/components/ui/desert-layout";
import { pageHead } from "#/lib/pageHead";

import "#/components/projects/project-cards.css";

export const Route = createFileRoute("/projects")({
	component: Projects,
	head: () =>
		pageHead(
			"/projects",
			"Projects | Siddarth Saha",
			"Explore projects by Siddarth Saha, including a database engine, a memory allocator, and a learning agent.",
		),
});

const projects = [
	{
		name: "Rabbithole",
		art: rabbitholeArt,
		card: rabbitholeCard,
		height: 300,
		description:
			"A learning agent with branching conversations and scheduled reviews.",
		technology: "Python · EverMemOS",
		source: "https://github.com/sideDesert/rabbithole",
	},
	{
		name: "BusTub",
		art: bustubArt,
		card: bustubCard,
		height: 208,
		description: "Database internals I built while studying CMU 15-445.",
		technology: "C++ · Self-study",
	},
	{
		name: "Smalloc",
		art: smallocArt,
		card: smallocCard,
		height: 228,
		description: "A small memory allocator I wrote to learn C.",
		technology: "C · mmap",
		source: "https://github.com/sideDesert/smalloc",
	},
	{
		name: "Shiba Browser",
		website: "https://shibabrowser.xyz",
		artwork: ShibaViewers,
		description:
			"A prototype for streaming a shared browser’s video and audio to multiple viewers.",
		technology: "Go · WebRTC · GStreamer",
		source: "https://github.com/sideDesert/shiba-browser",
	},
];

function ProjectDeck() {
	const catalogue = useRef<HTMLUListElement>(null);
	const [turn, setTurn] = useState(0);
	const [mobile, setMobile] = useState(false);
	const count = projects.length;
	const active = ((turn % count) + count) % count;
	const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
	const dragged = useRef(false);

	useEffect(() => {
		const root = catalogue.current;
		if (!root) return;
		const media = window.matchMedia("(width < 48rem)");
		let previousTime = -Infinity;
		let distance = 0;
		let advanced = false;

		function wheel(event: WheelEvent) {
			if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY))
				return;
			event.preventDefault();
			// Momentum keeps sending wheel events after the fingers leave the trackpad.
			if (event.timeStamp - previousTime > 180) {
				distance = 0;
				advanced = false;
			}
			previousTime = event.timeStamp;
			if (advanced) return;
			const unit =
				event.deltaMode === 1
					? 16
					: event.deltaMode === 2
						? window.innerWidth
						: 1;
			distance += event.deltaX * unit;
			if (Math.abs(distance) < 30) return;
			advanced = true;
			const direction = Math.sign(distance);
			setTurn((value) => value + direction);
		}

		function layout() {
			setMobile(media.matches);
			gesture.current = null;
			dragged.current = false;
			previousTime = -Infinity;
			if (media.matches)
				root?.addEventListener("wheel", wheel, { passive: false });
			else root?.removeEventListener("wheel", wheel);
		}

		layout();
		media.addEventListener("change", layout);
		return () => {
			media.removeEventListener("change", layout);
			root.removeEventListener("wheel", wheel);
		};
	}, []);

	function start(event: PointerEvent<HTMLUListElement>) {
		if (!mobile || !event.isPrimary || event.button !== 0) return;
		dragged.current = false;
		gesture.current = {
			id: event.pointerId,
			x: event.clientX,
			y: event.clientY,
		};
		(event.target as Element).setPointerCapture(event.pointerId);
	}

	function finish(event: PointerEvent<HTMLUListElement>) {
		const drag = gesture.current;
		if (!drag || event.pointerId !== drag.id) return;
		gesture.current = null;
		if (event.type !== "pointerup") return;
		const dx = event.clientX - drag.x;
		const dy = event.clientY - drag.y;
		dragged.current = Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy);
		if (dragged.current && Math.abs(dx) >= 30)
			setTurn((value) => value - Math.sign(dx));
	}

	return (
		<div className="project-deck md:contents">
			<ul
				ref={catalogue}
				aria-label="Project catalogue"
				tabIndex={mobile ? 0 : undefined}
				aria-keyshortcuts={mobile ? "ArrowLeft ArrowRight" : undefined}
				onKeyDown={(event) => {
					if (!mobile || event.target !== event.currentTarget) return;
					if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
					event.preventDefault();
					setTurn((value) => value + (event.key === "ArrowRight" ? 1 : -1));
				}}
				className="project-catalogue md:grid md:max-h-[32rem] md:flex-1"
				onPointerDown={start}
				onPointerUp={finish}
				onPointerCancel={finish}
				onDragStart={(event) => {
					if (gesture.current) event.preventDefault();
				}}
				onClickCapture={(event) => {
					if (dragged.current && event.detail > 0) {
						event.preventDefault();
						event.stopPropagation();
						dragged.current = false;
					}
				}}
			>
				{projects.map((project, index) => (
					<li
						key={project.name}
						className="md:border-t md:border-border md:first:border-t-0"
						data-position={(index - active + count) % count}
						inert={mobile && active !== index}
						style={
							{
								"--angle": `${((index - turn) * 360) / count}deg`,
							} as CSSProperties
						}
					>
						<article className="project-card md:grid md:h-full md:grid-cols-[17%_22%_1fr_auto] md:items-center md:gap-x-[3%] md:py-2">
							<div
								className="project-plate relative md:self-stretch"
								data-print-plate=""
							>
								{project.artwork ? (
									<project.artwork
										key={mobile && active !== index ? "resting" : "visible"}
									/>
								) : (
									<picture>
										<source media="(width < 48rem)" srcSet={project.card} />
										<img
											src={project.art}
											alt=""
											width={610}
											height={project.height}
											className="project-image absolute inset-0 m-auto size-full object-contain md:max-h-24 dark:invert"
										/>
									</picture>
								)}
							</div>
							<span
								aria-hidden="true"
								className="project-count pointer-events-none absolute top-3 right-4 type-meta text-muted-foreground tabular-nums md:hidden"
							>
								{index + 1} / {count}
							</span>
							<h2 className="project-title type-section">{project.name}</h2>
							<div className="project-summary">
								<p className="project-description md:max-w-[48ch]">
									{project.description}
								</p>
								<p className="project-tech type-meta md:mt-1 text-muted-foreground">
									{project.technology}
								</p>
							</div>
							{project.source && (
								<div className="flex items-center gap-4 md:col-start-4">
									{project.website && (
										<a
											className="project-source type-meta underline underline-offset-4"
											href={project.website}
											target="_blank"
											rel="noopener noreferrer"
											aria-label={`Open ${project.name} in a new tab`}
										>
											Open
											<ArrowUpRight
												className="md:hidden"
												size={13}
												aria-hidden="true"
											/>
										</a>
									)}
									<a
										className="project-source type-meta whitespace-nowrap underline underline-offset-4"
										href={project.source}
										aria-label={`View ${project.name} source`}
									>
										View source{" "}
										<ArrowUpRight
											className="md:hidden"
											size={13}
											aria-hidden="true"
										/>
									</a>
								</div>
							)}
						</article>
					</li>
				))}
			</ul>
			<p className="sr-only md:hidden" aria-live="polite" aria-atomic="true">
				{projects[active].name}, project {active + 1} of {count}
			</p>
		</div>
	);
}

function Projects() {
	return (
		<main className={desertMain}>
			<DesertMasthead
				title="Projects"
				description="Things I’ve built to learn how software works."
				scene={scenes.projects.public}
				sceneOverlay={<WalkScenery page="projects" />}
			/>
			<ProjectDeck />
		</main>
	);
}
