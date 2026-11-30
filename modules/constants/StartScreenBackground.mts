import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "./GameData.mjs";
import { ChainSpawner } from "../level-generator/room-entities/ChainSpawner.mjs";
import { GateSpawner } from "../level-generator/room-entities/GateSpawner.mjs";
import { LizardSpawner } from "../level-generator/room-entities/start-screen-entities/LizardSpawner.mjs";
import { SpiderSpawner } from "../level-generator/room-entities/start-screen-entities/SpiderSpawner.mjs";
import { WorldPart } from "../world-generator/WorldPart.mjs";

export const START_SCREEN_BACKGROUND = WorldPart.parse(
	[
		[1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
		[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
		[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 1, 3, 0, 0, 2, 1, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
		[1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 1, 6, 6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 6, 6, 1, 1, 1, 1, 1, 1, 1],
		[1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
	],
	[
		new ChainSpawner(new Vector(12, 4), 2),
		new ChainSpawner(new Vector(17, 4), 2),
		new GateSpawner(new Vector(2, 5), "down", false),
		new GateSpawner(new Vector(3, 5), "down", false),
		new GateSpawner(new Vector(2, 6), "up", false),
		new GateSpawner(new Vector(3, 6), "up", false),
		new GateSpawner(new Vector(26, 5), "down", false),
		new GateSpawner(new Vector(27, 5), "down", false),
		new GateSpawner(new Vector(26, 6), "up", false),
		new GateSpawner(new Vector(27, 6), "up", false),
		new LizardSpawner(new Vector(9.5, 4.5).multiply(WorldData.TILE_SIZE), "left", 225, 3),
		new LizardSpawner(new Vector(20.5, 4.5).multiply(WorldData.TILE_SIZE), "right", 225, 3),
		new SpiderSpawner(new Vector(17, 5)),
		new SpiderSpawner(new Vector(14, 6)),
	],
);

