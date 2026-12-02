import { World } from "../game-engine/world/World.mjs";

export class TestScenario<ReturnType extends unknown[] = [], ParamsType extends unknown[] = []> {
	static all: TestScenario<unknown[]>[] = [];

	name: string;
	setupWorld: (...args: ParamsType) => [World, ...ReturnType];
	constructor(name: string, setupWorld: (...args: ParamsType) => [World, ...ReturnType]) {
		this.name = name;
		this.setupWorld = setupWorld;
		TestScenario.all.push(this);
	}
}
