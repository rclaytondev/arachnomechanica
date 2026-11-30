import { assert } from "chai";
import { CanvasIO } from "../../../utils-ts/modules/CanvasIO.mjs";
import { lizardAdjacentTileScenario } from "../../debug-scenarios/lizard-adjacent-tile-test.mjs";
import { lizardFireScenario } from "../../debug-scenarios/lizard-fire-test.mjs";
import { TowerTile } from "../../tiles/TowerTile.mjs";
import { lizardHeadOnCollisionScenario } from "../../debug-scenarios/lizard-head-on-collision-test.mjs";

describe("Lizard enemy", () => {
	const canvasIO = new CanvasIO();
	it("does not breathe fire when there is a block directly on top of it but no block in front", () => {
		const [world, lizard, tile] = lizardAdjacentTileScenario.setupWorld();

		for(let i = 0; i < 30; i ++) {
			world.update(canvasIO);
		}

		assert.isTrue(world.entities.has(tile));
	});

	it("does not breathe fire when the player is in front of it but on the opposite side of a wall", () => {
		const [world] = lizardFireScenario.setupWorld();

		for(let i = 0; i < 30; i ++) {
			world.update(canvasIO);
		}

		assert.equal(world.tiles.get(1, -1), TowerTile.TOWER_TILE);
	});

	it("turns correctly after hitting another lizard in a head-on collision", () => {
		const [world, leftLizard, rightLizard] = lizardHeadOnCollisionScenario.setupWorld();

		for(let i = 0; i < 30; i ++) {
			world.update(canvasIO);
		}
		assert.isTrue(world.entities.has(leftLizard));
		assert.isTrue(world.entities.has(rightLizard));
		assert.equal(leftLizard.direction, "up");
		assert.equal(rightLizard.direction, "up");

		for(let i = 0; i < 30; i ++) {
			world.update(canvasIO);
		}
		assert.isTrue(world.entities.has(leftLizard));
		assert.isTrue(world.entities.has(rightLizard));
		assert.equal(leftLizard.direction, "left");
		assert.equal(rightLizard.direction, "right");
	});
});
