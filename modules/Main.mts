import { CanvasIO } from "../utils-ts/modules/CanvasIO.mjs";
import { InputUtils } from "./game-utilities/InputUtils.mjs";
import { RoomEditor } from "./dev/RoomEditor.mjs";
import { DevMode } from "./dev/DevMode.mjs";
import { WorldScreen } from "./user-interface/WorldScreen.mjs";
import { StartScreen } from "./user-interface/StartScreen.mjs";
import { Renderable, Renderer } from "./game-engine/world/Renderer.mjs";
import { VisualEffects } from "./game-engine/visual-effects/VisualEffects.mjs";


export class Main {
	static screen: WorldScreen | RoomEditor | StartScreen | null = null;

	static visualEffects: VisualEffects = new VisualEffects();

	static update(canvasIO: CanvasIO) {
		Main.visualEffects.update();
		this.screen?.update(canvasIO);

		InputUtils.pastKeys = {};
		Object.assign(InputUtils.pastKeys, DevMode.getInput(canvasIO));

		DevMode.checkRNGLogging(canvasIO);
		DevMode.updateFramerate();
	}
	static display(canvasIO: CanvasIO) {
		const renderer = new Renderer();
		this.screen?.render(canvasIO, renderer);
		Main.visualEffects.render(renderer);

		renderer.renderables.push(new Renderable(
			() => DevMode.displayFramerate(canvasIO),
			"debug-fps",
		));

		renderer.displayAll(canvasIO);
	}
}
