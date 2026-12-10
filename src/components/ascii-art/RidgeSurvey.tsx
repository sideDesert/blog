import { useState } from "react";
import type { TerrainScene } from "./terrain/geometry";
import { terrainFrame } from "./terrain/shading";

export function RidgeSurvey({ scene }: { scene: TerrainScene }) {
	const [open, setOpen] = useState(false);
	const { top, height } = terrainFrame;
	const yPercent = (x: number) => ((scene.ridgeAt(x) - top) / height) * 100;
	const ridge = Array.from(
		{ length: 101 },
		(_, x) => `${x}% ${yPercent(x)}%`,
	).join(",");
	return (
		<>
			<button
				type="button"
				className="ridge-survey-target absolute inset-0 cursor-crosshair touch-pan-y select-none"
				style={{ clipPath: `polygon(0 100%,${ridge},100% 100%)` }}
				aria-label="Hold to survey the ridge"
				aria-pressed={open}
				onPointerDown={(event) => {
					if (event.button !== 0) return;
					event.currentTarget.setPointerCapture(event.pointerId);
					setOpen(true);
				}}
				onPointerUp={() => setOpen(false)}
				onPointerCancel={() => setOpen(false)}
				onLostPointerCapture={() => setOpen(false)}
				onBlur={() => setOpen(false)}
				onKeyDown={(event) => {
					if (event.key !== " " && event.key !== "Enter") return;
					event.preventDefault();
					setOpen(true);
				}}
				onKeyUp={(event) => {
					if (event.key !== " " && event.key !== "Enter") return;
					event.preventDefault();
					setOpen(false);
				}}
				onClick={(event) => {
					if (event.detail === 0) setOpen(!open);
				}}
			/>
			{open && (
				<div
					className="ridge-survey absolute inset-0 pointer-events-none"
					aria-hidden="true"
				>
					<svg
						aria-hidden="true"
						className="absolute inset-0 size-full"
						viewBox={`0 ${top} 100 ${height}`}
						preserveAspectRatio="none"
					>
						<polygon
							points={scene.silhouette}
							fill="var(--background)"
							fillOpacity=".82"
							stroke="currentColor"
							strokeWidth=".9"
							vectorEffect="non-scaling-stroke"
						/>
						{[8, 21, 34, 48, 62, 76, 89].map((x) => (
							<path
								key={x}
								d={`M${x},${scene.ridgeAt(x)}V100`}
								fill="none"
								stroke="currentColor"
								opacity=".42"
								strokeWidth=".7"
								strokeDasharray="3 4"
								vectorEffect="non-scaling-stroke"
							/>
						))}
					</svg>
					{[21, 48, 89].map((x) => (
						<span
							key={x}
							className="survey-stake"
							style={{ left: `${x}%`, top: `${yPercent(x)}%` }}
						>
							+{Math.round(terrainFrame.bottom - scene.ridgeAt(x))} m
						</span>
					))}
				</div>
			)}
		</>
	);
}
