import { useId, useState } from "react";
import { CoyoteHands, RabbitHand } from "./PuppetHands";
import "./field-notes.css";

const stages = [
	{ next: "Make a rabbit shadow on the tent", scene: "" },
	{
		next: "Make a coyote shadow on the tent",
		scene: "A hand raises two fingers. A rabbit lifts its ears.",
	},
	{
		next: "Put the shadow puppets away",
		scene: "Two hands make a coyote's open jaws. The rabbit ducks.",
	},
] as const;

export function TentPuppets() {
	const [stage, setStage] = useState(0);
	const id = useId();
	return (
		<>
			{stage > 0 && (
				<svg
					viewBox="0 0 1000 500"
					preserveAspectRatio="none"
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 size-full"
				>
					<defs>
						<clipPath id={id}>
							<path d="M394 313l85 7 51 61-79 17Z" />
						</clipPath>
						<radialGradient id={`${id}-light`}>
							<stop stopColor="#fff7e7" />
							<stop offset=".57" stopColor="#fff7e7" stopOpacity=".71" />
							<stop offset="1" stopColor="#fff7e7" stopOpacity="0" />
						</radialGradient>
						<pattern
							id={`${id}-weave`}
							width="4.2"
							height="5.4"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(-12)"
						>
							<path
								d="M0 0v5.4m0-1h2.8"
								fill="none"
								stroke="#766750"
								opacity=".24"
								strokeWidth=".7"
							/>
						</pattern>
					</defs>
					<g clipPath={`url(#${id})`}>
						<ellipse
							className="puppet-lantern"
							cx="464"
							cy="357"
							rx="83"
							ry="46"
							fill={`url(#${id}-light)`}
						/>
						<RabbitHand ducking={stage === 2} />
						{stage === 2 && <CoyoteHands />}
						<path d="M394 313l85 7 51 61-79 17Z" fill={`url(#${id}-weave)`} />
						<path
							d="m407 317 51 65m-13-57 58 53m-72-36 25 43"
							fill="none"
							stroke="#685e50"
							strokeWidth=".9"
							opacity=".25"
						/>
					</g>
				</svg>
			)}
			<button
				type="button"
				aria-label={stages[stage].next}
				title={stages[stage].next}
				className="tent-puppet-trigger absolute left-[33.6%] top-[62.6%] h-[17%] w-[19.4%] cursor-pointer"
				onClick={() => setStage((current) => (current + 1) % stages.length)}
			>
				<svg
					viewBox="0 0 194 85"
					preserveAspectRatio="none"
					aria-hidden="true"
					className="puppet-focus pointer-events-none size-full overflow-visible"
				>
					<path
						d="M-3 82 57-4 145 3l54 66-84 18z"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.8"
						strokeDasharray="3 6"
					/>
				</svg>
			</button>
			<span className="sr-only" aria-live="polite">
				{stages[stage].scene}
			</span>
		</>
	);
}
