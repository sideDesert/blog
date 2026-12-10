import type { ReactNode } from "react";
import { DesertAudio } from "#/components/audio/DesertAudio";
import { desertAside, desertRow } from "./desert-layout";

export function DesertPageIntro({
	title,
	description,
	landscape,
	panelRef,
	editing,
	children,
}: {
	title: string;
	description: string;
	landscape: ReactNode;
	panelRef: (node: HTMLDivElement | null) => void;
	editing: boolean;
	children?: ReactNode;
}) {
	return (
		<div
			className={`${desertRow} border-b border-(--rule) pb-5 min-[56rem]:pb-0`}
		>
			<div className="mx-auto aspect-2/1 w-full min-w-0 max-w-lg self-start [&>*]:h-full min-[56rem]:max-h-(--desert-art-height) min-[56rem]:max-w-none">
				{landscape}
			</div>
			<header
				className={`${desertAside} relative min-[56rem]:static mt-2 min-[56rem]:mt-0 min-[56rem]:py-5 min-[56rem]:pr-3`}
			>
				<div inert={editing} className={editing ? "invisible" : undefined}>
					<div className="flex items-start justify-between gap-2">
						<h1 className="text-[1.625rem] font-semibold leading-[1.2]">
							{title}
						</h1>
						<DesertAudio />
					</div>
					<p className="mt-4 max-w-[42ch] text-[0.925rem] min-[56rem]:mt-5">
						{description}
					</p>
					{children}
				</div>
				<div
					ref={panelRef}
					hidden={!editing}
					className="absolute inset-y-0 right-0 z-10 w-full overflow-hidden bg-background min-[56rem]:w-(--home-aside-width) min-[56rem]:border-l min-[56rem]:border-(--rule)"
				/>
			</header>
		</div>
	);
}
