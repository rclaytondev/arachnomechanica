import { assert } from "chai";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { Tiles } from "../../game-engine/world/Tiles.mjs";
import { TileBlocks } from "../../tiles/TileBlocks.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";

describe("TowerTile accent geometry", () => {
	it("treats adjacent tiles from another block as empty", () => {
		const position = new Vector(0, 0);
		const adjacentPosition = new Vector(1, 0);
		const tiles = new Tiles();
		tiles.set(position, TowerTile.TOWER_TILE);
		tiles.set(adjacentPosition, TowerTile.TOWER_TILE);

		const tileBlocks = new TileBlocks();
		tileBlocks.connections.set(position, ["right"]);
		tileBlocks.connections.set(adjacentPosition, ["left"]);
		const angleWithConnection = TowerTile.angle(position, "right", "down", false, tiles, tileBlocks);
		const angleWithoutConnection = TowerTile.angle(position, "right", "down", false, tiles, new TileBlocks());

		assert.equal(angleWithConnection, 90);
		assert.equal(angleWithoutConnection, 0);
	});
});
