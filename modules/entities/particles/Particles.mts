import { MathUtils } from "../../../utils-ts/modules/math/MathUtils.mjs";
import { PlayerData, WorldData } from "../../constants/GameData.mjs";
import { Renderer } from "../../game-engine/world/Renderer.mjs";
import { World } from "../../game-engine/world/World.mjs";
import { Particle } from "./Particle.mjs";

export class Particles {
	private particlesList: Particle[] = [];

	render(renderer: Renderer) {
		for(const particle of this.particlesList) {
			for(const renderable of particle.render()){
				renderer.renderables.push(renderable);
			}
		}
	}

	shouldAdd(particle: Particle, world: World) {
		if(!world.screen) { return true; }
		const distanceX = MathUtils.dist(particle.position.x, world.screen.camera.position.x);
		const distanceY = MathUtils.dist(particle.position.y, world.screen.camera.position.y);
		const width = world.screen.camera.width();
		const height = world.screen.camera.width();
		return (
			distanceX < width / 2 + PlayerData.MAX_X_VELOCITY * particle.lifetime()
			&& distanceY < height / 2 + WorldData.PARTICLE_RENDER_DISTANCE_Y * particle.lifetime()
		);
	}
	add(particle: Particle, world: World) {
		if(this.shouldAdd(particle, world)) {
			this.particlesList.push(particle);
		}
	}

	update() {
		for(const particle of this.particlesList) {
			particle.update();
		}
		this.particlesList = this.particlesList.filter(p => !p.isDead());
	}
}
