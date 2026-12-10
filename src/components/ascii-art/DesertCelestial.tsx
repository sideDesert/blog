import { useEffect, useState } from "react";
import { useDesertAudioContext } from "#/components/audio/DesertAudioContext";
import type { ResolvedTheme } from "#/lib/appearance";
import { readStudioSave } from "#/lib/studioStorage";
import { EclipseMoon } from "./EclipseMoon";
import Sun, { DEFAULT_CIRCLES, type SunCircles } from "./Sun";
import {
	DEFAULT_SUN_PALETTES,
	DEFAULT_SUN_TRAIL_COLORS,
	type SunPalettes,
	selectSunPalette,
	selectSunTrailColor,
} from "./sun/palette";

const celestialPosition =
	"absolute top-[22%] left-[61.2%] z-10 w-18 translate-x-[-47%] translate-y-[-48%] dark:w-[clamp(5.5rem,16cqw,6.5rem)]";

export function DesertCelestial({
	theme,
	motion,
	color,
	onToggleColor,
	eclipse = false,
	circles,
	palettes,
	showBounds,
}: {
	theme: ResolvedTheme;
	motion: boolean;
	color: boolean;
	onToggleColor: () => void;
	eclipse?: boolean;
	circles?: SunCircles;
	palettes?: SunPalettes;
	showBounds?: boolean;
}) {
	const { playMoonChime } = useDesertAudioContext();
	const [saved, setSaved] = useState({
		circles: DEFAULT_CIRCLES,
		palettes: DEFAULT_SUN_PALETTES,
	});
	useEffect(() => {
		if (!circles || !palettes) {
			const save = readStudioSave();
			setSaved({
				circles: save.circles ?? DEFAULT_CIRCLES,
				palettes: save.palettes ?? DEFAULT_SUN_PALETTES,
			});
		}
	}, [circles, palettes]);

	const artwork = (
		<span
			className="block w-full transition-transform duration-500 ease-out motion-reduce:transition-none"
			style={{ transform: `rotate(${color ? -6 : 6}deg)` }}
		>
			<Sun
				className="block w-full"
				motion={motion}
				onBrush={eclipse || theme === "dark" ? playMoonChime : undefined}
				circles={circles ?? saved.circles}
				showBounds={showBounds}
				label={theme === "dark" ? "Moon" : "Sun"}
				palette={selectSunPalette(
					palettes ?? saved.palettes,
					theme,
					color && !eclipse,
				)}
				trailColor={selectSunTrailColor(
					DEFAULT_SUN_TRAIL_COLORS,
					theme,
					color && !eclipse,
				)}
			/>
		</span>
	);

	if (eclipse) {
		return (
			<div className="eclipse-sky pointer-events-none absolute inset-0 z-10">
				<div className={`${celestialPosition} aspect-square`}>
					<EclipseMoon
						circle={(circles ?? saved.circles).C}
						color={color}
						onToggleColor={onToggleColor}
					>
						{artwork}
					</EclipseMoon>
				</div>
			</div>
		);
	}

	return (
		<button
			type="button"
			className={`${celestialPosition} cursor-pointer rounded-full border-0 bg-none p-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-foreground`}
			aria-label="Desert colors"
			aria-pressed={color}
			title={color ? "Turn colors off" : "Turn colors on"}
			onClick={onToggleColor}
		>
			{artwork}
		</button>
	);
}
