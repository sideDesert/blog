import type { CloudPlacement } from "../DesertTexture";
import type { NightStar } from "../NightStars";
import type { RidgeArtwork } from "../terrain/geometry";
import type { CanvasLayer, Layer } from "./sceneLayer";
import type { DitherPaint } from "./ditherCanvas";
import {
	aboutRidge,
	campsiteLayers,
	campsitePlants,
	campsiteTerrainLayers,
} from "./Campsite";
import { yuccaLayer } from "./DesertDetails";
import {
	blogRidge,
	fieldNotesLayers,
	fieldNotesTerrainLayers,
} from "./FieldNotes";
import { fieldNotesPlants } from "./FieldNotesPlants";
import { eastForegroundBoulderLayers } from "./foregroundBoulders";
import { radioTowerDither, radioTowerLayers } from "./RadioTower";
import { blogStars, projectStars } from "./referenceStars";
import type { Plant } from "./SceneScenery";
import {
	lampMotion,
	drawCableSpool,
	drawFloorCable,
	drawHangingRope,
	drawLampBulb,
	drawLampMount,
	drawLampRim,
	drawLampShade,
	drawLamplight,
	drawPostHook,
	drawShopLightSpill,
	drawToolRack,
	drawWorkbenchShadow,
	awningLayers,
	awningEquipmentCaseLayers,
	benchBinLayers,
	benchCableLayers,
	benchSupplyLayers,
	hangingToolLayers,
	leanToCrateLayers,
	shelfStockLayers,
	shopCrateLayers,
	shopEquipmentCaseLayers,
} from "./Shop";
import {
	benchRadioLayers,
	cabinetLayers,
	shelfFrameLayers,
	workbenchLayers,
} from "./ShopFurniture";
import { shopTimberLayers } from "./ShopTimber";
import {
	distantRidgeLayers,
	mesaStrataLayers,
	drawEasternTerrace,
	drawForecourtRipples,
	drawMesaFaces,
	drawTerraceFaces,
	drawTowerKnoll,
	drawValleyBanks,
	drawWestBoulder,
	drawWorkshopForecourt,
	drawWorkshopTerrain,
	projectRidge,
	eastRidgeLayers,
	workshopPebbleLayers,
	workshopRockLayers,
	westValleyLayers,
	westHoodooLayers,
} from "./WorkshopTerrain";

const workshopPlants = [
	{
		id: "plant-cactus",
		label: "Cactus beside the shop",
		species: "cactus",
		x: 14.95,
		y: 80.2,
		width: 6.6,
		silhouette: "workshop",
	},
	{
		id: "plant-west-grass",
		label: "West grass",
		species: "grass",
		variant: "sparse",
		x: 6.25,
		y: 75.5,
		width: 2.7,
	},
	{
		id: "plant-lean-to-grass",
		label: "Grass by the lean-to",
		species: "grass",
		variant: "leaning",
		x: 18.7,
		y: 79.2,
		width: 2.5,
	},
	{
		id: "plant-knoll-grass",
		label: "Grass below the tower knoll",
		species: "grass",
		variant: "spreading",
		x: 73.9,
		y: 76.7,
		width: 3,
	},
	{
		id: "plant-boulder-grass",
		label: "Grass behind the boulders",
		species: "grass",
		variant: "open",
		x: 84.6,
		y: 82.2,
		width: 2.5,
	},
	{
		id: "plant-slope-grass",
		label: "Grass on the east slope",
		species: "grass",
		variant: "sparse",
		x: 89.8,
		y: 75.9,
		width: 2.4,
	},
	{
		id: "plant-east-grass",
		label: "Grass at the east edge",
		species: "grass",
		variant: "fan",
		x: 93.9,
		y: 80.5,
		width: 3.6,
	},
] satisfies readonly Plant[];

