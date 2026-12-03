import { assert } from "chai";
import { Rectangle } from "../../../utils-ts/modules/geometry/Rectangle.mjs";
import { Vector } from "../../../utils-ts/modules/geometry/Vector.mjs";
import { GeomUtils } from "../../game-utilities/GeomUtils.mjs";

describe("GeomUtils.rectIntersectionDistance", () => {
	const rect = Rectangle.fromDimensions(0, 0, 10, 10);

	it("returns the horizontal gap to an ahead target in an overlapping row", () => {
		const target = Rectangle.fromDimensions(20, 5, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, false), 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, true), 10);
	});
	it("returns zero when horizontally intersecting a target in an overlapping row", () => {
		const target = Rectangle.fromDimensions(8, 5, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, false), 0);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, true), 0);
	});
	it("returns Infinity for a target behind in an overlapping row", () => {
		const target = Rectangle.fromDimensions(-20, 0, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, false), Infinity);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, true), Infinity);
	});
	it("returns the horizontal gap or Infinity for a rectangle horizontally ahead whose y-components barely overlap", () => {
		const target = Rectangle.fromDimensions(20, 10, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, false), 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "right", target, true), Infinity);
	});

	it("returns the vertical gap to an ahead target in the same column", () => {
		const target = Rectangle.fromDimensions(5, 20, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, false), 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, true), 10);
	});
	it("returns zero when vertically intersecting a target in the same column", () => {
		const target = Rectangle.fromDimensions(5, 8, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, false), 0);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, true), 0);
	});
	it("returns Infinity for a target behind in the same column", () => {
		const target = Rectangle.fromDimensions(5, -20, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, false), Infinity);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, true), Infinity);
	});
	it("returns the vertical gap or Infinity for a rectangle vertically ahead whose x-components barely overlap", () => {
		const target = Rectangle.fromDimensions(10, 20, 10, 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, false), 10);
		assert.equal(GeomUtils.rectIntersectionDistance(rect, "down", target, true), Infinity);
	});
});

describe("GeomUtils.gridSquaresOnRay", () => {
	it("returns the list of grid squares that intersect a given ray, up to a distance that is a given multiple of the ray direction vector's length", () => {
		const start = new Vector(1/2, 1/2);
		const direction = new Vector(2, 1);
		const squarePositions = GeomUtils.gridSquaresOnRay(start, direction, 1, 1);
		assert.sameDeepMembers(squarePositions, [
			new Vector(0, 0),
			new Vector(1, 0),
			new Vector(1, 1),
			new Vector(2, 1),
		]);
	});
	it("includes all neighboring squares when the ray hits a corner exactly", () => {
		const start = new Vector(1/2, 1/2);
		const direction = new Vector(1, 1);
		const squarePositions = GeomUtils.gridSquaresOnRay(start, direction, 2, 1);
		assert.sameDeepMembers(squarePositions, [
			new Vector(0, 0),
			new Vector(1, 0),
			new Vector(0, 1),
			new Vector(1, 1),
			new Vector(2, 1),
			new Vector(1, 2),
			new Vector(2, 2),
		]);
	});
	it("does not loop forever on an input that causes floating point errors (regression test)", () => {
		const start = new Vector(36.503174497307405, -37.77631829820087);
		const direction = new Vector(-18.383174497307404, 49.93631829820087);
		GeomUtils.gridSquaresOnRay(start, direction, 0.9919897979340137, 1);
	});
});
