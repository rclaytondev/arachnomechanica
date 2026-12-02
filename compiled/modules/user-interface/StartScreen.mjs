import { PlayerData, StartScreenData, WorldUIData } from "../constants/GameData.mjs";
import { InputUtils } from "../game-utilities/InputUtils.mjs";
import { OverlayText } from "../game-engine/visual-effects/OverlayText.mjs";
import { ScreenFade } from "../game-engine/visual-effects/ScreenFade.mjs";
import { Main } from "../Main.mjs";
import { Renderable } from "../game-engine/world/Renderer.mjs";
import { World } from "../game-engine/world/World.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { START_SCREEN_BACKGROUND } from "../constants/StartScreenBackground.mjs";
import { WorldScreen } from "./WorldScreen.mjs";
import { Camera } from "../game-engine/world/Camera.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
export class StartScreen {
    timeInScreen = 0;
    startedTransitioning = false;
    backgroundWorld;
    camera;
    constructor(canvasIO) {
        this.backgroundWorld = new World(false, canvasIO);
        this.backgroundWorld.entities.delete(this.backgroundWorld.player);
        const OFFSCREEN_TILES = 30;
        const worldPart = (START_SCREEN_BACKGROUND
            .extend("right", OFFSCREEN_TILES)
            .extend("left", OFFSCREEN_TILES)
            .extend("up", OFFSCREEN_TILES)
            .extend("down", OFFSCREEN_TILES));
        worldPart.add(this.backgroundWorld, new Vector(0, 0));
        this.backgroundWorld.tilePanels.partition(this.backgroundWorld.tiles, null);
        const cameraPosition = START_SCREEN_BACKGROUND.tiles.boundingBox().center().multiply(WorldData.TILE_SIZE);
        this.camera = new Camera(cameraPosition, canvasIO);
    }
    display(canvasIO) {
        canvasIO.ctx.font = StartScreenData.TITLE_FONT;
        canvasIO.ctx.fillStyle = StartScreenData.TITLE_COLOR;
        canvasIO.ctx.textAlign = "center";
        canvasIO.ctx.fillText(StartScreenData.TITLE_TEXT, canvasIO.canvas.width / 2, canvasIO.canvas.height * StartScreenData.TITLE_Y);
        canvasIO.ctx.font = StartScreenData.INSTRUCTIONS_FONT;
        canvasIO.ctx.fillStyle = StartScreenData.INSTRUCTIONS_COLOR;
        canvasIO.ctx.textAlign = "center";
        canvasIO.ctx.fillText(StartScreenData.INSTRUCTIONS_TEXT, canvasIO.canvas.width / 2, canvasIO.canvas.height * StartScreenData.INSTRUCTIONS_Y);
    }
    render(canvasIO, renderer) {
        renderer.renderables.push(new Renderable(() => canvasIO.fillCanvas(StartScreenData.BACKGROUND_COLOR), "backgrounds"));
        this.backgroundWorld.render(canvasIO, this.camera, renderer);
        renderer.renderables.push(new Renderable(() => this.display(canvasIO), "start-screen-ui"));
    }
    update(canvasIO) {
        this.backgroundWorld.update(canvasIO, this.camera);
        this.timeInScreen++;
        if (this.timeInScreen > StartScreenData.TIME_BEFORE_CONTINUE
            && InputUtils.startedPressingKey(canvasIO)
            && !this.startedTransitioning) {
            this.beginTransition(canvasIO);
        }
    }
    beginTransition(canvasIO) {
        this.startedTransitioning = true;
        const fadeOut = new ScreenFade(PlayerData.FADE_DURATION, 0, 1, "black", "transition-fade-out");
        const pause = new ScreenFade(PlayerData.FADE_DELAY, 1, 1, "black", "transition-pause", () => {
            const worldScreen = new WorldScreen(new World(true, canvasIO), canvasIO);
            Main.screen = worldScreen;
            worldScreen.visualEffects.effectsList.add(new OverlayText(WorldUIData.CONTROLS_TEXT.TEXT, {
                offset: WorldUIData.CONTROLS_TEXT.OFFSET,
                font: WorldUIData.CONTROLS_TEXT.FONT,
                fadeSpeed: WorldUIData.CONTROLS_TEXT.FADE_SPEED,
                initialOpacity: WorldUIData.CONTROLS_TEXT.OPACITY,
            }));
        });
        const fadeIn = new ScreenFade(PlayerData.FADE_DURATION, 1, 0, "black", "transition-fade-in");
        Main.visualEffects.effectsList.add(ScreenFade.sequence([fadeOut, pause, fadeIn], Main.visualEffects));
    }
}
//# sourceMappingURL=StartScreen.mjs.map