const workshopTerrainLayers = [
	{ id: "terrain", label: "Terrain", draw: drawWorkshopTerrain },
	{ id: "mesa-faces", label: "Main mesa faces", draw: drawMesaFaces },
	...mesaStrataLayers,
	...westHoodooLayers,
	...distantRidgeLayers,
	{ id: "tower-knoll", label: "Tower knoll faces", draw: drawTowerKnoll },
	{ id: "valley-banks", label: "Valley banks", draw: drawValleyBanks },
	...westValleyLayers,
	{ id: "terrace-faces", label: "Rock shelf faces", draw: drawTerraceFaces },
	{
		id: "eastern-terrace",
		label: "Rock shelf below the east spires",
		draw: drawEasternTerrace,
	},
	...eastRidgeLayers,
	{
		id: "forecourt",
		label: "Sand in front of the shop",
		draw: drawWorkshopForecourt,
	},
	{
		id: "forecourt-ripples",
		label: "Sand ripples in front of the shop",
		draw: drawForecourtRipples,
	},
] as const;

const lampRimDetail = "M453 337q17-2.5 38-.5l-1 4.5q-18 2-36 0Z";
const benchHardwareDetail = "M402 367H427V382H402ZM426 392H452V412H426Z";

const projectsDither = [
	...radioTowerDither,
	{
		path: `M381 323H530V403H559V423H498V413H423V406H381Z ${lampRimDetail} ${benchHardwareDetail}`,
		left: 381,
		top: 323,
		right: 559,
		bottom: 423,
	},
	{
		path: benchHardwareDetail,
		left: 402,
		top: 367,
		right: 452,
		bottom: 412,
		pitchScale: 0.63,
	},
	{
		path: lampRimDetail,
		left: 453,
		top: 334,
		right: 491,
		bottom: 343,
		pitchScale: 0.71,
	},
	{ path: "M337 338h41v68h-41Z", left: 337, top: 338, right: 378, bottom: 406 },
] as const;

const westYuccaMotion = {
	x: 124,
	y: 409,
	width: 104,
	height: 57,
	trigger: "frame",
} as const;
const forecourtMotion = {
	x: 625,
	y: 425,
	width: 87,
	height: 50,
	trigger: "frame",
} as const;
const awningYuccaMotion = {
	x: 673,
	y: 380,
	width: 63,
	height: 40,
	trigger: "frame",
} as const;
const lampLighting = {
	nightOnly: true,
	brightness: true,
	motion: [forecourtMotion, lampMotion],
} as const;

const workshopLayers = [
	...radioTowerLayers,
	{
		id: "west-boulder",
		label: "West foreground boulder",
		draw: drawWestBoulder,
	},
	...eastForegroundBoulderLayers,
	...workshopRockLayers,
	...workshopPebbleLayers,
	{
		...yuccaLayer("west-yucca", "West yucca", [177, 459, 66, 38]),
		motion: [westYuccaMotion],
	},
	{
		...yuccaLayer("awning-yucca", "Yucca near the awning", [696, 405, 42, 24]),
		motion: [awningYuccaMotion],
	},
	{
		...yuccaLayer(
			"forecourt-yucca",
			"Yucca by the forecourt",
			[666, 467, 54, 32],
		),
		motion: [forecourtMotion, lampMotion],
	},
	...shopTimberLayers,
	...leanToCrateLayers,
	...shelfStockLayers,
	...shelfFrameLayers,
	{ id: "tool-rail", label: "Tool rail", draw: drawToolRack },
	...hangingToolLayers,
	{
		id: "light-spill",
		label: "Lamplight on the sand",
		...lampLighting,
		draw: drawShopLightSpill,
	},
	{ id: "lamplight", label: "Lamplight", ...lampLighting, draw: drawLamplight },
	{ id: "lamp-mount", label: "Lamp cable and mount", draw: drawLampMount },
	{
		id: "lamp-shade",
		label: "Lamp shade",
		draw: (ctx: CanvasRenderingContext2D) => drawLampShade(ctx),
		daylight: (ctx: CanvasRenderingContext2D) => drawLampShade(ctx, true),
	},
	{
		id: "lamp-rim",
		label: "Lit rim of the lamp",
		...lampLighting,
		draw: drawLampRim,
	},
	{ id: "lamp", label: "Lamp bulb", ...lampLighting, draw: drawLampBulb },
	{ id: "bench-shadow", label: "Workbench shadow", draw: drawWorkbenchShadow },
	...workbenchLayers,
	...benchRadioLayers,
	...benchSupplyLayers,
	...awningLayers,
	{ id: "rope", label: "Hanging rope", draw: drawHangingRope },
	{ id: "post-hook", label: "Hook beside the rope", draw: drawPostHook },
	{ id: "cable-spool", label: "Cable spool", draw: drawCableSpool },
	...benchCableLayers,
	{ id: "floor-cable", label: "Floor cable", draw: drawFloorCable },
	...shopCrateLayers,
	...shopEquipmentCaseLayers,
	...awningEquipmentCaseLayers,
	...cabinetLayers,
	...benchBinLayers,
] as const;

