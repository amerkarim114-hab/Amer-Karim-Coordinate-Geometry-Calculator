<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Coordinate Geometry

The Thanawiya coordinate geometry chapter as a working page: distance, midpoint, slope and inclination,
the equation of a line through two points, parallel and perpendicular lines through a point, the angle
between two lines, the distance from a point to a line with the foot of the perpendicular, circles from
their general equation and from three points, line-circle intersections, triangle area, centroid,
collinearity and the section formula. Every number on the page comes from `lib.js`, the file the test
suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Coordinate-Geometry-Calculator/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Coordinate-Geometry-Calculator

## Worked examples the tests assert

- **Distance and midpoint:** (0,0) to (3,4) is **5**; the midpoint of (0,0) and (4,6) is **(2,3)**.
- **Slope and inclination:** slope 2; a vertical line has no slope and an inclination of **90°**; slope
  −1 gives **135°**.
- **Lines:** through (0,1) and (2,5) is **y = 2x + 1**; through (3,1) and (3,9) is **x = 3**.
- **Parallel and perpendicular through (1,3):** y = 2x + 1 and y = −0.5x + 3.5; perpendicular to a
  horizontal line is vertical.
- **Angle between slopes 0 and 1:** **45°**; between 1 and −1: **90°**; parallel: **0°**.
- **Distance from (3,2) to x − y = 0:** **1/√2**, with the foot at **(2.5, 2.5)**.
- **Circles:** x² + y² − 2x − 4y + 1 = 0 has centre **(1,2)** and radius **2**; the circle through
  (0,0), (4,0) and (0,3) has centre **(2, 1.5)** and radius **2.5** (the circumradius of a 3-4-5
  triangle); three collinear points are refused.
- **Line and circle:** the x axis crosses the unit circle twice, the line y = 1 touches it once at
  (0,1), and y = 5 misses it.
- **Triangles:** area **6**, centroid **(4/3, 1)**, and the section formula gives (2,0) for 1:2 and
  (12,0) for the external 2:1.

## What the tests also check

- 200 seeded triangles where the computed circumcentre is equidistant from all three vertices, which is
  the property that makes a circle through three points correct.
- Refusals: a degenerate line for the distance formula, a general equation with no real circle, three
  collinear points, and an external division with equal ratios.

This repo needed no bug fix in the library: the suite passed against the shipped code.

## Tests

```bash
npm test          # node --test, 11 groups
```

## Layout

```
index.html   the page: one panel per topic
lib.js       the library (browser global CoordLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Straight lines and circles only; no conics beyond the circle.
- Numbers are rounded to three decimals for display; the maths is done in full precision.
- Two dimensions.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
