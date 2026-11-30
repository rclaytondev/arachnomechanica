import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { Lizard } from "../entities/enemies/Lizard.mjs";
import { World } from "../game-engine/world/World.mjs";
import { TowerSlope } from "../tiles/TowerSlope.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";

export const lizardSlopeCornerCollisionScenario = new TestScenario("lizard-slope-corner-collision-scenario", (yOffset: number = 1) => {
	const world = new World(false);
	world.tiles.set(0, 0, TowerTile.TOWER_TILE);
	world.tiles.set(0, -2, TowerSlope.SLOPE_UP_RIGHT);
	const lizard = new Lizard(new Vector(30, 0), "left", 125, 3, world);
	world.entities.add(lizard);
	lizard.translate(new Vector(0, yOffset - 100 - lizard.hitboxes()[0].bottom));
	return [world, lizard];
});
