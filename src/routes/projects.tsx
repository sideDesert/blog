import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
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
		artwork: ShibaViewers,
		description:
			"A prototype for streaming a shared browser’s video and audio to multiple viewers.",
		technology: "Go · WebRTC · GStreamer",
		source: "https://github.com/sideDesert/shiba-browser",
	},
];

function ProjectDeck() {
	const catalogue = useRef<HTMLUListElement>(null);
	const [active, setActive] = useState(0);
	const gesture = useRef<{
		id: number;
		x: number;
		y: number;
		scroll: number;
		index: number;
	} | null>(null);
	const dragged = useRef(false);

	function start(event: PointerEvent<HTMLUListElement>) {
		if (
			!event.isPrimary ||
			event.button !== 0 ||
			!window.matchMedia("(width < 48rem)").matches
		)
			return;
		dragged.current = false;
		gesture.current = {
			id: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			scroll: event.currentTarget.scrollLeft,
			index: active,
		};
		(event.target as Element).setPointerCapture(event.pointerId);
	}

	function move(event: PointerEvent<HTMLUListElement>) {
		const drag = gesture.current;
		if (!drag || event.pointerId !== drag.id) return;
		const dx = event.clientX - drag.x;
		if (!dragged.current) {
			if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(event.clientY - drag.y))
				return;
			dragged.current = true;
			event.currentTarget.dataset.dragging = "";
		}
		event.currentTarget.scrollLeft = drag.scroll - dx;
	}

	function finish(event: PointerEvent<HTMLUListElement>) {
		const drag = gesture.current;
		if (!drag || event.pointerId !== drag.id) return;
		gesture.current = null;
		delete event.currentTarget.dataset.dragging;
		if (!dragged.current) return;
		const dx = event.clientX - drag.x;
		const step =
			event.type === "pointerup" && Math.abs(dx) >= 30 ? -Math.sign(dx) : 0;
		select(Math.max(0, Math.min(projects.length - 1, drag.index + step)));
	}

	useEffect(() => {
		const root = catalogue.current;
		if (!root) return;
		const observer = new IntersectionObserver(
			(entries) => {
				const current = entries.find((entry) => entry.isIntersecting);
				if (current)
					setActive(Array.from(root.children).indexOf(current.target));
			},
			{ root, rootMargin: "0px -48% 0px -48%" },
		);
		for (const card of root.children) observer.observe(card);
		return () => observer.disconnect();
	}, []);

	function select(index: number) {
		const root = catalogue.current;
		const item = root?.children[index];
		if (!root || !item) return;
		const offset =
			item.getBoundingClientRect().left - root.getBoundingClientRect().left;
		root.scrollBy({
			left: offset - (root.clientWidth - item.clientWidth) / 2,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
				? "instant"
				: "smooth",
		});
	}

	return (
		<div className="project-deck md:contents">
			<ul
				ref={catalogue}
				aria-label="Project catalogue"
				id="project-catalogue"
				className="project-catalogue md:grid md:max-h-[32rem] md:flex-1"
				onPointerDown={start}
				onPointerMove={move}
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
						data-position={Math.sign(index - active)}
					>
						<article className="project-card md:grid md:h-full md:grid-cols-[17%_22%_1fr_auto] md:items-center md:gap-x-[3%] md:py-2">
							<div
								className="project-plate relative md:self-stretch"
								data-print-plate=""
							>
								{project.artwork ? (
									<project.artwork />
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
							<h2 className="project-title md:text-[clamp(1.25rem,1.65vw,1.5rem)] md:leading-tight md:font-semibold md:tracking-tight">
								{project.name}
							</h2>
							<div className="project-summary">
								<p className="project-description md:max-w-[48ch] md:text-base">
									{project.description}
								</p>
								<p className="project-tech md:mt-1 md:text-sm text-muted-foreground">
									{project.technology}
								</p>
							</div>
							{project.source && (
								<a
									className="project-source w-fit whitespace-nowrap underline underline-offset-4 md:col-start-4 md:text-sm"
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
							)}
						</article>
					</li>
				))}
			</ul>
			<div className="project-controls md:hidden">
				<button
					type="button"
					aria-label="Previous project"
					aria-controls="project-catalogue"
					disabled={active === 0}
					onClick={() => select(active - 1)}
				>
					<ArrowLeft size={18} />
				</button>
				<span aria-live="polite" aria-atomic="true">
					<span className="sr-only">{projects[active].name}, project </span>
					{active + 1} / {projects.length}
				</span>
				<button
					type="button"
					aria-label="Next project"
					aria-controls="project-catalogue"
					disabled={active === projects.length - 1}
					onClick={() => select(active + 1)}
				>
					<ArrowRight size={18} />
				</button>
			</div>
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
