import { Vector } from "../../../../utils-ts/modules/geometry/Vector.mjs";
import { Spider } from "../../../entities/enemies/Spider.mjs";
import { World } from "../../../game-engine/world/World.mjs";
import { FixedEntitySpawner } from "../../FixedEntitySpawner.mjs";

export class SpiderSpawner extends FixedEntitySpawner {
	tilePosition: Vector;

	constructor(tilePosition: Vector) {
		super();
		this.tilePosition = tilePosition;
	}

	spawn(tileOffset: Vector, world: World): void {
		Spider.spawn(this.tilePosition.add(tileOffset), world);
	}

	reflect(): FixedEntitySpawner {
		throw new Error("Unimplemented method 'reflect' in SpiderSpawner");
	}
}
