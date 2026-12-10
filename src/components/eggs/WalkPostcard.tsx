import postcard from "#/assets/eggs/field-postcard.webp";
import { useRef, useState } from "react";

export const stops = {
	home: "Home",
	projects: "Projects",
	blog: "Blog",
	about: "About",
} as const;
export type Stop = keyof typeof stops;

const positions: Record<Stop, [number, number]> = {
	home: [40, 83],
	projects: [97, 32],
	blog: [167, 92],
	about: [240, 48],
};

const landmarks: Record<Stop, string> = {
	home: "M0 0v-12m0 7q-4 1-4-2v-3m4 7q4 0 4-4v-2",
	projects: "M-5 0l5-15L5 0M-3-4l5-4-3-3m-3 6h8M-2-15q2-2 4 0",
	blog: "M-8-7q4-2 8 0 4-2 8 0l-2 7q-3-2-7-1-4-2-9-1zM0-7l-1 6",
	about: "M-8 0l6-11 7 11zm6-11 7 1 6 9-6 1m-8-1 2-5 3 6",
};

export function WalkPostcard({ trail }: { trail: Stop[] }) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [flipped, setFlipped] = useState(false);
	return (
		<>
			<button
				className="walk-postcard"
				type="button"
				aria-label="Pick up the postcard beside the tent"
				aria-haspopup="dialog"
				onClick={() => {
					setFlipped(false);
					dialog.current?.showModal();
				}}
			>
				<img src={postcard} alt="" draggable={false} />
			</button>
			<dialog
				ref={dialog}
				aria-label="Postcard from your desert walk"
				className="walk-dialog"
			>
				<div className="aged-paper postcard-sheet">
					{flipped ? (
						<>
							<h2>Your desert walk</h2>
							<svg
								viewBox="0 0 280 125"
								aria-hidden="true"
								fill="none"
								stroke="currentColor"
							>
								<path
									d="m3 28 15-4 5-8 20 3 19-8m130 102 21-11 15 2 19-12 24 3"
									strokeDasharray="1 4"
									opacity=".65"
								/>
								<polyline
									points={trail.map((s) => positions[s].join(",")).join(" ")}
									strokeDasharray="3 4"
								/>
								{(Object.keys(stops) as Stop[]).map((stop) => {
									const [x, y] = positions[stop];
									return (
										<g key={stop}>
											<path
												d={landmarks[stop]}
												transform={`translate(${x} ${y})`}
												fill="var(--postcard-paper)"
												strokeLinejoin="round"
												strokeLinecap="round"
											/>
											<text
												x={x}
												y={y + 15}
												textAnchor="middle"
												fill="currentColor"
												stroke="var(--postcard-paper)"
												strokeWidth="4"
												paintOrder="stroke"
												fontSize="10"
											>
												{stops[stop]}
											</text>
										</g>
									);
								})}
							</svg>
							<p>{trail.map((s) => stops[s]).join(" → ")}</p>
						</>
					) : (
						<figure className="postcard-print">
							<img
								src={postcard}
								alt="An ink-stippled view of the Home mesas and saguaros"
							/>
							<figcaption>Greetings from sideDesert</figcaption>
						</figure>
					)}
					<div className="walk-card-actions">
						<button type="button" onClick={() => setFlipped(!flipped)}>
							Flip postcard ↻
						</button>
						<button type="button" onClick={() => dialog.current?.close()}>
							Put back
						</button>
					</div>
				</div>
			</dialog>
		</>
	);
}
