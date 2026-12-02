import { InputUtils } from "./game-utilities/InputUtils.mjs";
import { DevMode } from "./dev/DevMode.mjs";
import { Renderable, Renderer } from "./game-engine/world/Renderer.mjs";
import { VisualEffects } from "./game-engine/visual-effects/VisualEffects.mjs";
export class Main {
    static screen = null;
    static visualEffects = new VisualEffects();
    static update(canvasIO) {
        Main.visualEffects.update();
        this.screen?.update(canvasIO);
        InputUtils.pastKeys = {};
        Object.assign(InputUtils.pastKeys, DevMode.getInput(canvasIO));
        DevMode.checkRNGLogging(canvasIO);
        DevMode.updateFramerate();
    }
    static display(canvasIO) {
        const renderer = new Renderer();
        this.screen?.render(canvasIO, renderer);
        Main.visualEffects.render(renderer);
        renderer.renderables.push(new Renderable(() => DevMode.displayFramerate(canvasIO), "debug-fps"));
        renderer.displayAll(canvasIO);
    }
}
//# sourceMappingURL=Main.mjs.map