export type DustPatch = {
	id: `dust-${string}`;
	label: string;
	x: number;
	y: number;
	mark: ":" | "-";
};

function dustPatches(
	patches: readonly [DustPatch["id"], string, number, number][],
): DustPatch[] {
	return patches.map(([id, label, x, y], index) => ({
		id,
		label,
		x,
		y,
		mark: index % 2 ? "-" : ":",
	}));
}

const sceneArtwork = {
	projects: {
		objects: workshopLayers,
		deepDaylightShadows: true,
		solidForeground: true,
		referenceGround: workshopTerrainLayers,
		ridge: {
			points: projectRidge,
			normalSpan: 0.036,
			faces: [
				{
					anchor: 0.21,
					toe: 0.32,
					width: 0.085,
					extent: 0.89,
					strength: 0.76,
					bend: -0.03,
				},
				{
					anchor: 0.326,
					toe: 0.46,
					width: 0.093,
					extent: 0.91,
					strength: 0.8,
					bend: 0.014,
				},
				{
					anchor: 0.56,
					toe: 0.66,
					width: 0.068,
					extent: 0.8,
					strength: 0.62,
					bend: 0.012,
				},
				{
					anchor: 0.919,
					toe: 0.98,
					width: 0.061,
					extent: 0.87,
					strength: 0.71,
					bend: -0.014,
				},
			],
			foothills: [
				{
					name: "West foothills",
					center: 0.265,
					leftWidth: 0.24,
					rightWidth: 0.18,
					crestDepth: 0.74,
					footDepth: 0.9,
					height: 0.26,
				},
				{
					name: "Radio knoll",
					center: 0.681,
					leftWidth: 0.145,
					rightWidth: 0.24,
					crestDepth: 0.76,
					footDepth: 0.93,
					height: 0.202,
				},
			],
		},
		plants: workshopPlants,
		dust: dustPatches([
			["dust-west-cactus", "Dust by the west cactus", 124, 443],
			["dust-lean-to", "Dust in front of the lean-to", 304, 435],
			["dust-floor-cable", "Dust by the floor cable", 566, 452],
			["dust-east-boulder", "Dust by the east boulder", 823, 415],
		]),
		stars: projectStars,
		clouds: [
			{
				id: "cloud-over-mesa",
				label: "Wisp above the main mesa",
				opacity: 0.94,
				x: 25,
				spread: 15,
				depth: 6.5,
				drift: 3,
				heights: [18, 18, 16.2, 16.2, 19.6],
			},
			{
				id: "cloud-west-slope",
				label: "Wisp beside the west slope",
				x: 7.6,
				spread: 7,
				depth: 4,
				drift: -4,
				heights: [30.2, 31, 31.6, 30.2, 29],
			},
			{
				id: "cloud-middle-mesa",
				label: "Wisp above the middle mesa",
				opacity: 0.92,
				x: 48.5,
				spread: 15.5,
				depth: 5.5,
				drift: 4,
				heights: [36.6, 37.2, 33.6, 32.8, 36.4],
			},
			{
				id: "cloud-east-sky",
				label: "Wisp high in the east",
				opacity: 0.81,
				x: 85.8,
				spread: 13,
				depth: 5.5,
				drift: -3,
				heights: [30.4, 29.2, 26.2, 23.6, 23.4],
			},
			{
				id: "cloud-tower",
				label: "Wisp above the tower",
				x: 72.3,
				spread: 16.7,
				depth: 5.5,
				drift: 5,
				heights: [40.6, 42, 38.6, 39.4, 43.8],
			},
			{
				id: "cloud-east-spires",
				label: "Wisp above the east spires",
				x: 90.5,
				spread: 11.5,
				depth: 5,
				drift: -3,
				heights: [43.4, 46.4, 45, 42, 40.4],
			},
		],
		label: "A desert workshop with a radio tower, mesas and rocks",
	},
	blog: {
		objects: fieldNotesLayers,
		referenceGround: fieldNotesTerrainLayers,
		ridge: {
			points: blogRidge,
			faces: [
				{
					anchor: 0.105,
					toe: 0.191,
					width: 0.072,
					extent: 0.84,
					strength: 0.62,
					bend: -0.017,
				},
				{
					anchor: 0.18,
					toe: 0.305,
					width: 0.087,
					extent: 0.94,
					strength: 0.77,
					bend: -0.026,
				},
				{
					anchor: 0.286,
					toe: 0.392,
					width: 0.083,
					extent: 0.88,
					strength: 0.72,
					bend: 0.01,
				},
				{
					anchor: 0.488,
					toe: 0.62,
					width: 0.09,
					extent: 0.83,
					strength: 0.59,
					bend: -0.018,
				},
			],
			foothills: [
				{
					name: "West valley bank",
					center: 0.18,
					leftWidth: 0.2,
					rightWidth: 0.21,
					crestDepth: 0.735,
					footDepth: 0.91,
					height: 0.28,
				},
				{
					name: "East valley bank",
					center: 0.83,
					leftWidth: 0.21,
					rightWidth: 0.19,
					crestDepth: 0.79,
					footDepth: 0.96,
					height: 0.29,
				},
			],
		},
		plants: fieldNotesPlants,
		dust: dustPatches([
			["dust-west-valley", "Dust on the west valley floor", 197, 425],
			["dust-valley-channel", "Dust below the valley channel", 369, 364],
			["dust-ledge", "Dust below the ledge", 501, 382],
			["dust-notebook", "Dust east of the notebook", 884, 363],
		]),
		stars: blogStars,
		clouds: [
			{
				id: "cloud-west-cliffs",
				label: "Wisp above the west cliffs",
				opacity: 0.81,
				x: 20,
				spread: 13,
				depth: 8,
				drift: 3,
				heights: [18, 18.2, 16.4, 16.6, 17.4],
			},
			{
				id: "cloud-west-valley",
				label: "Wisp above the west valley",
				opacity: 0.42,
				x: 34.6,
				spread: 5.3,
				depth: 2.7,
				drift: -4,
				heights: [32.6, 32.4, 32, 31.5, 31.2],
			},
			{
				id: "cloud-valley",
				label: "Wisp above the valley",
				opacity: 0.85,
				x: 57.8,
				spread: 9.3,
				depth: 4.2,
				drift: 4,
				heights: [27.2, 27.3, 26.7, 26.2, 25.2],
			},
			{
				id: "cloud-low-valley",
				label: "Low wisp above the valley",
				x: 68.8,
				spread: 5,
				depth: 2.2,
				drift: -3,
				heights: [37, 37.1, 37, 36.5, 36.2],
			},
			{
				id: "cloud-east-lookout",
				label: "Wisp east of the lookout",
				opacity: 0.91,
				x: 93.1,
				spread: 8.5,
				depth: 4.8,
				drift: 3,
				heights: [27.2, 27.1, 26.1, 24.3, 23.3],
			},
		],
		label:
			"A field notebook on a ledge overlooking a winding trail and a stone lookout",
	},
	about: {
		objects: campsiteLayers,
		referenceGround: campsiteTerrainLayers,
		ridge: {
			points: aboutRidge,
			faces: [
				{
					anchor: 0.147,
					toe: 0.29,
					width: 0.095,
					extent: 0.91,
					strength: 0.78,
					bend: -0.034,
				},
				{
					anchor: 0.24,
					toe: 0.376,
					width: 0.084,
					extent: 0.86,
					strength: 0.58,
					bend: 0.016,
				},
				{
					anchor: 0.75,
					toe: 0.875,
					width: 0.088,
					extent: 0.93,
					strength: 0.77,
					bend: -0.029,
				},
				{
					anchor: 0.829,
					toe: 0.96,
					width: 0.079,
					extent: 0.82,
					strength: 0.61,
					bend: 0.018,
				},
			],
			foothills: [
				{
					name: "West canyon bench",
					center: 0.24,
					leftWidth: 0.22,
					rightWidth: 0.2,
					crestDepth: 0.76,
					footDepth: 0.94,
					height: 0.22,
				},
				{
					name: "East canyon bench",
					center: 0.8,
					leftWidth: 0.2,
					rightWidth: 0.25,
					crestDepth: 0.75,
					footDepth: 0.96,
					height: 0.225,
				},
			],
		},
		plants: campsitePlants,
		dust: dustPatches([
			["dust-camp-cactus", "Dust near the west cactus", 143, 428],
			["dust-tent", "Dust in front of the tent", 406, 440],
			["dust-campfire", "Dust east of the campfire", 725, 430],
			["dust-camp-rocks", "Dust near the east campsite rocks", 894, 449],
		]),
		stars: undefined,
		shootingStar: true,
		daylightLabel: "A tent in a sunny desert canyon",
		clouds: undefined,
		label: "A tent and campfire in a quiet desert canyon",
	},
} as const;

