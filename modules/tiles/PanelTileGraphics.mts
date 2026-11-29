import { CanvasIO } from "../../utils-ts/modules/CanvasIO.mjs";
import { Diagonal, Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../constants/GameData.mjs";

export class PanelTileGraphics {
	static displayPanelLines(position: Vector, canvasIO: CanvasIO, clipTile: () => void, normal?: Diagonal) {
		const left = position.x * WorldData.TILE_SIZE + WorldData.TILE_ACCENT_INSET;
		const top = position.y * WorldData.TILE_SIZE + WorldData.TILE_ACCENT_INSET;
		const panelSize = WorldData.TILE_SIZE - 2 * WorldData.TILE_ACCENT_INSET;
		const centerX = left + panelSize / 2;
		const centerY = top + panelSize / 2;
		const innerHalfSize = panelSize * WorldData.TILE_PANEL_INNER_SIZE / 2;

		canvasIO.ctx.save();
		canvasIO.ctx.strokeStyle = WorldData.TILE_PANEL_COLOR.toString();
		canvasIO.ctx.lineWidth = WorldData.TILE_PANEL_THICKNESS;
		clipTile();
		canvasIO.strokePoly(left, top, left + panelSize, top, left + panelSize, top + panelSize, left, top + panelSize);
		canvasIO.strokePoly(
			centerX - innerHalfSize, centerY - innerHalfSize,
			centerX + innerHalfSize, centerY - innerHalfSize,
			centerX + innerHalfSize, centerY + innerHalfSize,
			centerX - innerHalfSize, centerY + innerHalfSize,
		);
		canvasIO.strokeLine(centerX, top, centerX, centerY - innerHalfSize);
		canvasIO.strokeLine(centerX, centerY + innerHalfSize, centerX, top + panelSize);
		canvasIO.strokeLine(left, centerY, centerX - innerHalfSize, centerY);
		canvasIO.strokeLine(centerX + innerHalfSize, centerY, left + panelSize, centerY);

		if(normal !== undefined) {
			const center = position.add(1/2, 1/2).multiply(WorldData.TILE_SIZE);
			const inwardNormal = Vector.gridUnit(Directions.opposite[normal]);
			const tangent = inwardNormal.rotate(90);
			const diagonalCenter = center.add(inwardNormal.multiply(WorldData.TILE_ACCENT_INSET / Math.SQRT2));
			const diagonalStart = diagonalCenter.subtract(tangent.multiply(WorldData.TILE_SIZE));
			const diagonalEnd = diagonalCenter.add(tangent.multiply(WorldData.TILE_SIZE));

			canvasIO.clipRect(left, top, panelSize, panelSize);
			canvasIO.strokeLine(diagonalStart.x, diagonalStart.y, diagonalEnd.x, diagonalEnd.y);
		}

		canvasIO.ctx.restore();
	}
}
