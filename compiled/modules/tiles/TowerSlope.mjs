import { Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { Renderable } from "../game-engine/world/Renderer.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
import { TowerTile } from "./TowerTile.mjs";
export class TowerSlope extends SlopeTile {
    static SLOPE_UP_RIGHT = new TowerSlope("up-right");
    static SLOPE_UP_LEFT = new TowerSlope("up-left");
    static SLOPE_DOWN_RIGHT = new TowerSlope("down-right");
    static SLOPE_DOWN_LEFT = new TowerSlope("down-left");
    constructor(normal) {
        super(normal);
    }
    static fromNormal(normal) {
        return {
            "up-left": TowerSlope.SLOPE_UP_LEFT,
            "up-right": TowerSlope.SLOPE_UP_RIGHT,
            "down-left": TowerSlope.SLOPE_DOWN_LEFT,
            "down-right": TowerSlope.SLOPE_DOWN_RIGHT,
        }[normal];
    }
    render(position, originalTiles, tilePanels) {
        return [
            new Renderable(c => this.display(c, position), "tile"),
            new Renderable(c => this.displayPanels(position, c, originalTiles, tilePanels), "tile-panel"),
            new Renderable(c => this.displayAccent(position, c, originalTiles), "tile-accent"),
        ];
    }
    display(canvasIO, position) {
        canvasIO.ctx.fillStyle = WorldData.TILE_COLORS["tower"];
        canvasIO.ctx.beginPath();
        this.addToPath(position, canvasIO);
        canvasIO.ctx.fill();
    }
    displayPanels(position, canvasIO, tiles, tilePanels) {
        TowerTile.displaySlopedAccent(position, canvasIO, this.normal, tiles, tilePanels);
    }
    displayAccent(position, canvasIO, originalTiles) {
        TowerTile.displaySlopedAccent(position, canvasIO, this.normal, originalTiles, null);
    }
    reflect() {
        const reflected = Directions.reflectX[this.normal];
        return TowerSlope.fromNormal(reflected);
    }
}
//# sourceMappingURL=TowerSlope.mjs.map