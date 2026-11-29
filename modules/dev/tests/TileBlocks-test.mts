import { assert } from "chai";
import { Directions } from "../../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../../constants/GameData.mjs";
import { Tiles } from "../../game-engine/world/Tiles.mjs";
import { World } from "../../game-engine/world/World.mjs";
import { TileBlocks } from "../../tiles/TileBlocks.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";

describe("TileBlocks", () => {
	it("partitions solid tiles into bounded, connected blocks with symmetric directions", () => {
		const tiles = new Tiles();
		const positions = [
			new Vector(0, 0),
			new Vector(1, 0),
			new Vector(1, 1),
			new Vector(3, 0),
		];
		for(const position of positions) {
			tiles.set(position, TowerTile.TOWER_TILE);
		}

		const tileBlocks = new TileBlocks();
		tileBlocks.partition(tiles);

		for(const position of positions) {
			const connections = tileBlocks.getConnectedDirections(position);
			assert.isTrue(tileBlocks.isSingleton(position) || connections.length > 0);
			for(const direction of connections) {
				assert.include(Directions.DIRECTIONS, direction);
				const adjacentPosition = position.add(Vector.unit(direction));
				assert.include(tileBlocks.getConnectedDirections(adjacentPosition), Directions.opposite[direction]);
			}
		}
		assert.isFalse(tileBlocks.isSingleton(new Vector(2, 0)));

		const unvisited = new Map(positions.map(position => [position.toString(), position]));
		while(unvisited.size > 0) {
			const seed = [...unvisited.values()][0];
			unvisited.delete(seed.toString());
			const queue = [seed];
			let blockSize = 0;
			while(queue.length > 0) {
				const position = queue.pop()!;
				blockSize ++;
				for(const direction of tileBlocks.getConnectedDirections(position)) {
					const adjacentPosition = position.add(Vector.unit(direction));
					if(unvisited.delete(adjacentPosition.toString())) {
						queue.push(adjacentPosition);
					}
				}
			}
			assert.isAtMost(blockSize, WorldData.TILE_BLOCK_MAX_SIZE);
		}
	});

	it("partitions only new tiles without changing existing block assignments", () => {
		const tiles = new Tiles();
		const existingPositions = [new Vector(0, 0), new Vector(1, 0)];
		for(const position of existingPositions) {
			tiles.set(position, TowerTile.TOWER_TILE);
		}

		const tileBlocks = new TileBlocks();
		const originalRandom = Math.random;
		Math.random = () => 0.99;
		try {
			tileBlocks.partition(tiles);
		}
		finally {
			Math.random = originalRandom;
		}
		const originalConnections = existingPositions.map(position => tileBlocks.getConnectedDirections(position));

		const newPositions = [new Vector(2, 0), new Vector(3, 0)];
		for(const position of newPositions) {
			tiles.set(position, TowerTile.TOWER_TILE);
		}
		tileBlocks.partitionNewTiles(tiles);

		existingPositions.forEach((position, index) => {
			assert.deepEqual(tileBlocks.getConnectedDirections(position), originalConnections[index]);
		});
		assert.notInclude(tileBlocks.getConnectedDirections(new Vector(1, 0)), "right");
		assert.notInclude(tileBlocks.getConnectedDirections(new Vector(2, 0)), "left");
	});

	it("preserves block connections when a tile is destroyed", () => {
		const world = new World(false);
		const position = new Vector(0, 0);
		const adjacentPosition = position.add(Vector.unit("right"));
		world.tiles.set(position, TowerTile.TOWER_TILE);
		world.tiles.set(adjacentPosition, TowerTile.TOWER_TILE);

		const originalRandom = Math.random;
		Math.random = () => 0.99;
		try {
			world.tileBlocks.partition(world.tiles);
		}
		finally {
			Math.random = originalRandom;
		}

		world.destroyTile(position);

		assert.include(world.tileBlocks.getConnectedDirections(position), "right");
		assert.include(world.tileBlocks.getConnectedDirections(adjacentPosition), "left");
	});
});
