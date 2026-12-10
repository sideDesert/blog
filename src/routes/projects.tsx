import { createFileRoute } from "@tanstack/react-router";
import bustubArt from "#/assets/projects/bustub.webp";
import rabbitholeArt from "#/assets/projects/rabbithole.webp";
import shibaArt from "#/assets/projects/shiba.webp";
import smallocArt from "#/assets/projects/smalloc.webp";
import { scenes } from "#/components/ascii-art/workshop/scenes";
import { DesertMasthead } from "#/components/ui/DesertMasthead";
import { desertMain } from "#/components/ui/desert-layout";
import { pageHead } from "#/lib/pageHead";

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
		height: 300,
		description:
			"A learning agent with branching conversations and scheduled reviews.",
		technology: "Python · EverMemOS",
		source: "https://github.com/sideDesert/rabbithole",
	},
	{
		name: "BusTub",
		art: bustubArt,
		height: 208,
		description: "Database internals I built while studying CMU 15-445.",
		technology: "C++ · Self-study",
	},
	{
		name: "Smalloc",
		art: smallocArt,
		height: 228,
		description: "A small memory allocator I wrote to learn C.",
		technology: "C · mmap",
		source: "https://github.com/sideDesert/smalloc",
	},
	{
		name: "Shiba Browser",
		art: shibaArt,
		height: 228,
		description:
			"A prototype for streaming a shared browser’s video and audio to multiple viewers.",
		technology: "Go · WebRTC · GStreamer",
		source: "https://github.com/sideDesert/shiba-browser",
	},
];

function Projects() {
	return (
		<main className={desertMain}>
			<DesertMasthead
				title="Projects"
				description="Things I’ve built to learn how software works."
				scene={scenes.projects.public}
			/>
			<ul
				aria-label="Project catalogue"
				className="md:grid md:max-h-[32rem] md:flex-1"
			>
				{projects.map((project) => (
					<li
						key={project.name}
						className="grid grid-cols-[clamp(3.5rem,19vw,5rem)_1fr] items-start gap-x-4 gap-y-0.5 border-t border-border py-2.5 first:border-t-0 md:py-2 md:grid-cols-[17%_22%_1fr_auto] md:items-center md:gap-x-[3%]"
					>
						<div className="relative row-span-3 h-14 md:row-span-1 md:h-auto md:self-stretch">
							<img
								src={project.art}
								alt=""
								width={610}
								height={project.height}
								className="absolute inset-0 m-auto h-full max-h-24 w-full object-contain dark:invert"
							/>
						</div>
						<h2 className="text-[clamp(1.25rem,1.65vw,1.5rem)] leading-tight font-semibold tracking-tight">
							{project.name}
						</h2>
						<div className="col-start-2 md:col-start-auto">
							<p className="max-w-[48ch] text-sm md:text-base">
								{project.description}
							</p>
							<p className="mt-1 text-xs text-muted-foreground md:text-sm">
								{project.technology}
							</p>
						</div>
						{project.source && (
							<a
								href={project.source}
								aria-label={`View ${project.name} source`}
								className="col-start-2 w-fit whitespace-nowrap text-sm underline underline-offset-4 md:col-start-4"
							>
								View source
							</a>
						)}
					</li>
				))}
			</ul>
		</main>
	);
}
