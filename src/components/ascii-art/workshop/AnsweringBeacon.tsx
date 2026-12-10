import { useEffect, useRef, useState } from "react";

export function AnsweringBeacon({
	motion,
	lightTower,
}: {
	motion: boolean;
	lightTower: (brightness: number) => void;
}) {
	const light = useRef<HTMLSpanElement>(null);
	const taps = useRef<number[]>([]);
	const pause = useRef<number>(undefined);
	const dim = useRef<number>(undefined);
	const reply = useRef<Animation>(undefined);
	const [message, setMessage] = useState("");

	useEffect(() => {
		return () => {
			window.clearTimeout(pause.current);
			window.clearTimeout(dim.current);
			reply.current?.cancel();
			taps.current = [];
		};
	}, []);

	function transmit() {
		window.clearTimeout(pause.current);
		window.clearTimeout(dim.current);
		reply.current?.cancel();
		setMessage("");
		lightTower(2);
		dim.current = window.setTimeout(() => lightTower(1), 130);
		taps.current.push(performance.now());

		pause.current = window.setTimeout(() => {
			const beats = taps.current;
			taps.current = [];
			const offsets = beats.map((time) => time - beats[0]);
			const duration = offsets[offsets.length - 1] + 190;
			const flashes = offsets.flatMap((start, index) => {
				const length = Math.min(
					190,
					((offsets[index + 1] ?? Infinity) - start) * 0.6,
				);
				return [
					{ offset: start / duration, opacity: 1, easing: "steps(1, end)" },
					{
						offset: (start + length) / duration,
						opacity: 0,
						easing: "steps(1, end)",
					},
				];
			});
			reply.current = light.current?.animate(
				motion ? flashes : [{ opacity: 1 }, { opacity: 1 }],
				motion ? duration : 850,
			);
			setMessage(
				`A light on the far ridge answered your ${beats.length === 1 ? "tap" : `${beats.length} taps`}.`,
			);
		}, 710);
	}

	return (
		<>
			{motion && (
				<span
					aria-hidden="true"
					className="tower-signal pointer-events-none absolute top-[48.6%] left-[68.1%] size-4 -translate-1/2 rounded-full border border-foreground motion-reduce:hidden"
				/>
			)}
			<span
				ref={light}
				aria-hidden="true"
				className="ridge-answer pointer-events-none absolute top-[43.8%] left-[45.5%] size-[clamp(3px,.9cqw,6px)] -translate-1/2 rounded-full border border-background bg-foreground opacity-0 shadow-[0_0_4px_currentColor] [[data-color=true]_&]:bg-(--desert-flame)"
			/>
			<button
				type="button"
				aria-label="Blink the radio tower beacon"
				title="Blink the radio tower beacon"
				className="absolute top-[55.5%] left-[68.1%] h-[21%] min-h-8 w-[5%] min-w-8 -translate-1/2 cursor-pointer rounded-sm focus-visible:outline-1 focus-visible:outline-offset-1"
				onClick={transmit}
			/>
			<output className="sr-only">{message}</output>
		</>
	);
}
