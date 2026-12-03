import { Direction } from "../../../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../../../constants/GameData.mjs";
import { Lizard } from "../../../entities/enemies/Lizard.mjs";
import { World } from "../../../game-engine/world/World.mjs";
import { FixedEntitySpawner } from "../../FixedEntitySpawner.mjs";

export class LizardSpawner extends FixedEntitySpawner {
	position: Vector;
	direction: Direction;
	length: number;
	speed: number;

	constructor(position: Vector, direction: Direction, length: number, speed: number) {
		super();
		this.position = position;
		this.direction = direction;
		this.length = length;
		this.speed = speed;
	}

	spawn(tileOffset: Vector, world: World): void {
		world.addEntityIfEmpty(new Lizard(this.position.add(tileOffset.multiply(WorldData.TILE_SIZE)), this.direction, this.length, this.speed, world));
	}

	reflect(): FixedEntitySpawner {
		throw new Error("Unimplemented method 'reflect' in LizardSpawner");
	}
}