type Cloud = Layer & CloudPlacement;

export type SceneLayer =
	| (CanvasLayer & { kind: "paint" })
	| (Layer & { kind: "ridge"; ridge: RidgeArtwork })
	| (Layer & { kind: "sand" })
	| (Layer & { kind: "default-clouds" })
	| (Cloud & { kind: "cloud" })
	| (Layer & {
			kind: "stars";
			stars?: readonly NightStar[];
			shootingStar?: boolean;
	  })
	| (Layer & { kind: "celestial" })
	| (Plant & { kind: "plant" })
	| (Layer & DustPatch & { kind: "dust" });

export type Scene = {
	solidForeground?: boolean;
	deepDaylightShadows?: boolean;
	layers: readonly SceneLayer[];
	label: string;
	daylightLabel?: string;
	detail?: DitherPaint["detail"] | "layers";
};

type SceneArtwork = {
	solidForeground?: boolean;
	deepDaylightShadows?: boolean;
	objects: readonly CanvasLayer[];
	referenceGround: readonly CanvasLayer[];
	ridge: RidgeArtwork;
	clouds?: readonly Cloud[];
	stars?: readonly NightStar[];
	shootingStar?: boolean;
	plants: readonly Plant[];
	dust: readonly DustPatch[];
	label: string;
	daylightLabel?: string;
};

