import { assert } from "chai";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { Tiles } from "../../game-engine/world/Tiles.mjs";
import { TileBlocks } from "../../tiles/TileBlocks.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";
import { RandomUtils } from "../../game-utilities/RandomUtils.mjs";

describe("TileBlocks", () => {
	it("partitions solid tiles into bounded, connected blocks with symmetric directions", () => {
		RandomUtils.withAllRNG(0.1, () => {
			const tiles = new Tiles();
			tiles.set(new Vector(0, 0), TowerTile.TOWER_TILE);
			tiles.set(new Vector(1, 0), TowerTile.TOWER_TILE);
			tiles.set(new Vector(1, 1), TowerTile.TOWER_TILE);
			tiles.set(new Vector(3, 0), TowerTile.TOWER_TILE);

			const tileBlocks = new TileBlocks();
			tileBlocks.partition(tiles, 3, 3);

			assert.equal(tileBlocks.connections.numValues(), 4);
			assert.sameOrderedMembers(tileBlocks.connections.get(0, 0), ["right"]);
			assert.sameOrderedMembers(tileBlocks.connections.get(1, 0), ["left", "down"]);
			assert.sameOrderedMembers(tileBlocks.connections.get(1, 1), ["up"]);
			assert.sameOrderedMembers(tileBlocks.connections.get(3, 0), []);
		});
	});
});
