import { Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Rectangle } from "../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { GateData, WorldData } from "../constants/GameData.mjs";
import { GeomUtils } from "../game-utilities/GeomUtils.mjs";
import { RectangularCollideable } from "../game-engine/collisions/RectangularCollideable.mjs";
import { Tiles } from "../game-engine/world/Tiles.mjs";
import { ShakeEffect } from "../game-engine/visual-effects/ShakeEffect.mjs";
import { Renderable } from "../game-engine/world/Renderer.mjs";
import { StaticEntity } from "../game-engine/world/StaticEntity.mjs";
import { BasicTile } from "../tiles/BasicTile.mjs";
import { RoomEditor } from "../dev/RoomEditor.mjs";
import { Main } from "../Main.mjs";
import { WorldScreen } from "../user-interface/WorldScreen.mjs";
export class GateController extends StaticEntity {
    cooldown = 0;
    open = false;
    openness = 0;
    static getOrInitialize(world) {
        const controller = world.staticEntities.entitiesList.find(e => e instanceof GateController);
        if (controller) {
            return controller;
        }
        const newController = new GateController();
        world.staticEntities.entitiesList.push(newController);
        return newController;
    }
    update(world) {
        const closedBefore = (this.openness === 0 || this.openness === 1);
        this.openness = GeomUtils.moveTowards(this.openness, this.open ? 1 : 0, GateData.SPEED);
        const closedNow = (this.openness === 0 || this.openness === 1);
        if (closedNow && !closedBefore && world.screen instanceof WorldScreen) {
            world.screen?.visualEffects.effectsList.add(new ShakeEffect(GateData.SCREEN_SHAKE_TIME, GateData.SCREEN_SHAKE_INTENSITY));
        }
        this.cooldown--;
    }
    toggleAll() {
        this.open = !this.open;
    }
    render() { return []; }
}
export class Gate extends RectangularCollideable {
    direction; // which way the gate moves when closing
    playerSide = "positive";
    toggled = false;
    lastFrameUpdated = -Infinity;
    openness;
    constructor(hitbox, direction, toggled, world) {
        super(hitbox, world);
        this.direction = direction;
        this.toggled = toggled;
        this.openness = toggled ? 0 : 1;
        this.world = world;
    }
    static atTile(tilePosition, direction, toggled, world) {
        const hitbox = Gate.getPhysicsBox(tilePosition, direction, toggled ? 0 : 1);
        return new Gate(hitbox, direction, toggled, world);
    }
    open(gateController) {
        return this.toggled ? !gateController.open : gateController.open;
    }
    opennessTarget(gateController) {
        return this.toggled ? 1 - gateController.openness : gateController.openness;
    }
    static getPhysicsBox(tilePosition, direction, closedness) {
        if (direction === "down") {
            return Rectangle.fromDimensions(tilePosition.x * WorldData.TILE_SIZE, tilePosition.y * WorldData.TILE_SIZE, WorldData.TILE_SIZE, closedness * WorldData.TILE_SIZE);
        }
        else if (direction === "up") {
            return Rectangle.fromDimensions(tilePosition.x * WorldData.TILE_SIZE, (tilePosition.y + 1 - closedness) * WorldData.TILE_SIZE, WorldData.TILE_SIZE, closedness * WorldData.TILE_SIZE);
        }
        else if (direction === "left") {
            return Rectangle.fromDimensions((tilePosition.x + 1 - closedness) * WorldData.TILE_SIZE, tilePosition.y * WorldData.TILE_SIZE, closedness * WorldData.TILE_SIZE, WorldData.TILE_SIZE);
        }
        else {
            return Rectangle.fromDimensions(tilePosition.x * WorldData.TILE_SIZE, tilePosition.y * WorldData.TILE_SIZE, closedness * WorldData.TILE_SIZE, WorldData.TILE_SIZE);
        }
    }
    render() {
        return [new Renderable(this.display.bind(this), "tile-entity")];
    }
    display(canvasIO) {
        const length = Directions.isHorizontal(this.direction) ? this.hitbox.width : this.hitbox.height;
        const displayLength = Math.max(length, GateData.MIN_DISPLAY_SIZE * WorldData.TILE_SIZE);
        const box = this.hitbox.extend(this.direction, displayLength - length);
        canvasIO.ctx.fillStyle = GateData.COLOR;
        canvasIO.fillRect(box);
        canvasIO.ctx.save();
        canvasIO.clipRect(box.x, box.y, box.width, box.height);
        const patternBox = box.extend(Directions.opposite[this.direction], WorldData.TILE_SIZE - Math.min(box.width, box.height));
        canvasIO.ctx.strokeStyle = WorldData.TILE_ACCENT_COLOR;
        canvasIO.ctx.lineWidth = WorldData.TILE_ACCENT_THICKNESS;
        for (const size of [WorldData.TILE_ACCENT_INSET, GateData.INNER_ACCENT_INSET]) {
            canvasIO.strokeSquare(patternBox.x + size, patternBox.y + size, WorldData.TILE_SIZE - 2 * size);
        }
        const center = patternBox.center();
        const directions = (Directions.isHorizontal(this.direction) ? ["left", "right"] : ["up", "down"]);
        for (const direction of directions) {
            canvasIO.ctx.save();
            canvasIO.ctx.translate(center.x, center.y);
            canvasIO.rotateTo("down", direction);
            canvasIO.strokeLine(0, GateData.INNER_ACCENT_INSET - WorldData.TILE_SIZE / 2, 0, WorldData.TILE_ACCENT_INSET - WorldData.TILE_SIZE / 2);
            canvasIO.ctx.restore();
        }
        canvasIO.ctx.restore();
    }
    update() {
        if (this.lastFrameUpdated !== this.world.frameCount - 1) {
            this.initialize();
        }
        this.lastFrameUpdated = this.world.frameCount;
        this.checkPlayer();
        this.updateOpenness();
        this.checkAdjacentTiles();
    }
    updateOpenness() {
        const target = this.opennessTarget(GateController.getOrInitialize(this.world));
        const length = Directions.isHorizontal(this.direction) ? this.hitbox.width : this.hitbox.height;
        const targetLength = (1 - target) * WorldData.TILE_SIZE;
        this.extend(targetLength - length, this.direction, {});
    }
    fullHitbox() {
        const length = Directions.isHorizontal(this.direction) ? this.hitbox.width : this.hitbox.height;
        return this.hitbox.extend(this.direction, WorldData.TILE_SIZE - length);
    }
    checkAdjacentTiles() {
        if (Main.screen instanceof RoomEditor) {
            return;
        }
        const tilePosition = this.tilePosition();
        const isGateOrSolid = (position) => (this.world.tiles.get(position) instanceof BasicTile || Gate.isGateAt(position, this.world.entities));
        const solidBefore = isGateOrSolid(tilePosition.add(Vector.unit(this.direction)));
        const solidAfter = isGateOrSolid(tilePosition.add(Vector.unit(Directions.opposite[this.direction])));
        if (!solidBefore || !solidAfter) {
            this.destroy(this.hitbox);
        }
    }
    adjacentGates(direction) {
        let position = this.tilePosition().add(Vector.unit(direction));
        let count = 0;
        while (Gate.isGateAt(position, this.world.entities)) {
            count++;
            position = position.add(Vector.unit(direction));
        }
        return count;
    }
    playerInRowOrColumn() {
        const playerHitbox = this.world.player.hitbox;
        const { x, y } = this.tilePosition();
        const tile = Tiles.getTileSquare(new Vector(x, y));
        if (Directions.isVertical(this.direction)) {
            const gatesAbove = this.adjacentGates("up");
            const gatesBelow = this.adjacentGates("down");
            const groupTop = tile.top - gatesAbove * WorldData.TILE_SIZE;
            const groupBottom = tile.bottom + gatesBelow * WorldData.TILE_SIZE;
            return (playerHitbox.bottom >= groupTop && playerHitbox.top <= groupBottom);
        }
        else {
            const gatesLeft = this.adjacentGates("left");
            const gatesRight = this.adjacentGates("right");
            const groupLeft = tile.left - gatesLeft * WorldData.TILE_SIZE;
            const groupRight = tile.right + gatesRight * WorldData.TILE_SIZE;
            return (playerHitbox.right >= groupLeft && playerHitbox.left <= groupRight);
        }
    }
    getPlayerSide() {
        const { x, y } = this.tilePosition();
        const sameRowOrColumn = this.playerInRowOrColumn();
        const hitbox = this.world.player.hitbox;
        if (Directions.isVertical(this.direction)) {
            const gatesLeft = this.adjacentGates("left");
            const gatesRight = this.adjacentGates("right");
            const onLeft = (hitbox.right <= (x - gatesLeft) * WorldData.TILE_SIZE - GateData.TOGGLE_DISTANCE);
            const onRight = (hitbox.x >= (x + gatesRight + 1) * WorldData.TILE_SIZE + GateData.TOGGLE_DISTANCE);
            if (sameRowOrColumn) {
                return onLeft ? "negative" : (onRight ? "positive" : this.playerSide);
            }
            else {
                return this.world.player.hitbox.center().x < this.hitbox.center().x ? "negative" : "positive";
            }
        }
        else {
            const gatesAbove = this.adjacentGates("up");
            const gatesBelow = this.adjacentGates("down");
            const above = hitbox.bottom <= (y - gatesAbove) * WorldData.TILE_SIZE - GateData.TOGGLE_DISTANCE;
            const below = hitbox.y >= (y + gatesBelow + 1) * WorldData.TILE_SIZE + GateData.TOGGLE_DISTANCE;
            if (sameRowOrColumn) {
                return above ? "negative" : (below ? "positive" : this.playerSide);
            }
            else {
                return this.world.player.hitbox.center().y < this.hitbox.center().y ? "negative" : "positive";
            }
        }
    }
    checkPlayer() {
        const tilePosition = this.tilePosition();
        const sameRowOrColumn = this.playerInRowOrColumn();
        const newSide = this.getPlayerSide();
        const adjacentTile = tilePosition.add(Vector.unit((Directions.isVertical(this.direction))
            ? (newSide === "negative" ? "left" : "right")
            : (newSide === "negative" ? "up" : "down")));
        const adjacentGate = Gate.isGateAt(adjacentTile, this.world.entities);
        const gateController = GateController.getOrInitialize(this.world);
        if (newSide !== this.playerSide && sameRowOrColumn && gateController.cooldown <= 0 && !adjacentGate) {
            gateController.toggleAll();
            gateController.cooldown = 1 / GateData.SPEED;
        }
        this.playerSide = newSide;
    }
    initialize() {
        const gate = this.hitbox.center();
        if (Directions.isVertical(this.direction)) {
            this.playerSide = this.world.player.hitbox.center().x < gate.x ? "negative" : "positive";
        }
        else {
            this.playerSide = this.world.player.hitbox.center().y < gate.y ? "negative" : "positive";
        }
    }
    tilePosition() {
        const center = this.fullHitbox().center();
        return Tiles.getTileCoordinates(center);
    }
    static getGateAt(tilePosition, entities) {
        const tileRect = Rectangle.square(tilePosition.x, tilePosition.y, 1).scale(WorldData.TILE_SIZE);
        return [...entities.possiblyIntersecting(tileRect)].find(e => e instanceof Gate && e.tilePosition().equals(tilePosition));
    }
    static deleteGateAt(tilePosition, entities) {
        const gate = Gate.getGateAt(tilePosition, entities);
        if (gate) {
            entities.delete(gate);
        }
    }
    static isGateAt(tilePosition, entities) {
        return Gate.getGateAt(tilePosition, entities) != undefined;
    }
    canPush() {
        return true;
    }
    canCrush() {
        return true;
    }
}
//# sourceMappingURL=Gate.mjs.map