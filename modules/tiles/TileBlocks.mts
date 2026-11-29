import { Direction, Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { Grid } from "../../utils-ts/modules/Grid.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { RandomUtils } from "../game-utilities/RandomUtils.mjs";
import { BasicTile } from "./BasicTile.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
import type { Tiles } from "../game-engine/world/Tiles.mjs";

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
		const unassignedPositions = new Set(solidPositions.map(position => position.toString()));

		for(const seed of solidPositions) {
			if(!unassignedPositions.has(seed.toString())) { continue; }

			const block = [seed];
			unassignedPositions.delete(seed.toString());
			const targetSize = RandomUtils.randomInt(WorldData.TILE_BLOCK_MIN_SIZE, WorldData.TILE_BLOCK_MAX_SIZE);

			while(block.length < targetSize) {
				const frontier = new Map<string, Vector>();
				for(const position of block) {
					for(const direction of Directions.DIRECTIONS) {
						const adjacentPosition = position.add(Vector.unit(direction));
						const key = adjacentPosition.toString();
						if(unassignedPositions.has(key)) {
							frontier.set(key, adjacentPosition);
						}
					}
				}
				if(frontier.size === 0) { break; }

				const candidates = [...frontier.values()];
				const nextPosition = candidates[RandomUtils.randomInt(0, candidates.length - 1)];
				block.push(nextPosition);
				unassignedPositions.delete(nextPosition.toString());
			}

			const blockPositions = new Set(block.map(position => position.toString()));
			for(const position of block) {
				const connectedDirections = Directions.DIRECTIONS.filter(direction => (
					blockPositions.has(position.add(Vector.unit(direction)).toString())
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
