import { ArrayUtils } from "../utils-ts/modules/core-extensions/ArrayUtils.mjs";
import { Directions } from "../utils-ts/modules/geometry/Direction.mjs";
import { Rectangle } from "../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../utils-ts/modules/geometry/Vector.mjs";
import { MathUtils } from "../utils-ts/modules/math/MathUtils.mjs";
import { ChainData, DoubleJumpOrbData, ItemData, PlayerData, WorldData } from "./constants/GameData.mjs";
import { Chain } from "./entities/Chain.mjs";
import { DoubleJumpOrb } from "./entities/DoubleJumpOrb.mjs";
import { EnemyUtils } from "./entities/enemies/Enemy.mjs";
import { DevMode } from "./dev/DevMode.mjs";
import { GeomUtils } from "./game-utilities/GeomUtils.mjs";
import { GraphicsUtils } from "./game-utilities/GraphicsUtils.mjs";
import { InputUtils } from "./game-utilities/InputUtils.mjs";
import { Particle } from "./entities/particles/Particle.mjs";
import { Collideable } from "./game-engine/collisions/Collideable.mjs";
import { RectangularCollideable } from "./game-engine/collisions/RectangularCollideable.mjs";
import { RandomUtils } from "./game-utilities/RandomUtils.mjs";
import { ScreenFade } from "./game-engine/visual-effects/ScreenFade.mjs";
import { ThrowableTileEntity } from "./items/ThrowableTileEntity.mjs";
import { Main } from "./Main.mjs";
import { RoomEditor } from "./dev/RoomEditor.mjs";
import { SlopeTile } from "./tiles/SlopeTile.mjs";
import { DeathScreen } from "./user-interface/DeathScreen.mjs";
import { Renderable } from "./game-engine/world/Renderer.mjs";
import { RGB } from "./game-utilities/RGB.mjs";
import { WorldScreen } from "./user-interface/WorldScreen.mjs";
class DefaultState {
    update(self) {
        self.applyGravity();
        self.checkFriction();
    }
    checkInputs(self) {
        self.checkMoveInputs();
        self.checkJumpInputs();
        self.checkThrowInputs();
        self.checkCrouchInputs();
        self.checkPickUpInputs();
        self.checkClimbStartInputs();
        self.checkSmashAttackInputs();
    }
    onCollision() { }
    render() { return []; }
}
class ClimbingState {
    chain;
    constructor(chain) {
        this.chain = chain;
    }
    checkInputs(self) {
        this.checkClimbingInputs(self);
        self.checkFriction();
        this.checkJumpInputs(self);
        this.checkChainEnd(self);
    }
    checkClimbingInputs(self) {
        const input = self.keyInputs();
        if (input.ArrowUp) {
            self.velocity = new Vector(0, -ChainData.CLIMB_SPEED);
        }
        else if (input.ArrowDown) {
            self.velocity = new Vector(0, ChainData.CLIMB_SPEED);
        }
        else {
            self.velocity = new Vector(0, 0);
        }
    }
    checkJumpInputs(self) {
        const input = self.keyInputs();
        if (input.ArrowDown) {
            if (input.KeyZ) {
                self.state = new DefaultState();
            }
        }
        else {
            self.checkJumpInputs(true);
        }
    }
    checkChainEnd(self) {
        if (!self.hitbox.intersects(this.chain.climbRegion())) {
            self.state = new DefaultState();
        }
    }
    update(self) {
        self.uncrouch();
        this.snapToCenter(self);
        this.checkOnGround(self);
    }
    checkOnGround(self) {
        const onGround = !self.canMove("down");
        const input = self.keyInputs();
        if (onGround && !input.ArrowUp) {
            self.state = new DefaultState();
        }
    }
    snapToCenter(self) {
        const centerX = (this.chain.tilePosition.x + 1 / 2) * WorldData.TILE_SIZE;
        const targetX = GeomUtils.moveTowards(self.hitbox.center().x, centerX, ChainData.SNAP_SPEED);
        self.move(new Vector(targetX - self.hitbox.center().x, 0), {});
    }
    onCollision() { }
    render() { return []; }
}
class SmashPauseState {
    timeInState = 0;
    update(self) {
        self.velocity = new Vector(0, 0);
        this.timeInState++;
        if (this.timeInState > PlayerData.SMASH_DELAY) {
            self.state = new SmashAttackState(self.hitbox.center().y);
        }
    }
    checkInputs() { }
    onCollision() { }
    render() { return []; }
}
class SmashAttackState {
    startY;
    constructor(playerY) {
        this.startY = playerY;
    }
    update(self) {
        self.velocity = new Vector(0, PlayerData.SMASH_SPEED);
        this.checkDoubleJumpOrbs(self);
    }
    render(self) {
        return [new Renderable(c => this.display(c, self), "particle")];
    }
    static displayLine(canvasIO, position, height, opacity = PlayerData.SMASH_PARTICLE_OPACITY) {
        canvasIO.ctx.save();
        canvasIO.ctx.strokeStyle = PlayerData.SMASH_PARTICLE_COLOR;
        canvasIO.ctx.lineWidth = PlayerData.SMASH_PARTICLE_WIDTH;
        canvasIO.ctx.globalAlpha = opacity;
        canvasIO.strokeLine(position.x, position.y, position.x, position.y - height);
        canvasIO.ctx.restore();
    }
    display(canvasIO, self) {
        const center = self.hitbox.center();
        SmashAttackState.displayLine(canvasIO, center, center.y - this.startY);
    }
    checkInputs() { }
    checkRoll(self, collision) {
        const collider = collision.collidingObject(self);
        const left = self.keyDirection === "left";
        const slopeLeft = (!(collider instanceof Collideable) && collider.tile instanceof SlopeTile && collider.tile.normal === "up-left");
        const right = self.keyDirection === "right";
        const slopeRight = (!(collider instanceof Collideable) && collider.tile instanceof SlopeTile && collider.tile.normal === "up-right");
        if (collision.directionOf(self) === "down" && (left || right || slopeLeft || slopeRight)) {
            const direction = (left ? "left"
                : right ? "right"
                    : slopeLeft ? "left"
                        : "right");
            const sign = (direction === "right" ? 1 : -1);
            self.velocity = new Vector(sign * PlayerData.ROLL_SPEED, 0);
            self.state = new RollState();
        }
        else {
            self.state = new DefaultState();
        }
    }
    stunEnemy(collider) {
        if (EnemyUtils.isEnemy(collider)) {
            EnemyUtils.stun(collider);
        }
    }
    onCollision(self, collision) {
        this.checkRoll(self, collision);
        this.stunEnemy(collision.collidingObject(self));
        this.addParticle(self);
        self.addDustParticles();
    }
    addParticle(self) {
        const position = self.hitbox.center();
        const height = self.hitbox.center().y - this.startY;
        const particle = new Particle(position, new Vector(0, 0), {
            color: new RGB(0, 0, 0), // REFACTOR: this is unused so it shouldn't be required
            size: 1000,
            sizeDecay: 0,
            opacity: PlayerData.SMASH_PARTICLE_OPACITY,
            opacityDecay: PlayerData.SMASH_PARTICLE_OPACITY_DECAY,
            rotation: 0,
            shape: (canvasIO) => SmashAttackState.displayLine(canvasIO, new Vector(0, 0), height, particle.opacity),
        });
        self.world.particles.add(particle, self.world);
    }
    checkDoubleJumpOrbs(self) {
        const orbs = [...self.world.entities.possiblyIntersecting(self.hitbox)].filter(e => e instanceof DoubleJumpOrb && e.boundingBox().intersects(self.hitbox));
        if (orbs.length !== 0) {
            orbs[0].active = true;
            orbs[0].timeSinceActivated = 0;
            self.velocity.y = -DoubleJumpOrbData.VELOCITY;
            self.state = new DefaultState();
        }
    }
}
class RollState {
    timeInState = 0;
    update(self) {
        self.applyGravity();
        this.updateAngle(self);
        this.checkRollEnd(self);
        this.timeInState++;
    }
    updateAngle(self) {
        const sign = Math.sign(self.velocity.x);
        self.angleRad = sign * (this.timeInState / PlayerData.ROLL_DURATION) * (2 * Math.PI);
    }
    checkRollEnd(self) {
        if (this.timeInState >= PlayerData.ROLL_DURATION) {
            self.angleRad = 0;
            self.state = new DefaultState();
            self.velocity.x = MathUtils.constrain(self.velocity.x, -PlayerData.MAX_X_VELOCITY, PlayerData.MAX_X_VELOCITY);
        }
    }
    checkInputs(self) {
        const jumped = self.checkJumpInputs();
        if (jumped) {
            self.state = new DefaultState();
            self.angleRad = 0;
        }
    }
    onCollision() {
    }
    render() { return []; }
}
class Buffer {
    key;
    timeSincePress = Infinity;
    constructor(key) {
        this.key = key;
    }
    update(input) {
        this.timeSincePress++;
        if (input[this.key] && !InputUtils.pastKeys[this.key]) {
            this.timeSincePress = 0;
        }
    }
    isActive() {
        return this.timeSincePress < PlayerData.BUFFER_FRAMES;
    }
    reset() {
        this.timeSincePress = Infinity;
    }
}
class StoredVelocity {
    axis;
    amount = 0;
    position = 0;
    timeLeft = 0;
    constructor(axis) {
        this.axis = axis;
    }
    update(player) {
        if (this.amount === 0 || this.timeLeft <= 0) {
            return;
        }
        this.timeLeft--;
        if (this.shouldApply(player)) {
            this.apply(player);
        }
    }
    direction() {
        if (this.axis === "x") {
            return this.amount < 0 ? "left" : "right";
        }
        else {
            return this.amount < 0 ? "up" : "down";
        }
    }
    shouldApply(player) {
        const direction = this.direction();
        return (Math.sign(player.hitbox[this.axis] - this.position) !== -Math.sign(this.amount)
            && player.canMove(direction));
    }
    apply(player) {
        player.velocity[this.axis] = this.amount;
        this.amount = 0;
    }
    store(player) {
        if (player.velocity[this.axis] !== 0) {
            this.amount = player.velocity[this.axis];
            this.timeLeft = PlayerData.STORED_VELOCITY_FRAMES;
            this.position = player.hitbox[this.axis];
        }
    }
}
export class Player extends RectangularCollideable {
    keyInputs;
    velocity = new Vector(0, 0);
    dead = false;
    facing = "left";
    keyDirection = null;
    coyoteTime = 0;
    health = PlayerData.INITIAL_HEALTH;
    invulnerabilityTime = 0;
    squishFactor = 1;
    angleRad = 0;
    state = new DefaultState();
    storedVelocityX = new StoredVelocity("x");
    storedVelocityY = new StoredVelocity("y");
    forceMoveTime = -1;
    forceMoveDir = "left";
    leftBuffer = new Buffer("ArrowLeft");
    rightBuffer = new Buffer("ArrowRight");
    jumpBuffer = new Buffer("KeyZ");
    pickupBuffer = new Buffer("Space");
    throwBuffer1 = new Buffer("KeyX");
    throwBuffer2 = new Buffer("KeyC");
    equippedItems = [null, null];
    constructor(world, keyInputs) {
        super(Rectangle.fromDimensions(0, -WorldData.TILE_SIZE, PlayerData.HITBOX_WIDTH, PlayerData.HITBOX_HEIGHT), world);
        this.keyInputs = keyInputs;
    }
    render() {
        return [
            new Renderable(this.display.bind(this), "player"),
            new Renderable(this.displayGlowEffect.bind(this), "glow"),
            ...this.state.render(this),
        ];
    }
    display(canvasIO) {
        canvasIO.ctx.save();
        const center = this.hitbox.center();
        this.applyTransform(canvasIO, center);
        this.displayBody(canvasIO);
        this.displayFace(canvasIO);
        canvasIO.ctx.restore();
    }
    displayGlowEffect(canvasIO) {
        const center = this.hitbox.center();
        GraphicsUtils.glowCircle(center.x, center.y, PlayerData.GLOW_SIZE, PlayerData.GLOW_INTENSITY, canvasIO);
    }
    applyTransform(canvasIO, center = this.hitbox.center()) {
        canvasIO.ctx.translate(center.x, center.y);
        canvasIO.ctx.scale(this.squishFactor, 1 / this.squishFactor);
        canvasIO.ctx.rotate(this.angleRad);
        canvasIO.ctx.translate(-center.x, -center.y);
    }
    displayBody(canvasIO) {
        canvasIO.ctx.fillStyle = PlayerData.BODY_COLOR;
        const offset = MathUtils.constrain(-this.velocity.x, -PlayerData.MAX_BODY_SLANT, PlayerData.MAX_BODY_SLANT);
        const crouched = this.isCrouched();
        const y = crouched ? PlayerData.CROUCHED_BODY_Y : PlayerData.BODY_Y;
        const height = crouched ? PlayerData.CROUCHED_BODY_HEIGHT : PlayerData.BODY_HEIGHT;
        canvasIO.fillPoly(this.hitbox.left, this.hitbox.y + y, this.hitbox.left + offset, this.hitbox.y + y + height, this.hitbox.right + offset, this.hitbox.y + y + height, this.hitbox.right, this.hitbox.y + y);
    }
    displayFace(canvasIO) {
        const center = this.hitbox.center();
        canvasIO.ctx.fillStyle = PlayerData.BODY_COLOR;
        canvasIO.fillCircle(center.x, this.hitbox.y + PlayerData.HEAD_Y, PlayerData.HEAD_RADIUS);
        const faceRect = PlayerData.FACE.translate(new Vector(center.x, this.hitbox.y + PlayerData.HEAD_Y));
        const reflectedRect = (this.facing === "left") ? faceRect.reflectX(center.x) : faceRect;
        canvasIO.ctx.save();
        canvasIO.ctx.beginPath();
        canvasIO.circle(center.x, this.hitbox.y + PlayerData.HEAD_Y, PlayerData.HEAD_RADIUS);
        canvasIO.ctx.clip();
        canvasIO.ctx.fillStyle = PlayerData.FACE_COLOR;
        canvasIO.fillRect(reflectedRect);
        canvasIO.ctx.restore();
        canvasIO.ctx.fillStyle = PlayerData.EYE_COLOR;
        canvasIO.fillDiamond(center.x + (this.facing === "right" ? 1 : -1) * PlayerData.EYE_OFFSET.x, this.hitbox.y + PlayerData.EYE_OFFSET.y, PlayerData.EYE_RADIUS);
    }
    update() {
        if (Main.screen instanceof RoomEditor) {
            return;
        }
        this.updateBuffers();
        this.checkDirectionInputs();
        this.state.checkInputs(this);
        this.updateCrouching();
        this.state.update(this);
        this.updateCoyoteTime();
        this.coyoteTime--;
        this.forceMoveTime--;
        this.invulnerabilityTime--;
        this.squishFactor = GeomUtils.moveTowards(this.squishFactor, 1, PlayerData.SQUISH_RETURN_SPEED);
        this.storedVelocityX.update(this);
        this.storedVelocityY.update(this);
        this.move(new Vector(this.velocity.x, 0), {});
        this.move(new Vector(0, this.velocity.y), {});
    }
    applyGravity() {
        const input = this.keyInputs();
        this.velocity.y += input.KeyZ && this.velocity.y <= 0 ? PlayerData.GRAVITY_WHILE_JUMPING : PlayerData.GRAVITY;
    }
    updateCoyoteTime() {
        const onGround = this.onGround();
        if (onGround) {
            this.coyoteTime = PlayerData.COYOTE_FRAMES;
        }
    }
    updateCrouching() {
        if (this.velocity.y > 0) {
            this.uncrouch();
        }
    }
    onCollision(collision) {
        if (collision.movingObject === this) {
            const corrected = this.applyCornerCorrection(collision);
            if (Directions.isVertical(collision.direction)) {
                if (collision.directionOf(this) === "down" && this.velocity.y > PlayerData.GRAVITY) {
                    this.squishFactor = PlayerData.GROUND_SQUISH_AMOUNT;
                }
                if (!corrected) {
                    this.storedVelocityY.store(this);
                    this.velocity.y = 0;
                    this.state.onCollision(this, collision);
                }
            }
            else if (!corrected) {
                this.storedVelocityX.store(this);
                this.velocity.x = 0;
                this.state.onCollision(this, collision);
            }
        }
    }
    shouldCornerCorrect(collision) {
        const collider = collision.collidingObject(this);
        const isSlope = !(collider instanceof Collideable) && collider.tile instanceof SlopeTile;
        const direction = collision.directionOf(this);
        return direction !== "down" && !isSlope;
    }
    cornerCorrectionDirections(direction) {
        if (Directions.isHorizontal(direction)) {
            return ["up", "down"];
        }
        const result = [];
        const storedX = this.storedVelocityX.timeLeft > 0 ? this.storedVelocityX.amount : 0;
        if (this.velocity.x >= 0 && storedX >= 0) {
            result.push("right");
        }
        if (this.velocity.x <= 0 && storedX <= 0) {
            result.push("left");
        }
        return result;
    }
    applyCornerCorrection(collision) {
        if (!this.shouldCornerCorrect(collision)) {
            return false;
        }
        const direction = collision.directionOf(this);
        const originalHitbox = this.hitbox;
        const directions = this.cornerCorrectionDirections(direction);
        for (let amount = 1; amount < PlayerData.CORNER_CORRECTION_DIST; amount++) {
            for (const correctionDirection of directions) {
                this.hitbox = originalHitbox.translate(Vector.unit(correctionDirection).multiply(amount));
                const moved = this.translateIfUnobstructed(direction, _ => true);
                if (moved) {
                    return true;
                }
            }
        }
        this.hitbox = originalHitbox;
        return false;
    }
    updateBuffers() {
        const input = this.keyInputs();
        this.jumpBuffer.update(input);
        this.pickupBuffer.update(input);
        this.throwBuffer1.update(input);
        this.throwBuffer2.update(input);
        this.leftBuffer.update(input);
        this.rightBuffer.update(input);
    }
    checkDirectionInputs() {
        const input = this.keyInputs();
        if (input.ArrowLeft && (!input.ArrowRight || !InputUtils.pastKeys.ArrowLeft)) {
            this.keyDirection = "left";
        }
        if (input.ArrowRight && (!input.ArrowLeft || !InputUtils.pastKeys.ArrowRight)) {
            this.keyDirection = "right";
        }
        if (!input.ArrowLeft && !input.ArrowRight) {
            this.keyDirection = null;
        }
    }
    checkMoveInputs() {
        const keyDirection = (this.forceMoveTime > 0) ? this.forceMoveDir : this.keyDirection;
        if (keyDirection === "right" && !DevMode.freeCameraMode && this.velocity.x < PlayerData.MAX_X_VELOCITY) {
            this.velocity.x = GeomUtils.moveTowards(this.velocity.x, PlayerData.MAX_X_VELOCITY, PlayerData.HORIZONTAL_ACCELERATION);
            this.facing = "right";
        }
        if (keyDirection === "left" && !DevMode.freeCameraMode && this.velocity.x > -PlayerData.MAX_X_VELOCITY) {
            this.velocity.x = GeomUtils.moveTowards(this.velocity.x, -PlayerData.MAX_X_VELOCITY, PlayerData.HORIZONTAL_ACCELERATION);
            this.facing = "left";
        }
    }
    checkFriction() {
        const keyDirection = (this.forceMoveTime > 0) ? this.forceMoveDir : this.keyDirection;
        if (keyDirection === null) {
            this.velocity.x *= PlayerData.NOKEY_FRICTION_X;
        }
        else if ((keyDirection === "left" && (this.velocity.x > 0 || this.velocity.x < -PlayerData.MAX_X_VELOCITY)) ||
            (keyDirection === "right" && (this.velocity.x < 0 || this.velocity.x > PlayerData.MAX_X_VELOCITY))) {
            this.velocity.x = GeomUtils.moveTowards(this.velocity.x, 0, PlayerData.OVERLIMIT_FRICTION_X);
        }
        if (this.onGround() && this.isCrouched()) {
            this.velocity.x *= PlayerData.CROUCHED_FRICTION;
        }
    }
    isNearWall(direction) {
        const originalHitbox = this.hitbox.copy();
        for (let distance = 0; distance < PlayerData.WALL_JUMP_WALL_DIST; distance++) {
            this.translateIfUnobstructed(direction, e => e !== this);
            if (!this.canMove(direction)) {
                this.hitbox = originalHitbox;
                return true;
            }
        }
        this.hitbox = originalHitbox;
        return false;
    }
    checkJumpInputs(allowMidairJump = false) {
        const wallLeft = this.isNearWall("left");
        const wallRight = this.isNearWall("right");
        const shouldJump = (this.jumpBuffer.isActive()
            && (this.coyoteTime > 0 || allowMidairJump || wallLeft || wallRight)
            && (!this.keyInputs()["ArrowDown"] || this.onGround()));
        if (shouldJump) {
            this.jumpBuffer.reset();
            if (this.coyoteTime <= 0 && !allowMidairJump) {
                this.wallJump(wallLeft ? "left" : "right");
            }
            else {
                this.jump();
            }
            return true;
        }
        return false;
    }
    checkThrowInputs() {
        if (this.throwBuffer1.isActive()) {
            const used = this.equippedItems[0]?.use(this.world);
            if (used) {
                this.throwBuffer1.reset();
                this.equippedItems[0] = null;
            }
        }
        if (this.throwBuffer2.isActive()) {
            const used = this.equippedItems[1]?.use(this.world);
            if (used) {
                this.throwBuffer2.reset();
                this.equippedItems[1] = null;
            }
        }
    }
    checkCrouchInputs() {
        const input = this.keyInputs();
        if (input.ArrowDown && this.onGround()) {
            this.crouch();
        }
        if (!input.ArrowDown && this.onGround()) {
            this.uncrouch();
        }
    }
    checkPickUpInputs() {
        if (this.pickupBuffer.isActive()) {
            const collected = this.collectNearestItem();
            if (collected) {
                this.pickupBuffer.reset();
            }
        }
    }
    checkClimbStartInputs() {
        const input = this.keyInputs();
        const up = input.ArrowUp;
        const down = (input.ArrowDown && !this.onGround());
        if (up || down) {
            const chain = ([...this.world.entities.possiblyIntersecting(this.hitbox)]
                .find(e => e instanceof Chain && e.climbRegion().intersects(this.hitbox)));
            const shouldClimb = chain && (!chain.isClimbed
                || (up && !InputUtils.pastKeys.ArrowUp)
                || (down && !InputUtils.pastKeys.ArrowDown));
            if (shouldClimb) {
                this.state = new ClimbingState(chain);
                chain.isClimbed = true;
            }
        }
    }
    checkSmashAttackInputs() {
        if (this.jumpBuffer.isActive() && this.keyInputs()["ArrowDown"] && !this.onGround()) {
            this.state = new SmashPauseState();
        }
    }
    onGround() {
        return !this.canMove("down");
    }
    damage() {
        if (this.invulnerabilityTime < 0) {
            this.health--;
            if (this.world.screen instanceof WorldScreen) {
                this.world.screen.visualEffects.effectsList.add(new ScreenFade(PlayerData.DAMAGE_FLASH_TIME, PlayerData.DAMAGE_FLASH_OPACITY, 0, PlayerData.DAMAGE_FLASH_COLOR, "damage-flash"));
            }
            if (this.health <= 0 && !this.dead) {
                this.destroy();
            }
            this.invulnerabilityTime = PlayerData.INVULNERABIlITY_TIME;
        }
    }
    destroy() {
        DeathScreen.show(this.world);
        this.dead = true;
        this.world.entities.delete(this);
    }
    jump() {
        this.velocity.y = -PlayerData.JUMP_VELOCITY;
        this.coyoteTime = -1;
        this.squishFactor = PlayerData.JUMP_SQUISH_AMOUNT;
        this.state = new DefaultState();
        this.resetVelocityToDirection();
        if (this.keyDirection !== null) {
            this.velocity = this.velocity.add(Vector.unit(this.keyDirection).multiply(PlayerData.JUMP_X_VELOCITY));
        }
        this.addDustParticles();
    }
    wallJump(wallDirection) {
        this.velocity = new Vector(PlayerData.WALL_JUMP_X_VELOCITY * (wallDirection === "left" ? 1 : -1), -PlayerData.JUMP_VELOCITY);
        this.squishFactor = PlayerData.JUMP_SQUISH_AMOUNT;
        this.state = new DefaultState();
        this.addDustParticles();
        this.forceMoveDir = Directions.opposite[wallDirection];
        this.forceMoveTime = PlayerData.WALL_JUMP_FORCEMOVE_TIME;
    }
    resetVelocityToDirection() {
        if (this.keyDirection === "left") {
            this.velocity.x = Math.min(this.velocity.x, -PlayerData.REVERSE_JUMP_X_VELOCITY);
        }
        else if (this.keyDirection === "right") {
            this.velocity.x = Math.max(this.velocity.x, PlayerData.REVERSE_JUMP_X_VELOCITY);
        }
    }
    addDustParticles() {
        const hitboxBottom = this.hitbox.edgeCenter("down");
        for (let i = 0; i < PlayerData.JUMP_PARTICLES.AMOUNT; i++) {
            const position = new Vector(hitboxBottom.x + RandomUtils.random(-PlayerData.JUMP_PARTICLES.SPAWN_RECT_WIDTH / 2, PlayerData.JUMP_PARTICLES.SPAWN_RECT_WIDTH / 2), hitboxBottom.y);
            const particle = new Particle(position, RandomUtils.randomInCircle(0, 0, PlayerData.JUMP_PARTICLES.MAX_SPEED), PlayerData.JUMP_PARTICLES.SETTINGS);
            this.world.particles.add(particle, this.world);
        }
    }
    crouch() {
        this.hitbox = this.hitbox.extend("up", PlayerData.CROUCHED_HITBOX_HEIGHT - this.hitbox.height);
    }
    uncrouch() {
        const newHitbox = this.hitbox.extend("up", PlayerData.HITBOX_HEIGHT - this.hitbox.height);
        if (!this.world.isInSolid(newHitbox, o => o !== this)) {
            this.hitbox = newHitbox;
        }
    }
    isCrouched() {
        return this.hitbox.height === PlayerData.CROUCHED_HITBOX_HEIGHT;
    }
    itemThrowVelocity() {
        const input = this.keyInputs();
        if (input.ArrowDown) {
            return ItemData.DOWN_THROW_VELOCITY.clone();
        }
        return (this.facing === "left") ? ItemData.THROW_VELOCITY.reflectX() : ItemData.THROW_VELOCITY.clone();
    }
    throwDirection() {
        const input = this.keyInputs();
        if (input.ArrowDown) {
            return "down";
        }
        return this.facing;
    }
    attemptThrow(item, itemCenter) {
        const throwStart = new Vector(itemCenter.x - item.hitbox.width / 2, itemCenter.y - item.hitbox.height / 2);
        if (!this.world.isInSolid(item.hitbox.translate(throwStart))) {
            item.translate(throwStart);
            item.velocity = this.itemThrowVelocity();
            this.world.entities.add(item);
            return true;
        }
        return false;
    }
    throw(item) {
        const direction = this.throwDirection();
        const size = (direction === "down" ? item.hitbox.height : item.hitbox.width);
        const throwStartCenter = (this.hitbox.edgeCenter(direction).add(Vector.unit(direction)
            .multiply(ItemData.THROW_OFFSET + size / 2)
            .add(0, Directions.isHorizontal(direction) ? ItemData.THROW_OFFSET_Y : 0)));
        const hitbox = Rectangle.fromCenter(throwStartCenter.x, throwStartCenter.y, item.hitbox.width, item.hitbox.height);
        const maxDists = (Directions.isHorizontal(direction)
            ? {
                "clockwise": this.world.rectIntersectionDistance(hitbox, Directions.rotateClockwise[direction], ItemData.THROW_CORRECTION, () => true),
                "counterclockwise": this.world.rectIntersectionDistance(hitbox, Directions.rotateClockwise[direction], ItemData.THROW_CORRECTION, () => true),
            }
            : {
                "clockwise": ItemData.THROW_CORRECTION,
                "counterclockwise": ItemData.THROW_CORRECTION,
            });
        for (let correctionAmount = 0; correctionAmount < ItemData.THROW_CORRECTION; correctionAmount++) {
            for (const angularDirection of ["clockwise", "counterclockwise"]) {
                if (correctionAmount < maxDists[angularDirection]) {
                    const correctionDirection = Directions.rotate[angularDirection][direction];
                    const threw = this.attemptThrow(item, throwStartCenter.add(Vector.unit(correctionDirection).multiply(correctionAmount)));
                    if (threw) {
                        if (Directions.isHorizontal(direction)) {
                            const opposite = Directions.opposite[direction];
                            this.velocity = this.velocity.add(Vector.unit(opposite).multiply(ItemData.THROW_RECOIL));
                        }
                        return true;
                    }
                }
            }
        }
        return false;
    }
    collectNearestItem() {
        const rect = this.hitbox.extend("all", ItemData.PICKUP_DISTANCE);
        const allItems = [...this.world.entities.collideablesIntersecting(rect)].filter(i => i instanceof ThrowableTileEntity);
        if (allItems.length !== 0) {
            const closest = ArrayUtils.minValue(allItems, item => item.hitbox.distanceToRect(this.hitbox));
            const collected = this.collect(closest, this.world);
            return collected;
        }
        return false;
    }
    collect(itemEntity, world) {
        const firstEmptySlot = this.equippedItems.indexOf(null);
        if (firstEmptySlot !== -1) {
            this.equippedItems[firstEmptySlot] = itemEntity.getItem();
            for (const modifier of this.equippedItems[firstEmptySlot].modifiers) {
                modifier.reset();
            }
            world.entities.delete(itemEntity);
            return true;
        }
        return false;
    }
}
//# sourceMappingURL=Player.mjs.map