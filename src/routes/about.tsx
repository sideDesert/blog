import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { scenes } from "#/components/ascii-art/workshop/scenes";
import { WorkshopScene } from "#/components/ascii-art/workshop/WorkshopScene";
import { DesertAudio } from "#/components/audio/DesertAudio";
import { WalkScenery } from "#/components/eggs/DesertWalk";
import { TentPuppets } from "#/components/eggs/TentPuppets";
import { GitHubLogo, LinkedInLogo, XLogo } from "#/components/SocialIcons";
import { desertMain } from "#/components/ui/desert-layout";
import { pageHead } from "#/lib/pageHead";

const contactLinks = [
	{
		label: "GitHub",
		href: "https://github.com/sideDesert",
		logo: GitHubLogo,
	},
	{
		label: "LinkedIn",
		href: "https://www.linkedin.com/in/siddarth-saha-a02b64222/",
		logo: LinkedInLogo,
	},
	{
		label: "X",
		href: "https://x.com/siddarthsaha1",
		logo: XLogo,
	},
	{
		label: "siddarthsahadev@gmail.com",
		href: "mailto:siddarthsahadev@gmail.com",
		logo: Mail,
	},
];

export const Route = createFileRoute("/about")({
	component: About,
	head: () =>
		pageHead(
			"/about",
			"About | Siddarth Saha",
			"Meet Siddarth Saha, a software engineer interested in databases, operating systems, and distributed systems.",
		),
});

function About() {
	return (
		<main className={desertMain}>
			<header className="grid items-center gap-4 pt-6 md:grid-cols-[1.1fr_1fr] md:gap-[5%] md:py-9">
				<div>
					<h1 className="text-[clamp(1.375rem,2vw,1.625rem)] leading-tight font-semibold tracking-tight">
						Siddarth Saha
					</h1>
					<p className="mt-4 max-w-[48ch] text-base leading-relaxed md:text-xl">
						I’m a software engineer at ServiceNow. I studied Civil Engineering
						at IIT Hyderabad.
					</p>
					<div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
						{contactLinks.map(({ label, href, logo: Logo }) => (
							<a
								key={label}
								href={href}
								target={href.startsWith("mailto:") ? undefined : "_blank"}
								rel="noreferrer"
								aria-label={label}
								className="group inline-flex items-center gap-1.5 hover:text-muted-foreground [&_svg]:size-4"
							>
								<Logo />
								<span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
									{label}
								</span>
							</a>
						))}
					</div>
				</div>
				<div className="relative">
					<div className="relative h-32 w-full overflow-hidden md:h-auto md:aspect-[2.15] md:mask-l-from-85% [&>.workshop-scene]:h-full">
						<WorkshopScene scene={scenes.about.public} />
						<TentPuppets />
						<WalkScenery page="about" />
					</div>
					<div className="absolute top-0 right-0">
						<DesertAudio />
					</div>
				</div>
			</header>
			<div className="[&>section]:grid [&>section]:gap-1 [&>section]:border-t [&>section]:border-border [&>section]:py-5 md:[&>section]:grid-cols-[24%_minmax(0,66ch)] md:[&>section]:gap-[3%] [&_p]:leading-relaxed md:[&_p]:text-base">
				<section>
					<h2 className="mb-2 text-base font-semibold">What I work on</h2>
					<p>
						At ServiceNow, my recent work has involved AI agent harnesses,
						virtual machines, sandboxed execution, and network isolation. I'm
						interested in systems engineering and working with people who care
						about building software.
					</p>
				</section>
				<section>
					<h2 className="mb-2 text-base font-semibold">What I’m learning</h2>
					<p>
						Outside work, I've been studying operating systems, implementing
						database internals, and exploring distributed systems. I love
						building things from scratch and questioning abstractions.
					</p>
				</section>
			</div>
		</main>
	);
}
