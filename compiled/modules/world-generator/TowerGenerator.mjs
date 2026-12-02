import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { LevelGeneratorData, RoomData, WorldData } from "../constants/GameData.mjs";
import { SpawnPoint } from "../entities/special/SpawnPoint.mjs";
import { OverlayText } from "../game-engine/visual-effects/OverlayText.mjs";
import { LevelGenerator } from "../level-generator/LevelGenerator.mjs";
import { WorldScreen } from "../user-interface/WorldScreen.mjs";
import { WorldGenerationSegment } from "./WorldGenerationSegment.mjs";
export class TowerGenerator extends WorldGenerationSegment {
    levelsGenerated = 0;
    levelsVisited = 0;
    nextPlayerSpawnRoom = new Vector(0, 0);
    static LEVEL_HEIGHT = WorldData.TILE_SIZE * (RoomData.SIZE * LevelGeneratorData.HEIGHT + LevelGeneratorData.BORDER_Y);
    initialize(world) {
        const levelGenerator = new LevelGenerator(new Vector(0, 0));
        levelGenerator.generateLevel(world);
        this.spawnPlayer(levelGenerator, world);
        return this;
    }
    spawnPlayer(levelGenerator, world) {
        const startRoom = levelGenerator.path[levelGenerator.path.length - 1];
        const startRoomRect = Rectangle.square(startRoom.x, startRoom.y, 1).scale(RoomData.SIZE * WorldData.TILE_SIZE);
        const spawnPoint = [...world.entities.possiblyIntersecting(startRoomRect)].find(e => e instanceof SpawnPoint);
        world.player.hitbox.x = spawnPoint.position.x;
        world.player.hitbox.y = spawnPoint.position.y;
        world.entities.updatePosition(world.player);
        world.addEntityIfEmpty(world.player);
        if (world.screen) {
            world.screen.camera.position = world.player.hitbox.center();
        }
    }
    static nextLevelTileRectangle(levels, includeBorder = false) {
        const levelHeight = RoomData.SIZE * LevelGeneratorData.HEIGHT + LevelGeneratorData.BORDER_Y;
        const rect = Rectangle.fromDimensions(0, -levels * levelHeight, LevelGeneratorData.WIDTH * RoomData.SIZE, LevelGeneratorData.HEIGHT * RoomData.SIZE);
        if (includeBorder) {
            return (rect
                .extend("left", LevelGeneratorData.BORDER_X).extend("right", LevelGeneratorData.BORDER_X)
                .extend("up", LevelGeneratorData.BORDER_Y).extend("down", LevelGeneratorData.BORDER_Y));
        }
        return rect;
    }
    nextLevelTileRectangle(includeBorder = false) {
        return TowerGenerator.nextLevelTileRectangle(this.levelsVisited, includeBorder);
    }
    clearNextLevel(world) {
        const level = this.nextLevelTileRectangle(true);
        const entities = [...world.entities.collideablesIntersecting(level)];
        for (const entity of entities) {
            world.entities.delete(entity);
        }
    }
    generate(world) {
        this.levelsGenerated++;
        this.clearNextLevel(world);
        const levelHeight = RoomData.SIZE * LevelGeneratorData.HEIGHT + LevelGeneratorData.BORDER_Y;
        const generator = new LevelGenerator(new Vector(0, -levelHeight * this.levelsGenerated));
        generator.generateLevel(world);
        this.nextPlayerSpawnRoom = generator.path[generator.path.length - 1];
    }
    update(world) {
        super.update(world);
        if (world.player.hitbox.top < -(this.levelsVisited - 1) * TowerGenerator.LEVEL_HEIGHT) {
            this.levelsVisited++;
            const floorText = `${this.levelsVisited.toString().padStart(2, "0")}`;
            if (world.screen instanceof WorldScreen) {
                world.screen?.visualEffects.effectsList.add(new OverlayText(`Floor ${floorText}`));
            }
        }
    }
    shouldGenerate(world) {
        return world.player.hitbox.top < RoomData.SIZE * WorldData.TILE_SIZE - this.levelsGenerated * TowerGenerator.LEVEL_HEIGHT;
    }
}
//# sourceMappingURL=TowerGenerator.mjs.map