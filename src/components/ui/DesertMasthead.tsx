import type { ReactNode } from "react";
import type { Scene } from "#/components/ascii-art/workshop/scenes";
import { WorkshopScene } from "#/components/ascii-art/workshop/WorkshopScene";
import { DesertAudio } from "#/components/audio/DesertAudio";

export function DesertMasthead({
	title,
	description,
	scene,
	children,
}: {
	title: string;
	description: string;
	scene: Scene;
	children?: ReactNode;
}) {
	return (
		<header className="grid grid-cols-[auto_1fr] items-center gap-4 border-b border-border sm:grid-cols-2">
			<div>
				<div className="flex items-center gap-2">
					<h1 className="text-xl font-semibold">{title}</h1>
					<DesertAudio />
				</div>
				<p className="mt-1 hidden text-sm text-muted-foreground sm:block">
					{description}
				</p>
				{children}
			</div>
			<div className="flex h-20 items-center justify-end overflow-hidden sm:h-36 [&_.workshop-scene>button[aria-pressed]]:w-12 sm:[&_.workshop-scene>button[aria-pressed]]:w-16 [&>.workshop-scene]:self-center [&>.workshop-scene]:mask-l-from-75% [&>.workshop-scene]:aspect-2/1 [&>.workshop-scene]:w-full [&>.workshop-scene]:max-w-48 sm:[&>.workshop-scene]:max-w-88">
				<WorkshopScene scene={scene} />
			</div>
		</header>
	);
}
