import "./Initializer.mjs";
import "../debug-scenarios/all-scenarios.mjs";
import { canvasIO } from "./CanvasIOInitializer.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { DEV_MODE_SETTINGS } from "../dev/DevModeSettings.mjs";
import { LevelGenerator } from "../level-generator/LevelGenerator.mjs";
import { Main } from "../Main.mjs";
import { WorldScreen } from "../user-interface/WorldScreen.mjs";
import { DevMode } from "../dev/DevMode.mjs";
import { TestScenario } from "../dev/TestScenario.mjs";

const urlParams = new URLSearchParams(window.location.search);
const scenarioName = urlParams.get("scenario");
if(scenarioName !== null) {
	const scenario = TestScenario.all.find(s => s.name === scenarioName);
	if(scenario) {
		const [world] = scenario.setupWorld();
		world.originalTiles = world.tiles.copy();
		world.tilePanels.partitionNewTiles(world.tiles, null);
		Main.screen = new WorldScreen(world, canvasIO);
		world.player.keyInputs = (() => DevMode.getInput(canvasIO));

		const title = document.querySelector("title")!;
		title.innerHTML = scenarioName!;
	}
	else {
		throw new Error(`No scenario found with name ${scenarioName}`);
	}
}


if(DEV_MODE_SETTINGS.GENERATOR_VISUALIZATION.ENABLED && Main.screen instanceof WorldScreen && DevMode.enabled) {
	// eslint-disable-next-line no-console
	console.time("generating chunk");
	const generator = new LevelGenerator(new Vector(0, 0));
	generator.generateLevel(Main.screen.world);
	generator.visualize(canvasIO!, false);
	// eslint-disable-next-line no-console
	console.timeEnd("generating chunk");
	// eslint-disable-next-line no-debugger
	debugger;
}

if(DEV_MODE_SETTINGS.GENERATOR_VISUALIZATION.ROOM_FREQUENCY_TRIALS !== 0 && DevMode.enabled) {
	// eslint-disable-next-line no-console
	console.log(LevelGenerator.roomFrequencies(DEV_MODE_SETTINGS.GENERATOR_VISUALIZATION.ROOM_FREQUENCY_TRIALS));
	// eslint-disable-next-line no-debugger
	debugger;
}