function defineScenes(art: SceneArtwork, detail?: Scene["detail"]) {
	const objects: SceneLayer[] = art.objects.map((layer) => ({
		...layer,
		kind: "paint",
	}));
	const foreground: SceneLayer[] = [
		...(art.clouds
			? art.clouds.map((cloud) => ({
					...cloud,
					kind: "cloud" as const,
					group: "Cloud wisps",
				}))
			: [
					{
						kind: "default-clouds" as const,
						id: "clouds",
						label: "Cloud wisps",
					},
				]),
		{
			kind: "stars",
			id: "stars",
			label: "Star field",
			stars: art.stars,
			shootingStar: art.shootingStar,
		},
		{ kind: "celestial", id: "celestial", label: "Sun and moon" },
		...art.plants.map((plant) => ({
			...plant,
			kind: "plant" as const,
			group: "Cacti and grasses",
		})),
		...art.dust.map((patch) => ({
			...patch,
			kind: "dust" as const,
			group: "Sand glyphs",
		})),
	];
	const { label, daylightLabel } = art;
	return {
		public: {
			solidForeground: art.solidForeground,
			deepDaylightShadows: art.deepDaylightShadows,
			label,
			daylightLabel,
			layers: [
				{
					kind: "ridge",
					id: "ridge",
					label: "Dune silhouette",
					ridge: art.ridge,
				},
				{ kind: "sand", id: "sand", label: "Foreground sand" },
				...objects,
				...foreground,
			],
		},
		reference: {
			label,
			daylightLabel,
			detail,
			layers: [
				...art.referenceGround.map((layer) => ({
					...layer,
					kind: "paint" as const,
				})),
				...objects,
				...foreground,
			],
		},
	} satisfies Record<"public" | "reference", Scene>;
}

export const scenes = {
	projects: defineScenes(sceneArtwork.projects, projectsDither),
	blog: defineScenes(sceneArtwork.blog, "layers"),
	about: defineScenes(sceneArtwork.about),
};

export type WorkshopSceneName = keyof typeof scenes;
