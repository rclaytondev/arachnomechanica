import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { TallCreature } from "../entities/enemies/TallCreature.mjs";
import { TowerTile } from "../tiles/TowerTile.mjs";
import { EmptyTile } from "../tiles/EmptyTile.mjs";
import { World } from "../game-engine/world/World.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";
export const tallCreatureScenario = new TestScenario("tall-creature-scenario", () => {
    const world = new World(false);
    const creature = new TallCreature(new Vector(225, -150), 140, world);
    creature.direction = "right";
    world.entities.add(creature);
    world.tiles.fillRect(Rectangle.fromDimensions(0, 0, 10, 10), TowerTile.TOWER_TILE);
    world.tiles.fillRect(Rectangle.fromDimensions(5, 0, 10, 1), EmptyTile.EMPTY);
    world.tiles.fillRect(Rectangle.fromDimensions(-1, -5, 1, 10), TowerTile.TOWER_TILE);
    return [world];
});
//# sourceMappingURL=tall-creature-test.mjs.map