import { assert } from "chai";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { Tiles } from "../../game-engine/world/Tiles.mjs";
import { TilePanels } from "../../tiles/TilePanels.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";
import { RandomUtils } from "../../game-utilities/RandomUtils.mjs";
import { Rectangle } from "../../../utils-ts/modules/geometry/Rectangle.mjs";

describe("TilePanels", () => {
	it("partitions solid tiles into bounded, connected blocks with symmetric directions", () => {
		RandomUtils.withAllRNG(0.1, () => {
			const tiles = new Tiles();
			tiles.set(new Vector(0, 0), TowerTile.TOWER_TILE);
			tiles.set(new Vector(1, 0), TowerTile.TOWER_TILE);
			tiles.set(new Vector(1, 1), TowerTile.TOWER_TILE);
			tiles.set(new Vector(3, 0), TowerTile.TOWER_TILE);

			const tilePanels = new TilePanels();
			tilePanels.partition(tiles, null, 3, 3);

			assert.equal(tilePanels.connections.numValues(), 4);
			assert.sameMembers(tilePanels.connections.get(0, 0), ["right"]);
			assert.sameMembers(tilePanels.connections.get(1, 0), ["left", "down"]);
			assert.sameMembers(tilePanels.connections.get(1, 1), ["up"]);
			assert.sameMembers(tilePanels.connections.get(3, 0), []);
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

			const tilePanels = new TilePanels();
			tilePanels.connections.set(1, 0, ["right"]);
			tilePanels.connections.set(2, 0, ["left", "down"]);
			tilePanels.connections.set(2, 1, ["up"]);

			tilePanels.connections.set(0, 1, ["left"]);
			tilePanels.connections.set(-1, 1, ["right"]);

			tilePanels.partitionNewTiles(tiles, null, 3, 3);
			assert.sameMembers(tilePanels.connections.get(0, 0), ["down"]);
			assert.sameMembers(tilePanels.connections.get(0, 1), ["left", "up"]);
		});
	});

	it("connects isolated tiles to all adjacent tiles in the block they are connected to", () => {
		RandomUtils.withAllRNG(0.01, () => {
			const tiles = new Tiles();
			const tilePanels = new TilePanels();

			tiles.fillRect(Rectangle.fromDimensions(0, 0, 2, 2), TowerTile.TOWER_TILE);
			tilePanels.connections.set(0, 0, ["right", "down"]);
			tilePanels.connections.set(1, 0, ["left"]);
			tilePanels.connections.set(0, 1, ["up"]);

			tilePanels.partitionNewTiles(tiles, null, 2, 2);

			assert.sameMembers(tilePanels.connections.get(0, 0), ["right", "down"]);
			assert.sameMembers(tilePanels.connections.get(1, 0), ["left", "down"]);
			assert.sameMembers(tilePanels.connections.get(0, 1), ["right", "up"]);
			assert.sameMembers(tilePanels.connections.get(1, 1), ["left", "up"]);
		});
	});

	it("only partitions tiles in the given region if a region is provided", () => {
		const tiles = new Tiles();
		const tilePanels = new TilePanels();
		tiles.fillRect(Rectangle.fromDimensions(0, 0, 2, 1), TowerTile.TOWER_TILE);
		tiles.fillRect(Rectangle.fromDimensions(100, 100, 5, 5), TowerTile.TOWER_TILE);

		tilePanels.partitionNewTiles(tiles, Rectangle.fromDimensions(0, 0, 10, 10), 2);

		const expected = new TilePanels();
		expected.connections.set(0, 0, ["right"]);
		expected.connections.set(1, 0, ["left"]);
		assert.isTrue(tilePanels.equals(expected));
	});
});

describe("TilePanels.blockContaining", () => {
	it("returns an array consisting of the polyomino block containing the given vector", () => {
		const tilePanels = new TilePanels();
		tilePanels.connections.set(0, 0, []);
		tilePanels.connections.set(100, 200, []);
		tilePanels.connections.set(1, 0, ["right"]);
		tilePanels.connections.set(2, 0, ["left", "down"]);
		tilePanels.connections.set(2, 1, ["up"]);

		const block = tilePanels.blockContaining(new Vector(1, 0));
		assert.sameDeepMembers(block, [
			new Vector(1, 0), new Vector(2, 0), new Vector(2, 1),
		]);
	});
});
