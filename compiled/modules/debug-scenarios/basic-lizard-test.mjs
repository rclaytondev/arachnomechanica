import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { Lizard } from "../entities/enemies/Lizard.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
import { TowerSlope } from "../tiles/TowerSlope.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { World } from "../game-engine/world/World.mjs";
export const basicLizardScenario = new TestScenario("basic-lizard-scenario", () => {
    const world = new World(false);
    world.tiles.fillRect(Rectangle.fromDimensions(-2, 0, 10, 10), TowerTile.TOWER_TILE);
    world.entities.add(new Lizard(new Vector(3.5 * WorldData.TILE_SIZE, -5 * WorldData.TILE_SIZE), "down", 300, 3, world));
    world.tiles.set(3, -1, TowerSlope.SLOPE_UP_RIGHT);
    return [world];
});
//# sourceMappingURL=basic-lizard-test.mjs.map