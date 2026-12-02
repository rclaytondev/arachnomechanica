import { Explosion } from "../../entities/entity-components/Explosion.mjs";
import { TileModifier } from "../TileModifier.mjs";
export class ExplosiveModifier extends TileModifier {
    onCollision(tile) {
        const explosion = new Explosion(tile.hitbox.center());
        explosion.explode(tile.world);
    }
    displayIcon() {
        // TODO
    }
    reset() { }
}
//# sourceMappingURL=ExplosiveModifier.mjs.map