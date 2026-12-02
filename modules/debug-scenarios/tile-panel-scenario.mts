import { World } from "../game-engine/world/World.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";

export const tilePanelScenario = new TestScenario("tile-panel-scenario", () => {
	const world = new World(false);

	world.tiles.fillRect(Rectangle.fromDimensions(-4, 0, 3, 1), TowerTile.TOWER_TILE);
	world.tilePanels.connections.set(-4, 0, ["right"]);
	world.tilePanels.connections.set(-3, 0, ["left", "right"]);
	world.tilePanels.connections.set(-2, 0, ["left"]);


	world.tiles.fillRect(Rectangle.fromDimensions(5, 0, 2, 2), TowerTile.TOWER_TILE);
	world.tilePanels.connections.set(5, 0, ["right"]);
	world.tilePanels.connections.set(6, 0, ["left"]);
	world.tilePanels.connections.set(5, 1, ["right"]);
	world.tilePanels.connections.set(6, 1, ["left"]);


	world.tiles.fillRect(Rectangle.fromDimensions(0, 0, 2, 2), TowerTile.TOWER_TILE);
	world.tilePanels.connections.set(0, 0, ["right", "down"]);
	world.tilePanels.connections.set(1, 0, ["left"]);
	world.tilePanels.connections.set(0, 1, ["up"]);

	return [world];
});
