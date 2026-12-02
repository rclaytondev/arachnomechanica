import { Directions } from "../../utils-ts/modules/geometry/Direction.mjs";
import { Vector } from "../../utils-ts/modules/geometry/Vector.mjs";
import { WorldData } from "../constants/GameData.mjs";
import { Renderable } from "../game-engine/world/Renderer.mjs";
import { BasicTile } from "./BasicTile.mjs";
import { SlopeTile } from "./SlopeTile.mjs";
export class TowerTile extends BasicTile {
    static TOWER_TILE = new TowerTile();
    constructor() {
        super();
    }
    render(position, originalTiles, tilePanels) {
        return [
            new Renderable(c => this.display(c, position), "tile"),
            new Renderable(c => this.displayPanels(position, c, originalTiles, tilePanels), "tile-panel"),
            new Renderable(c => this.displayAccent(position, c, originalTiles), "tile-accent"),
        ];
    }
    displayPanels(position, canvasIO, tiles, tilePanels) {
        if (tilePanels.isSingleton(position)) {
            TowerTile.displaySingletonPanel(position, canvasIO);
        }
        TowerTile.displayTileAccent(position, canvasIO, tiles, tilePanels);
    }
    displayAccent(position, canvasIO, tiles) {
        TowerTile.displayTileAccent(position, canvasIO, tiles, null);
    }
    display(canvasIO, position) {
        canvasIO.ctx.fillStyle = WorldData.TILE_COLORS["tower"];
        canvasIO.ctx.beginPath();
        this.addToPath(position, canvasIO);
        canvasIO.ctx.fill();
    }
    static displaySlopedAccent(position, canvasIO, normal, tiles, tilePanels) {
        const inwardNormal = Vector.gridUnit(Directions.opposite[normal]);
        const tangent = inwardNormal.rotate(90);
        const center = position.add(1 / 2, 1 / 2).multiply(WorldData.TILE_SIZE);
        const [adjacentDirection1, perpendicularDirection1] = {
            "up-right": ["left", "up"],
            "up-left": ["down", "left"],
            "down-right": ["up", "right"],
            "down-left": ["right", "down"],
        }[normal];
        const distance1 = this.getSlopeAccentLength(position, adjacentDirection1, perpendicularDirection1, tiles, tilePanels);
        const [adjacentDirection2, perpendicularDirection2] = {
            "up-right": ["down", "right"],
            "up-left": ["right", "up"],
            "down-right": ["left", "down"],
            "down-left": ["up", "left"],
        }[normal];
        const distance2 = this.getSlopeAccentLength(position, adjacentDirection2, perpendicularDirection2, tiles, tilePanels);
        const endpoint1 = center.add(inwardNormal.multiply(WorldData.TILE_ACCENT_INSET / Math.SQRT2)).add(tangent.normalize().multiply(distance1));
        const endpoint2 = center.add(inwardNormal.multiply(WorldData.TILE_ACCENT_INSET / Math.SQRT2)).subtract(tangent.normalize().multiply(distance2));
        canvasIO.ctx.strokeStyle = WorldData.TILE_ACCENT_COLOR;
        canvasIO.ctx.lineWidth = WorldData.TILE_ACCENT_THICKNESS;
        canvasIO.ctx.lineCap = "round";
        canvasIO.strokeLine(endpoint1.x, endpoint1.y, endpoint2.x, endpoint2.y);
        const directions = TowerTile.slopeEdges(normal);
        for (const [edge, direction] of [directions, [...directions].reverse()]) {
            const edgeCenter = center.add(Vector.unit(edge).multiply(WorldData.TILE_ACCENT_RADIUS));
            const adjacentTile = tiles.get(position.add(Vector.unit(edge)));
            const edgeIsSolid = TowerTile.isEdgeBasicSolid(adjacentTile, Directions.opposite[edge]);
            if ((tilePanels !== null && tilePanels.isConnected(position, edge)) || (tilePanels === null && edgeIsSolid)) {
                continue;
            }
            canvasIO.ctx.strokeStyle = tilePanels !== null && edgeIsSolid
                ? WorldData.TILE_PANEL_COLOR.toString()
                : WorldData.TILE_ACCENT_COLOR;
            const vertex1 = edgeCenter.add(Vector.unit(direction).multiply(-(WorldData.TILE_SIZE / 2 - WorldData.TILE_ACCENT_INSET * (1 + Math.SQRT2))));
            const vertex2 = edgeCenter.add(Vector.unit(direction).multiply(TowerTile.getAccentLength(position, edge, direction, tiles, tilePanels)));
            canvasIO.strokeLine(vertex1.x, vertex1.y, vertex2.x, vertex2.y);
        }
    }
    static getSlopeAccentLength(position, adjacentDirection, perpendicularDirection, tiles, tilePanels) {
        const angle = TowerTile.angle(position, adjacentDirection, perpendicularDirection, false, tiles, tilePanels);
        const defaultLength = WorldData.TILE_SIZE / Math.SQRT2 + WorldData.TILE_ACCENT_INSET * (1 + Math.SQRT2);
        return {
            0: WorldData.TILE_SIZE / Math.SQRT2 - WorldData.TILE_ACCENT_INSET * (1 + Math.SQRT2),
            45: WorldData.TILE_SIZE / Math.SQRT2 - WorldData.TILE_ACCENT_INSET,
            90: WorldData.TILE_SIZE / Math.SQRT2 - WorldData.TILE_ACCENT_INSET / 2,
            135: WorldData.TILE_SIZE * Math.SQRT2 / 2,
            180: WorldData.TILE_SIZE / Math.SQRT2 + WorldData.TILE_ACCENT_INSET * (Math.SQRT2 - 1),
            225: WorldData.TILE_SIZE / Math.SQRT2 + WorldData.TILE_ACCENT_INSET,
        }[angle] ?? defaultLength;
    }
    static getAccentLength(position, side, direction, tiles, tilePanels) {
        const angle = TowerTile.angle(position, direction, side, false, tiles, tilePanels);
        const defaultLength = WorldData.TILE_SIZE / 2 + WorldData.TILE_ACCENT_INSET * (Math.SQRT2 + 1);
        return {
            0: WorldData.TILE_ACCENT_RADIUS,
            45: WorldData.TILE_SIZE / 2 - WorldData.TILE_ACCENT_INSET * (Math.SQRT2 - 1),
            90: WorldData.TILE_SIZE / 2,
            135: WorldData.TILE_SIZE / 2 + WorldData.TILE_ACCENT_INSET * (Math.SQRT2 - 1),
            180: WorldData.TILE_SIZE / 2 + WorldData.TILE_ACCENT_INSET,
        }[angle] ?? defaultLength;
    }
    static displayTileAccent(position, canvasIO, tiles, tilePanels) {
        canvasIO.ctx.lineWidth = WorldData.TILE_ACCENT_THICKNESS;
        canvasIO.ctx.lineCap = "butt";
        const center = position.multiply(WorldData.TILE_SIZE).add(WorldData.TILE_SIZE / 2, WorldData.TILE_SIZE / 2);
        for (const side of Directions.DIRECTIONS) {
            const adjacentTile = tiles.get(position.add(Vector.unit(side)));
            const edgeIsSolid = TowerTile.isEdgeBasicSolid(adjacentTile, Directions.opposite[side]);
            if ((tilePanels !== null && tilePanels.isConnected(position, side)) || (tilePanels === null && edgeIsSolid)) {
                continue;
            }
            canvasIO.ctx.strokeStyle = tilePanels !== null && edgeIsSolid
                ? WorldData.TILE_PANEL_COLOR.toString()
                : WorldData.TILE_ACCENT_COLOR;
            const edgeCenter = center.add(Vector.unit(side).multiply(WorldData.TILE_ACCENT_RADIUS));
            for (const direction of [Directions.rotateClockwise[side], Directions.rotateCounterclockwise[side]]) {
                const length = this.getAccentLength(position, side, direction, tiles, tilePanels);
                canvasIO.strokeLine(edgeCenter.x, edgeCenter.y, edgeCenter.x + Vector.unit(direction).x * length, edgeCenter.y + Vector.unit(direction).y * length);
            }
        }
    }
    static displaySingletonPanel(position, canvasIO) {
        const left = position.x * WorldData.TILE_SIZE + WorldData.TILE_ACCENT_INSET;
        const top = position.y * WorldData.TILE_SIZE + WorldData.TILE_ACCENT_INSET;
        const panelSize = WorldData.TILE_SIZE - 2 * WorldData.TILE_ACCENT_INSET;
        const centerX = left + panelSize / 2;
        const centerY = top + panelSize / 2;
        const innerHalfSize = panelSize * WorldData.TILE_PANEL_INNER_SIZE / 2;
        canvasIO.ctx.strokeStyle = WorldData.TILE_PANEL_COLOR.toString();
        canvasIO.ctx.lineWidth = WorldData.TILE_PANEL_THICKNESS;
        canvasIO.strokePoly(left, top, left + panelSize, top, left + panelSize, top + panelSize, left, top + panelSize);
        canvasIO.strokePoly(centerX - innerHalfSize, centerY - innerHalfSize, centerX + innerHalfSize, centerY - innerHalfSize, centerX + innerHalfSize, centerY + innerHalfSize, centerX - innerHalfSize, centerY + innerHalfSize);
        canvasIO.strokeLine(centerX, top, centerX, centerY - innerHalfSize);
        canvasIO.strokeLine(centerX, centerY + innerHalfSize, centerX, top + panelSize);
        canvasIO.strokeLine(left, centerY, centerX - innerHalfSize, centerY);
        canvasIO.strokeLine(centerX + innerHalfSize, centerY, left + panelSize, centerY);
    }
    static slopeEdges(normal) {
        return {
            "up-right": ["left", "down"],
            "up-left": ["right", "down"],
            "down-right": ["left", "up"],
            "down-left": ["right", "up"],
        }[normal];
    }
    static isEdgeBasicSolid(tile, direction) {
        if (tile instanceof SlopeTile) {
            const edges = TowerTile.slopeEdges(tile.normal);
            return edges.includes(direction);
        }
        return tile instanceof BasicTile;
    }
    static isEdgeBasicSolidInBlock(tile, position, direction, tilePanels) {
        return (tilePanels === null || tilePanels.isConnected(position, direction))
            && TowerTile.isEdgeBasicSolid(tile, direction);
    }
    static angle(position, adjacentDirection, perpendicularDirection, empty, tiles, tilePanels) {
        /* Returns the angle before encountering a solid/empty, when first moving in `adjacentDirection` and then in `perpendicularDirection` and then in a circle after that. */
        const adjacentPosition = position.add(Vector.unit(adjacentDirection));
        const diagonalPosition = adjacentPosition.add(Vector.unit(perpendicularDirection));
        const perpendicularPosition = position.add(Vector.unit(perpendicularDirection));
        const tile = tiles.get(position);
        const adjacent = tiles.get(adjacentPosition);
        const diagonal = tiles.get(diagonalPosition);
        const perpendicular = tiles.get(perpendicularPosition);
        if (TowerTile.isEdgeBasicSolidInBlock(adjacent, adjacentPosition, Directions.opposite[adjacentDirection], tilePanels) === empty) {
            return 0;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(adjacent, adjacentPosition, perpendicularDirection, tilePanels) === empty && adjacent instanceof SlopeTile) {
            return 45;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(diagonal, diagonalPosition, Directions.opposite[perpendicularDirection], tilePanels) === empty) {
            return 90;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(diagonal, diagonalPosition, Directions.opposite[adjacentDirection], tilePanels) === empty && diagonal instanceof SlopeTile) {
            return 135;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(perpendicular, perpendicularPosition, adjacentDirection, tilePanels) === empty) {
            return 180;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(perpendicular, perpendicularPosition, Directions.opposite[perpendicularDirection], tilePanels) === empty && perpendicular instanceof SlopeTile) {
            return 225;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(tile, position, perpendicularDirection, tilePanels) === empty) {
            return 270;
        }
        if (TowerTile.isEdgeBasicSolidInBlock(tile, position, adjacentDirection, tilePanels) === empty && tile instanceof SlopeTile) {
            return 315;
        }
        return 360;
    }
}
//# sourceMappingURL=TowerTile.mjs.map