import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { Chain } from "../entities/Chain.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { World } from "../game-engine/world/World.mjs";
import { TowerSlope } from "../tiles/TowerSlope.mjs";

export const chainScenario = new TestScenario("chain-scenario", () => {
	const world = new World(false);
	world.tiles.set(0, 0, TowerTile.TOWER_TILE);

	world.tiles.set(3, -2, TowerTile.TOWER_TILE);
	world.entities.add(new Chain(new Vector(3, -1), 1, world));
	world.tiles.set(3, 0, TowerTile.TOWER_TILE);

	world.tiles.set(5, -2, TowerTile.TOWER_TILE);
	world.entities.add(new Chain(new Vector(5, -1), 2, world));
	world.tiles.set(5, 1, TowerTile.TOWER_TILE);

	world.tiles.set(7, -2, TowerTile.TOWER_TILE);
	world.entities.add(new Chain(new Vector(7, -1), 20, world));
	world.tiles.set(7, 19, TowerTile.TOWER_TILE);

	world.tiles.set(9, -2, TowerTile.TOWER_TILE);
	world.entities.add(new Chain(new Vector(9, -1), 3, world));

	world.tiles.set(11, -2, TowerTile.TOWER_TILE);
	world.entities.add(new Chain(new Vector(11, -1), 2, world));
	world.tiles.set(11, 0, TowerSlope.SLOPE_UP_RIGHT);
	world.tiles.set(11, 1, TowerTile.TOWER_TILE);

	return [world];
});
