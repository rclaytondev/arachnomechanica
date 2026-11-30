import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { Lizard } from "../entities/enemies/Lizard.mjs";
import { World } from "../game-engine/world/World.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";

export const lizardCornerCollisionTest = new TestScenario("lizard-corner-collision-scenario", (y: number = 62) => {
	const world = new World(false);
	world.tiles.set(0, 0, TowerTile.TOWER_TILE);
	const lizard = new Lizard(new Vector(75, y), "left", 125, 3, world);
	world.entities.add(lizard);
	return [world, lizard];
});
