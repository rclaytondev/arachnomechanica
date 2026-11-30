import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { Lizard } from "../entities/enemies/Lizard.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { World } from "../game-engine/world/World.mjs";

export const lizardHeadOnCollisionScenario = new TestScenario("lizard-head-on-collision-scenario", () => {
	const world = new World(false);
	world.tiles.fillRect(Rectangle.fromBounds(0, 10, 0, 5), TowerTile.TOWER_TILE);
	world.tiles.fillRect(Rectangle.fromBounds(0, 10, -10, -3), TowerTile.TOWER_TILE);
	world.tiles.fillRect(Rectangle.fromBounds(1, 2, -2, 0), TowerTile.TOWER_TILE);

	let leftLizard, rightLizard;
	world.entities.add(leftLizard = new Lizard(
		new Vector(6.5, -0.5).multiply(WorldData.TILE_SIZE),
		"right",
		125,
		3,
		world,
	));
	world.entities.add(rightLizard = new Lizard(
		new Vector(9.5, -0.5).multiply(WorldData.TILE_SIZE),
		"left",
		125,
		3,
		world,
	));

	return [world, leftLizard, rightLizard];
});
