import { createPortal } from "react-dom";
import { useEffect, useReducer, useRef, useState } from "react";
import Landscape from "#/components/ascii-art/Landscape";
import { DEFAULT_CIRCLES } from "#/components/ascii-art/Sun";
import { DEFAULT_SUN_PALETTES } from "#/components/ascii-art/sun/palette";
import Terrain from "#/components/ascii-art/Terrain";
import { createInitialConfig } from "#/components/ascii-art/terrain/model";
import {
	createInitialState,
	terrainReducer,
} from "#/components/ascii-art/terrain/state";
import { useDesertAudioContext } from "#/components/audio/DesertAudioContext";
import Playground from "#/components/playground/Playground";
import { readStudioSave, updateStudioSave } from "#/lib/studioStorage";

function readStudio() {
	const saved = readStudioSave({ migrate: true });
	return {
		terrain: saved.terrain ?? createInitialConfig(),
		palettes: saved.palettes ?? DEFAULT_SUN_PALETTES,
		circles: saved.circles ?? DEFAULT_CIRCLES,
		showBounds: saved.showBounds ?? false,
	};
}

export default function StudioEditor({ panel }: { panel: HTMLDivElement }) {
	const [saved] = useState(readStudio);
	const [terrainState, terrainDispatch] = useReducer(
		terrainReducer,
		saved.terrain,
		createInitialState,
	);
	const [palettes, setPalettes] = useState(saved.palettes);
	const [circles, setCircles] = useState(saved.circles);
	const [showBounds, setShowBounds] = useState(saved.showBounds);
	const lastSaved = useRef(saved);
	const audio = useDesertAudioContext();
	const terrain = terrainState.config;

	useEffect(() => {
		const previous = lastSaved.current;
		const patch: Parameters<typeof updateStudioSave>[0] = {};
		if (previous.terrain !== terrain) patch.terrain = terrain;
		if (previous.palettes !== palettes) patch.palettes = palettes;
		if (previous.circles !== circles) patch.circles = circles;
		if (previous.showBounds !== showBounds) patch.showBounds = showBounds;
		if (Object.keys(patch).length > 0) updateStudioSave(patch);
		lastSaved.current = { terrain, palettes, circles, showBounds };
	}, [terrain, palettes, circles, showBounds]);

	return (
		<>
			<Landscape
				renderTerrain={(color) => (
					<Terrain
						state={terrainState}
						dispatch={terrainDispatch}
						color={color}
					/>
				)}
				sun={{ palettes, circles, showBounds }}
			/>
			{createPortal(
				<Playground
					terrainState={terrainState}
					terrainDispatch={terrainDispatch}
					sunPalettes={palettes}
					onSunPalettesChange={setPalettes}
					sunCircles={circles}
					onSunCirclesChange={setCircles}
					showSunBounds={showBounds}
					onShowSunBoundsChange={setShowBounds}
					audioPlaying={audio.playing}
					audioSettings={audio.settings}
					onAudioToggle={audio.toggle}
					onAudioUpdate={audio.update}
					className="h-full min-w-0"
				/>,
				panel,
			)}
		</>
	);
}
