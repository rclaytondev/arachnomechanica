import { World } from "../game-engine/world/World.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";

export const tilePanelScenario = new TestScenario("tile-panel-scenario", () => {
	const world = new World(false);

	world.tiles.fillRect(Rectangle.fromDimensions(-4, 0, 3, 1), TowerTile.TOWER_TILE);
	world.tileBlocks.connections.set(-4, 0, ["right"]);
	world.tileBlocks.connections.set(-3, 0, ["left", "right"]);
	world.tileBlocks.connections.set(-2, 0, ["left"]);


	world.tiles.fillRect(Rectangle.fromDimensions(5, 0, 2, 2), TowerTile.TOWER_TILE);
	world.tileBlocks.connections.set(5, 0, ["right"]);
	world.tileBlocks.connections.set(6, 0, ["left"]);
	world.tileBlocks.connections.set(5, 1, ["right"]);
	world.tileBlocks.connections.set(6, 1, ["left"]);


	world.tiles.fillRect(Rectangle.fromDimensions(0, 0, 2, 2), TowerTile.TOWER_TILE);
	world.tileBlocks.connections.set(0, 0, ["right", "down"]);
	world.tileBlocks.connections.set(1, 0, ["left"]);
	world.tileBlocks.connections.set(0, 1, ["up"]);

	return [world];
});
