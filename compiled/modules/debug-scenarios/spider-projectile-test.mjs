import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { Spider } from "../entities/enemies/Spider.mjs";
import { World } from "../game-engine/world/World.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { Platform } from "../tiles/Platform.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
export const spiderProjectileScenario = new TestScenario("spider-projectile-scenario", () => {
    const world = new World(false);
    world.tiles.fillRect(Rectangle.fromDimensions(-2, 0, 2, 6), TowerTile.TOWER_TILE);
    world.tiles.fillRect(Rectangle.fromDimensions(-2, 4, 5, 2), TowerTile.TOWER_TILE);
    world.tiles.fillRect(Rectangle.fromBounds(0, 2, 8, 9), Platform.PLATFORM);
    world.tiles.set(-1, 8, TowerTile.TOWER_TILE);
    world.tilePanels.partition(world.tiles, null);
    Spider.spawn(new Vector(-3, 3), world);
    Spider.spawn(new Vector(-1, 7), world);
    return [world];
});
//# sourceMappingURL=spider-projectile-test.mjs.map