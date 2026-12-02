import { CanvasIO } from "../../utils-ts/modules/CanvasIO.mjs";
import { canvasIO } from "../app-entry-points/CanvasIOInitializer.mjs";
import { DEV_MODE_SETTINGS } from "./DevModeSettings.mjs";
import { ROOMS } from "../constants/Rooms.mjs";
import { Main } from "../Main.mjs";
import { RoomEditor } from "./RoomEditor.mjs";
import { LoadingManager } from "../app-entry-points/LoadingManager.mjs";
import { Camera } from "../game-engine/world/Camera.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { InputUtils } from "../game-utilities/InputUtils.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { GameUtils } from "../game-utilities/GameUtils.mjs";

export class DevMode {
	static enabled: boolean = false;

	static recordedRNG: number[] = [];
	static rngOverrideIndex = 0;
	static initializeRNGOverride() {
		if(!DevMode.enabled) { return; }
		const oldRandom = Math.random;
		Math.random = () => {
			const result = (DevMode.rngOverrideIndex < DEV_MODE_SETTINGS.RNG.OVERRIDE_VALUES.length)
				? DEV_MODE_SETTINGS.RNG.OVERRIDE_VALUES[DevMode.rngOverrideIndex]
				: oldRandom();
			DevMode.rngOverrideIndex ++;
			DevMode.recordedRNG.push(result);
			return result;
		};
	}
	static checkRNGLogging(canvasIO: CanvasIO) {
		if(DEV_MODE_SETTINGS.RNG.LOG_KEY != null && canvasIO.keys[DEV_MODE_SETTINGS.RNG.LOG_KEY] && DevMode.enabled) {
			// eslint-disable-next-line no-console
			console.log(DevMode.recordedRNG.join(", "));
			// eslint-disable-next-line no-console
			console.log(DevMode.recordedInput.map(input => JSON.stringify(input)).join(", "));
		}
	}

	static initializeEditor() {
		const room = (
			(typeof DEV_MODE_SETTINGS.EDITOR.ROOM === "number") ? ROOMS[DEV_MODE_SETTINGS.EDITOR.ROOM]
			: (typeof DEV_MODE_SETTINGS.EDITOR.ROOM === "string") ? ROOMS.find(r => r.name === DEV_MODE_SETTINGS.EDITOR.ROOM)
			: [...ROOMS].reverse().find(r => !r.name.includes("-reflected") && !r.name.includes("-toggled"))
		);
		if(!room) {
			throw new Error(`Room "${DEV_MODE_SETTINGS.EDITOR.ROOM}" does not exist.`);
		}

		// eslint-disable-next-line no-console
		console.log(`loaded room ${room.name} in the editor`);
		Main.screen = new RoomEditor(room);
	}

	static frameTimes: number[] = [];
	static updateFramerate() {
		if(!DEV_MODE_SETTINGS.SHOW_FRAMERATE || !DevMode.enabled) { return; }
		const now = Date.now();
		DevMode.frameTimes.push(now);
		while(DevMode.frameTimes[0] < now - 1000) {
			DevMode.frameTimes.shift();
		}
	}
	static displayFramerate(canvasIO: CanvasIO) {
		canvasIO.ctx.resetTransform();
		if(!DEV_MODE_SETTINGS.SHOW_FRAMERATE || !DevMode.enabled) { return; }
		canvasIO.ctx.fillStyle = "red";
		canvasIO.ctx.textBaseline = "top";
		canvasIO.ctx.textAlign = "right";
		canvasIO.ctx.font = "30px monospace";
		canvasIO.ctx.fillText(`${DevMode.frameTimes.length} FPS`, canvasIO.ctx.canvas.width - 10, 0);
	}
	static displayMouseCoordinates(canvasIO: CanvasIO, camera: Camera, display: boolean = DEV_MODE_SETTINGS.SHOW_MOUSE_COORDINATES && DevMode.enabled) {
		if(!display) { return; }
		canvasIO.ctx.fillStyle = "rgb(200, 200, 200)";
		const coordinates = canvasIO.mouse.position.subtract(camera.translation()).divide(WorldData.TILE_SIZE).floor();
		canvasIO.ctx.font = "20px monospace";
		canvasIO.ctx.textAlign = "left";
		canvasIO.ctx.textBaseline = "top";
		canvasIO.ctx.fillText(coordinates.toString(), canvasIO.mouse.position.x, canvasIO.mouse.position.y);
	}

	static freeCameraMode = false;
	static updateFreeCameraMode(camera: Camera) {
		if(canvasIO?.keys.Enter && !InputUtils.pastKeys.Enter && DEV_MODE_SETTINGS.FREE_CAMERA_MODE.ENABLED && DevMode.enabled) {
			DevMode.freeCameraMode = !DevMode.freeCameraMode;
		}

		const keyDirection = canvasIO!.keyDirection(true);
		if(keyDirection != null && DevMode.freeCameraMode) {
			camera.position = camera.position.add(Vector.gridUnit(keyDirection).multiply(DEV_MODE_SETTINGS.FREE_CAMERA_MODE.SPEED));
		}
	}


	static recordedInput: { [key: string]: boolean }[] = [];
	static getInput(canvasIO: CanvasIO | null) {
		if(GameUtils.frameCount < DEV_MODE_SETTINGS.INPUT_RECORD.length && DevMode.enabled) {
			return DEV_MODE_SETTINGS.INPUT_RECORD[GameUtils.frameCount];
		}
		return canvasIO?.keys ?? {};
	}
	static updateInputRecord(canvasIO: CanvasIO) {
		const keys = Object.keys(canvasIO.keys).filter(k => canvasIO.keys[k]);
		DevMode.recordedInput.push(Object.fromEntries(keys.map(k => [k, true])));
	}
}

LoadingManager.onload(DevMode.initializeRNGOverride);
