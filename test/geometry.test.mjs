import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const G = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("distance and midpoint", () => {
  close(G.distance(0, 0, 3, 4), 5, 1e-12, "3-4-5");
  close(G.distance(1, 1, 1, 1), 0, 1e-12, "a point to itself");
  assert.deepEqual(G.midpoint(0, 0, 4, 6), { x: 2, y: 3 });
  assert.deepEqual(G.midpoint(-2, 5, 2, -5), { x: 0, y: 0 });
});

test("slope and inclination", () => {
  close(G.slope(0, 0, 2, 4), 2, 1e-12, "slope 2");
  assert.equal(G.slope(0, 0, 0, 5), null, "a vertical line has no slope");
  close(G.inclinationDeg(1), 45, 1e-12, "slope 1 is 45 degrees");
  close(G.inclinationDeg(-1), 135, 1e-12, "negative slope gives an obtuse inclination");
  close(G.inclinationDeg(null), 90, 1e-12, "vertical is 90");
});

test("the line through two points, and the vertical case", () => {
  const l = G.lineThrough(0, 1, 2, 5);
  close(l.m, 2, 1e-12, "slope");
  close(l.b, 1, 1e-12, "intercept");
  assert.equal(l.vertical, false);
  assert.equal(l.eq, "y = 2x + 1");
  const v = G.lineThrough(3, 1, 3, 9);
  assert.equal(v.vertical, true);
  assert.equal(v.eq, "x = 3");
});

test("parallel and perpendicular through a point", () => {
  const par = G.parallelThrough(2, 1, 3);
  close(par.b, 1, 1e-12, "parallel keeps the slope, passes through (1,3)");
  assert.equal(par.eq, "y = 2x + 1");
  const perp = G.perpendicularThrough(2, 1, 3);
  close(perp.m, -0.5, 1e-12, "perpendicular slope");
  close(perp.b, 3.5, 1e-12, "intercept");
  const perpVertical = G.perpendicularThrough(0, 4, 2);
  assert.equal(perpVertical.vertical, true, "perpendicular to a horizontal line is vertical");
});

test("angle between two lines", () => {
  close(G.angleBetween(0, 1), 45, 1e-9, "slopes 0 and 1");
  close(G.angleBetween(1, -1), 90, 1e-9, "perpendicular slopes");
  close(G.angleBetween(2, 2), 0, 1e-9, "parallel lines");
  close(G.angleBetween(null, 0), 90, 1e-9, "vertical against horizontal");
});

test("distance from a point to a line, and the foot of the perpendicular", () => {
  close(G.distancePointLine(1, -1, 0, 3, 2), Math.abs(3 - 2) / Math.SQRT2, 1e-12, "x - y = 0");
  close(G.distancePointLine(0, 1, -5, 0, 0), 5, 1e-12, "y = 5 from the origin");
  const foot = G.footPerpendicular(1, -1, 0, 3, 2);
  close(foot.x, 2.5, 1e-12, "foot x");
  close(foot.y, 2.5, 1e-12, "foot y");
  close(foot.x - foot.y, 0, 1e-12, "the foot lies on x = y");
  assert.equal(G.distancePointLine(0, 0, 1, 0, 0), null, "a degenerate line is refused");
});

test("a circle from its general equation and from three points", () => {
  const c = G.circleFromGeneral(-2, -4, 1);
  assert.equal(c.ok, true);
  close(c.cx, 1, 1e-12, "centre x");
  close(c.cy, 2, 1e-12, "centre y");
  close(c.r, 2, 1e-12, "radius");
  assert.equal(G.circleFromGeneral(0, 0, 10).ok, false, "no real circle");

  const three = G.circleFrom3Points({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 });
  assert.equal(three.ok, true);
  close(three.cx, 2, 1e-9, "centre x");
  close(three.cy, 1.5, 1e-9, "centre y");
  close(three.r, 2.5, 1e-9, "circumradius of a 3-4-5 right triangle");
  assert.equal(G.circleFrom3Points({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }).ok, false, "collinear points");
});

test("line and circle intersections: two, one and none", () => {
  const two = G.lineCircleIntersect(0, 1, 0, 0, 0, 1);
  assert.equal(two.count, 2, "the x axis crosses the unit circle twice");
  for (const p of two.points) close(Math.hypot(p.x, p.y), 1, 1e-12, "each point is on the circle");
  const one = G.lineCircleIntersect(0, 1, -1, 0, 0, 1);
  assert.equal(one.count, 1, "the tangent touches once");
  close(one.points[0].x, 0, 1e-12, "tangent point x");
  close(one.points[0].y, 1, 1e-12, "tangent point y");
  const none = G.lineCircleIntersect(0, 1, -5, 0, 0, 1);
  assert.equal(none.count, 0, "a line outside misses");
});

test("triangles: area, centroid and collinearity", () => {
  const a = { x: 0, y: 0 }, b = { x: 4, y: 0 }, c = { x: 0, y: 3 };
  close(G.triangleArea(a, b, c), 6, 1e-12, "area of a 3-4-5 triangle");
  assert.deepEqual(G.centroid(a, b, c), { x: 4 / 3, y: 1 });
  assert.equal(G.collinear(a, b, c), false);
  assert.equal(G.collinear({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }), true);
});

test("the section formula, internal and external", () => {
  const internal = G.sectionFormula(0, 0, 6, 0, 1, 2);
  close(internal.x, 2, 1e-12, "the point one third of the way");
  close(internal.y, 0, 1e-12, "on the axis");
  const mid = G.sectionFormula(0, 0, 6, 0, 1, 1);
  close(mid.x, 3, 1e-12, "equal parts give the midpoint");
  const external = G.sectionFormula(0, 0, 6, 0, 2, 1, true);
  close(external.x, 12, 1e-12, "external division");
  assert.equal(G.sectionFormula(0, 0, 6, 0, 2, 2, true).ok, false, "m = n has no external point");
});

test("random triangles: the circumcentre is equidistant from all three points", () => {
  let seed = 1123;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let checked = 0;
  for (let i = 0; i < 200; i += 1) {
    const p1 = { x: Math.round(rnd() * 20 - 10), y: Math.round(rnd() * 20 - 10) };
    const p2 = { x: Math.round(rnd() * 20 - 10), y: Math.round(rnd() * 20 - 10) };
    const p3 = { x: Math.round(rnd() * 20 - 10), y: Math.round(rnd() * 20 - 10) };
    if (G.collinear(p1, p2, p3)) continue;
    const c = G.circleFrom3Points(p1, p2, p3);
    assert.equal(c.ok, true);
    close(Math.hypot(p1.x - c.cx, p1.y - c.cy), c.r, 1e-9, "p1 on the circle");
    close(Math.hypot(p2.x - c.cx, p2.y - c.cy), c.r, 1e-9, "p2 on the circle");
    close(Math.hypot(p3.x - c.cx, p3.y - c.cy), c.r, 1e-9, "p3 on the circle");
    checked += 1;
  }
  assert.ok(checked > 150, `checked ${checked} triangles`);
});
