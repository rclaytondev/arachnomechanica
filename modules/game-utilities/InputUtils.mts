import { CanvasIO } from "../../utils-ts/modules/CanvasIO.mjs";
import { DevMode } from "../dev/DevMode.mjs";

export class InputUtils {
	static pastKeys: { [ key: string ]: boolean } = {};
	static startedPressingKey(canvasIO: CanvasIO) {
		const input = DevMode.getInput(canvasIO);
		return Object.keys(input).some(k => input[k] && !InputUtils.pastKeys[k]);
	}
}
