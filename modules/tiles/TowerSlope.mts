import { CanvasIO } from "../../utils-ts/modules/CanvasIO.mjs";
import { Diagonal, Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { Renderable } from "../game-engine/world/Renderer.mjs";
import { Tiles } from "../game-engine/world/Tiles.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
import type { TileBlocks } from "./TileBlocks.mjs";
import { TowerTile } from "./TowerTile.mjs";

export class TowerSlope extends SlopeTile {
	static SLOPE_UP_RIGHT = new TowerSlope("up-right");
	static SLOPE_UP_LEFT = new TowerSlope("up-left");
	static SLOPE_DOWN_RIGHT = new TowerSlope("down-right");
	static SLOPE_DOWN_LEFT = new TowerSlope("down-left");

	private constructor(normal: Diagonal) {
		super(normal);
	}
	static fromNormal(normal: Diagonal) {
		return {
			"up-left": TowerSlope.SLOPE_UP_LEFT,
			"up-right": TowerSlope.SLOPE_UP_RIGHT,
			"down-left": TowerSlope.SLOPE_DOWN_LEFT,
			"down-right": TowerSlope.SLOPE_DOWN_RIGHT,
		}[normal];
	}

	render(position: Vector, tiles: Tiles, tileBlocks: TileBlocks, originalTiles: Tiles) {
		return [
			new Renderable(c => this.display(c, position), "tile"),
			new Renderable(c => this.displayPanels(position, c, originalTiles, tileBlocks), "tile-panel"),
			new Renderable(c => this.displayAccent(position, c, originalTiles), "tile-accent"),
		];
	}
	display(canvasIO: CanvasIO, position: Vector): void {
		canvasIO.ctx.fillStyle = WorldData.TILE_COLORS["tower"];
		canvasIO.ctx.beginPath();
		this.addToPath(position, canvasIO);
		canvasIO.ctx.fill();
	}
	displayPanels(position: Vector, canvasIO: CanvasIO, tiles: Tiles, tileBlocks: TileBlocks) {
		if(tileBlocks.isSingleton(position)) {
			this.displayPanelLines(position, canvasIO);
		}
		TowerTile.displaySlopedAccent(position, canvasIO, this.normal, tiles, tileBlocks);
	}
	displayAccent(position: Vector, canvasIO: CanvasIO, originalTiles: Tiles) {
		TowerTile.displaySlopedAccent(position, canvasIO, this.normal, originalTiles, null);
	}

	reflect() {
		const reflected = Directions.reflectX[this.normal];
		return TowerSlope.fromNormal(reflected);
	}
}
