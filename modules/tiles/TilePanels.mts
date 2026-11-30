import { Direction, Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { Grid } from "../../utils-ts/modules/Grid.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { RandomUtils } from "../game-utilities/RandomUtils.mjs";
import { BasicTile } from "./BasicTile.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
import type { Tiles } from "../game-engine/world/Tiles.mjs";
import { HashSet } from "../../utils-ts/modules/HashSet.mjs";
import { ArrayUtils } from "../../utils-ts/modules/core-extensions/ArrayUtils.mjs";
import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Tile } from "./Tile.mjs";
import { SetUtils } from "../../utils-ts/modules/core-extensions/SetUtils.mjs";

export class TilePanels {
	connections: Grid<Direction[]> = new Grid([]);

	partition(tiles: Tiles, region: Rectangle | null, minSize: number = WorldData.TILE_BLOCK_MIN_SIZE, maxSize: number = WorldData.TILE_BLOCK_MAX_SIZE) {
		this.connections = new Grid([]);
		this.partitionPositions(this.getSolidPositions(tiles, region), minSize, maxSize);
	}

	partitionNewTiles(tiles: Tiles, region: Rectangle | null, minSize: number = WorldData.TILE_BLOCK_MIN_SIZE, maxSize: number = WorldData.TILE_BLOCK_MAX_SIZE) {
		this.partitionPositions(this.getSolidPositions(tiles, region).filter(position => !this.connections.has(position)), minSize, maxSize);
	}

	private getSolidPositions(tiles: Tiles, region: Rectangle | null) {
		const all = region ? [...region.squares()].map(s => [tiles.get(s), s] as [Tile, Vector]) : [...tiles.entries()];
		return all
			.filter(([tile]) => tile instanceof BasicTile || tile instanceof SlopeTile)
			.map(([, position]) => position);
	}

	generateBlock(startPos: Vector, targetSize: number, unpartitioned: HashSet<Vector>) {
		const block = [startPos];
		unpartitioned.delete(startPos);

		let singleton = true;
		while(block.length < targetSize) {
			const frontier = new HashSet<Vector>();
			for(const position of block) {
				for(const direction of Directions.DIRECTIONS) {
					const adjacentPosition = position.add(Vector.unit(direction));
					if(unpartitioned.has(adjacentPosition)) {
						frontier.add(adjacentPosition);
					}
				}
			}
			if(frontier.size === 0) { break; }
			singleton = false;

			const nextPosition = ArrayUtils.randomItem([...frontier]);
			block.push(nextPosition);
			unpartitioned.delete(nextPosition);
		}

		if(singleton) {
			const adjacents = (
				Directions.DIRECTIONS
				.map(d => startPos.add(Vector.unit(d)))
				.filter(p => this.connections.has(p))
			);
			if(adjacents.length > 0) {
				const blocks = adjacents.map(p => this.blockContaining(p));
				block.push(...ArrayUtils.minValue(blocks, b => b.length));
			}
		}

		return block;
	}

	private partitionPositions(solidPositions: Vector[], minSize: number, maxSize: number) {
		solidPositions = RandomUtils.randomPermutation(solidPositions);
		const unassignedPositions = new HashSet<Vector>(solidPositions);

		for(const seed of solidPositions) {
			if(!unassignedPositions.has(seed)) { continue; }
			const blockSize = RandomUtils.randomInt(minSize, maxSize);
			const block = this.generateBlock(seed, blockSize, unassignedPositions);
			const blockPositions = new HashSet<Vector>(block);
			for(const position of block) {
				const connectedDirections = Directions.DIRECTIONS.filter(direction => (
					blockPositions.has(position.add(Vector.unit(direction)))
				));
				const existingDirections = this.connections.get(position);
				this.connections.set(position, [...new Set([...connectedDirections, ...existingDirections])]);
			}
		}
	}

	getConnectedDirections(position: Vector): readonly Direction[] {
		return this.connections.get(position);
	}

	isConnected(position: Vector, direction: Direction) {
		return this.getConnectedDirections(position).includes(direction);
	}

	isSingleton(position: Vector) {
		return this.connections.has(position) && this.getConnectedDirections(position).length === 0;
	}

	blockContaining(position: Vector): Vector[] {
		const visited = new HashSet<Vector>();
		const frontierSet = new HashSet<Vector>([position]);
		const frontierList = [position];
		while(frontierList.length > 0) {
			const current = frontierList.pop()!;
			frontierSet.delete(current);
			visited.add(current);
			for(const direction of this.connections.get(current)) {
				const next = current.add(Vector.unit(direction));
				if(!visited.has(next) && !frontierSet.has(next)) {
					frontierList.push(next);
					frontierSet.add(next);
				}
			}
		}
		return [...visited];
	}

	connect(position: Vector, direction: Direction) {
		const adjacent = position.add(Vector.unit(direction));
		const opposite = Directions.opposite[direction];
		this.connections.set(position, [...new Set([...this.connections.get(position), direction])]);
		this.connections.set(adjacent, [...new Set([...this.connections.get(position), opposite])]);
	}

	equals(tileBlocks: TilePanels) {
		return this.connections.equals(tileBlocks.connections, SetUtils.equals);
	}
}
