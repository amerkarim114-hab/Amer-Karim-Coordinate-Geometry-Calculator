(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoordLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function distance(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
  function midpoint(x1, y1, x2, y2) { return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }; }
  function slope(x1, y1, x2, y2) {
    if (Math.abs(x2 - x1) < 1e-12) return null; // vertical
    return (y2 - y1) / (x2 - x1);
  }
  function inclinationDeg(m) {
    if (m === null) return 90;
    var a = Math.atan(m) * 180 / Math.PI;
    return a < 0 ? a + 180 : a;
  }
  function lineThrough(x1, y1, x2, y2) {
    var m = slope(x1, y1, x2, y2);
    if (m === null) return { vertical: true, x: x1, eq: 'x = ' + round(x1) };
    var b = y1 - m * x1;
    return { vertical: false, m: m, b: b, eq: 'y = ' + round(m) + 'x ' + (b < 0 ? '− ' : '+ ') + round(Math.abs(b)) };
  }
  function round(v) { return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(Math.round(v * 1000) / 1000); }
  function standardForm(m, b) { return { A: m, B: -1, C: b, eq: round(m) + 'x − y + ' + round(b) + ' = 0' }; }
  function parallelThrough(m, x0, y0) { var b = y0 - m * x0; return { m: m, b: b, eq: 'y = ' + round(m) + 'x ' + (b < 0 ? '− ' : '+ ') + round(Math.abs(b)) }; }
  function perpendicularThrough(m, x0, y0) {
    if (m === 0) return { vertical: true, eq: 'x = ' + round(x0) };
    if (m === null) return { m: 0, b: y0, eq: 'y = ' + round(y0) };
    var mp = -1 / m, b = y0 - mp * x0;
    return { m: mp, b: b, eq: 'y = ' + round(mp) + 'x ' + (b < 0 ? '− ' : '+ ') + round(Math.abs(b)) };
  }
  function angleBetween(m1, m2) {
    if (m1 === null && m2 === null) return 0;
    if (m1 === null || m2 === null) {
      var m = m1 === null ? m2 : m1;
      return Math.abs(90 - inclinationDeg(m)) > 90 ? 180 - Math.abs(90 - inclinationDeg(m)) : Math.abs(90 - inclinationDeg(m));
    }
    var t = Math.abs((m2 - m1) / (1 + m1 * m2));
    var a = Math.atan(t) * 180 / Math.PI;
    return a;
  }
  function distancePointLine(a, b, c, x0, y0) {
    var den = Math.hypot(a, b);
    if (den === 0) return null;
    return Math.abs(a * x0 + b * y0 + c) / den;
  }
  function footPerpendicular(a, b, c, x0, y0) {
    var den = a * a + b * b;
    if (den === 0) return null;
    var k = (a * x0 + b * y0 + c) / den;
    return { x: x0 - a * k, y: y0 - b * k };
  }
  function circleFromGeneral(D, E, F) {
    var cx = -D / 2, cy = -E / 2;
    var r2 = cx * cx + cy * cy - F;
    if (r2 < -1e-12) return { ok: false, reason: 'not a real circle (r² < 0)' };
    return { ok: true, cx: cx, cy: cy, r: Math.sqrt(Math.max(r2, 0)), r2: r2 };
  }
  function circleFrom3Points(p1, p2, p3) {
    var d = 2 * (p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y));
    if (Math.abs(d) < 1e-12) return { ok: false, reason: 'the three points are collinear' };
    var s1 = p1.x * p1.x + p1.y * p1.y, s2 = p2.x * p2.x + p2.y * p2.y, s3 = p3.x * p3.x + p3.y * p3.y;
    var cx = (s1 * (p2.y - p3.y) + s2 * (p3.y - p1.y) + s3 * (p1.y - p2.y)) / d;
    var cy = (s1 * (p3.x - p2.x) + s2 * (p1.x - p3.x) + s3 * (p2.x - p1.x)) / d;
    var r = Math.hypot(p1.x - cx, p1.y - cy);
    return { ok: true, cx: cx, cy: cy, r: r };
  }
  function lineCircleIntersect(a, b, c, cx, cy, r) {
    var d = distancePointLine(a, b, c, cx, cy);
    if (d === null) return { ok: false, reason: 'invalid line' };
    if (d > r + 1e-12) return { ok: true, count: 0, distance: d };
    var foot = footPerpendicular(a, b, c, cx, cy);
    if (Math.abs(d - r) <= 1e-12) return { ok: true, count: 1, distance: d, points: [foot] };
    var half = Math.sqrt(r * r - d * d);
    var len = Math.hypot(a, b);
    var ux = -b / len, uy = a / len;
    return {
      ok: true, count: 2, distance: d,
      points: [
        { x: foot.x + half * ux, y: foot.y + half * uy },
        { x: foot.x - half * ux, y: foot.y - half * uy }
      ]
    };
  }
  function triangleArea(p1, p2, p3) {
    return Math.abs(p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2;
  }
  function centroid(p1, p2, p3) { return { x: (p1.x + p2.x + p3.x) / 3, y: (p1.y + p2.y + p3.y) / 3 }; }
  function collinear(p1, p2, p3) { return triangleArea(p1, p2, p3) < 1e-9; }
  function sectionFormula(x1, y1, x2, y2, m, n, external) {
    if (external) {
      if (Math.abs(m - n) < 1e-12) return { ok: false, reason: 'm = n gives no finite external division point' };
      return { ok: true, x: (m * x2 - n * x1) / (m - n), y: (m * y2 - n * y1) / (m - n) };
    }
    if (m + n === 0) return { ok: false, reason: 'm + n must not be zero' };
    return { ok: true, x: (m * x2 + n * x1) / (m + n), y: (m * y2 + n * y1) / (m + n) };
  }
  return {
    distance: distance, midpoint: midpoint, slope: slope, inclinationDeg: inclinationDeg,
    lineThrough: lineThrough, standardForm: standardForm,
    parallelThrough: parallelThrough, perpendicularThrough: perpendicularThrough,
    angleBetween: angleBetween, distancePointLine: distancePointLine,
    footPerpendicular: footPerpendicular,
    circleFromGeneral: circleFromGeneral, circleFrom3Points: circleFrom3Points,
    lineCircleIntersect: lineCircleIntersect,
    triangleArea: triangleArea, centroid: centroid, collinear: collinear,
    sectionFormula: sectionFormula, round: round
  };
});
