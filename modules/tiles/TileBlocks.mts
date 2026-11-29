import { Direction, Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { Grid } from "../../utils-ts/modules/Grid.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { RandomUtils } from "../game-utilities/RandomUtils.mjs";
import { BasicTile } from "./BasicTile.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
import type { Tiles } from "../game-engine/world/Tiles.mjs";
import { HashSet } from "../../utils-ts/modules/HashSet.mjs";

export class TileBlocks {
	connections: Grid<Direction[]> = new Grid([]);

	partition(tiles: Tiles) {
		this.connections = new Grid([]);
		this.partitionPositions(this.getSolidPositions(tiles));
	}

	partitionNewTiles(tiles: Tiles) {
		this.partitionPositions(this.getSolidPositions(tiles).filter(position => !this.connections.has(position)));
	}

	private getSolidPositions(tiles: Tiles) {
		return [...tiles.entries()]
			.filter(([tile]) => tile instanceof BasicTile || tile instanceof SlopeTile)
			.map(([, position]) => position);
	}

	private partitionPositions(solidPositions: Vector[]) {
		for(let i = solidPositions.length - 1; i > 0; i --) {
			const swapIndex = RandomUtils.randomInt(0, i);
			[solidPositions[i], solidPositions[swapIndex]] = [solidPositions[swapIndex], solidPositions[i]];
		}
		const unassignedPositions = new HashSet<Vector>(solidPositions);

		for(const seed of solidPositions) {
			if(!unassignedPositions.has(seed)) { continue; }

			const block = [seed];
			unassignedPositions.delete(seed);
			const targetSize = RandomUtils.randomInt(WorldData.TILE_BLOCK_MIN_SIZE, WorldData.TILE_BLOCK_MAX_SIZE);

			while(block.length < targetSize) {
				const frontier = new HashSet<Vector>();
				for(const position of block) {
					for(const direction of Directions.DIRECTIONS) {
						const adjacentPosition = position.add(Vector.unit(direction));
						if(unassignedPositions.has(adjacentPosition)) {
							frontier.add(adjacentPosition);
						}
					}
				}
				if(frontier.size === 0) { break; }

				const nextPosition = [...frontier][RandomUtils.randomInt(0, frontier.size - 1)];
				block.push(nextPosition);
				unassignedPositions.delete(nextPosition);
			}

			const blockPositions = new HashSet<Vector>(block);
			for(const position of block) {
				const connectedDirections = Directions.DIRECTIONS.filter(direction => (
					blockPositions.has(position.add(Vector.unit(direction)))
				));
				this.connections.set(position, connectedDirections);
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
}
