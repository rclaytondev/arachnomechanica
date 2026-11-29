import { assert } from "chai";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { Tiles } from "../../game-engine/world/Tiles.mjs";
import { TileBlocks } from "../../tiles/TileBlocks.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";
import { RandomUtils } from "../../game-utilities/RandomUtils.mjs";
import { Rectangle } from "../../../utils-ts/modules/geometry/Rectangle.mjs";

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
			assert.sameMembers(tileBlocks.connections.get(0, 0), ["right"]);
			assert.sameMembers(tileBlocks.connections.get(1, 0), ["left", "down"]);
			assert.sameMembers(tileBlocks.connections.get(1, 1), ["up"]);
			assert.sameMembers(tileBlocks.connections.get(3, 0), []);
		});
	});

	it("connects isolated tiles to their neighboring block of the smallest size, ignoring min and max block size", () => {
		RandomUtils.withAllRNG(0.1, () => {
			const tiles = new Tiles();
			tiles.set(0, 0, TowerTile.TOWER_TILE);
			tiles.set(1, 0, TowerTile.TOWER_TILE);
			tiles.set(2, 0, TowerTile.TOWER_TILE);
			tiles.set(2, 1, TowerTile.TOWER_TILE);
			tiles.set(0, 1, TowerTile.TOWER_TILE);
			tiles.set(-1, 1, TowerTile.TOWER_TILE);

			const tileBlocks = new TileBlocks();
			tileBlocks.connections.set(1, 0, ["right"]);
			tileBlocks.connections.set(2, 0, ["left", "down"]);
			tileBlocks.connections.set(2, 1, ["up"]);

			tileBlocks.connections.set(0, 1, ["left"]);
			tileBlocks.connections.set(-1, 1, ["right"]);

			tileBlocks.partitionNewTiles(tiles, 3, 3);
			assert.sameMembers(tileBlocks.connections.get(0, 0), ["down"]);
			assert.sameMembers(tileBlocks.connections.get(0, 1), ["left", "up"]);
		});
	});

	it("connects isolated tiles to all adjacent tiles in the block they are connected to", () => {
		RandomUtils.withAllRNG(0.01, () => {
			const tiles = new Tiles();
			const tileBlocks = new TileBlocks();

			tiles.fillRect(Rectangle.fromDimensions(0, 0, 2, 2), TowerTile.TOWER_TILE);
			tileBlocks.connections.set(0, 0, ["right", "down"]);
			tileBlocks.connections.set(1, 0, ["left"]);
			tileBlocks.connections.set(0, 1, ["up"]);

			tileBlocks.partitionNewTiles(tiles, 2, 2);

			assert.sameMembers(tileBlocks.connections.get(0, 0), ["right", "down"]);
			assert.sameMembers(tileBlocks.connections.get(1, 0), ["left", "down"]);
			assert.sameMembers(tileBlocks.connections.get(0, 1), ["right", "up"]);
			assert.sameMembers(tileBlocks.connections.get(1, 1), ["left", "up"]);
		});
	});
});

describe("TileBlocks.blockContaining", () => {
	it("returns an array consisting of the polyomino block containing the given vector", () => {
		const tileBlocks = new TileBlocks();
		tileBlocks.connections.set(0, 0, []);
		tileBlocks.connections.set(100, 200, []);
		tileBlocks.connections.set(1, 0, ["right"]);
		tileBlocks.connections.set(2, 0, ["left", "down"]);
		tileBlocks.connections.set(2, 1, ["up"]);

		const block = tileBlocks.blockContaining(new Vector(1, 0));
		assert.sameDeepMembers(block, [
			new Vector(1, 0), new Vector(2, 0), new Vector(2, 1),
		]);
	});
});
