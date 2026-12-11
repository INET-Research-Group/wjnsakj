/* The twin: one particle system that is Basmala's portrait and also every other scene.
   Each particle has a "from" and a "to" state; changing section rewrites "to" and the shader flies it there. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var T = window.Twin = { ok: false, anchors: [], onFrame: null, reduced: false, lite: false };
  var R, scene, cam, geo, mat, U, canvas;
  var N = 0, M = 0, D2 = 0, D1 = 0, S = 0, perm;
  var P = null;                       // portrait samples
  var A = {};                         // attribute arrays
  var tweens = [];
  var st = {                          // live state, mostly tween targets
    mix: 0, dim: 1, hotAmt: 0, hot: -1, pulse: 0, turb: 1, mouseAmt: 1, reveal: 0,
    rotAmp: 1, sway: 1, offx: 0, offy: 0, offz: 0,
    cx: 0, cy: 0, cz: 6, lx: 0, ly: 0, lz: 0, speak: 0
  };
  var pivot = [0, 0, 0], pscale = 3, rot = [0, 0], mouse = [9, 9], mouseN = [0, 0], attend = [0, 0];
  var speaking = false, blinkAt = 2.5, blink = 0, pulseC = [0, 0, 0], time = 0, last = 0, running = false;
  var FOV = 38, CAMZ = 6;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function q5(m) { return m * m * m * (m * (m * 6 - 15) + 10); }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  var ION = hex('#6fe7dd'), IND = hex('#8a96ff'), AMB = hex('#ffbf7a'), SIL = hex('#c9d3e2');

  T.vis = function () { var h = 2 * Math.tan(FOV * Math.PI / 360) * CAMZ; return { w: h * cam.aspect, h: h }; };
  /* css pixel rect -> world rect on the z=0 plane of the resting camera */
  T.world = function (r) {
    var v = T.vis(), W = canvas.clientWidth, H = canvas.clientHeight;
    var x0 = (r.x / W - .5) * v.w, x1 = ((r.x + r.w) / W - .5) * v.w, y1 = (.5 - r.y / H) * v.h, y0 = (.5 - (r.y + r.h) / H) * v.h;
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  };

  /* ---------- portrait sampling ---------- */
  function sample(img, lite) {
    var W = window.TWIN_DIM[0], H = window.TWIN_DIM[1];
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
    var d = g.getImageData(0, 0, W, H).data, rnd = rng(7), asp = W / H;
    function al(x, y) { return (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3]; }
    var o = { x: [], y: [], z: [], c: [], f: [], s: [] };
    var FX = .575, FY = .445, FRX = .262, FRY = .218;          // face ellipse, image-normalised
    var eyes = [[.4834, .3605], [.7246, .3911]], MU = .5586, MV = .562, MS = .103;
    var li = (Math.round(.335 * H) * W + Math.round(.4834 * W)) * 4;
    o.lid = [d[li] / 255 * .93, d[li + 1] / 255 * .97, d[li + 2] / 255];
    for (var y = 0; y < H; y++) {
      var xl = W, xr = 0;
      for (var x0 = 0; x0 < W; x0++) if (al(x0, y) > 127) { if (x0 < xl) xl = x0; if (x0 > xr) xr = x0; }
      var mid = (xl + xr) / 2, half = Math.max(1, (xr - xl) / 2);
      for (var x = 0; x < W; x++) {
        if (lite && ((x + y) & 1)) continue;
        if (al(x, y) < 128) continue;
        var u = (x + .5) / W, v = (y + .5) / H, fade = sm(.7, 1, v);
        if (rnd() < fade * .9) continue;
        var i = (y * W + x) * 4, r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, lum = .3 * r + .59 * gg + .11 * b;
        var ex = (u - FX) / FRX, ey = (v - FY) / FRY, rad = Math.sqrt(ex * ex + ey * ey), face = 1 - sm(.8, 1.02, rad);
        var t = Math.min(1, Math.max(0, (lum - .015) / .15)); t = Math.pow(t, .9);
        var cl = [.04 + .25 * t, .075 + .39 * t, .17 + .62 * t];                  // sapphire cloth ramp for the hijab
        var ph = [r * .93 + .012, gg * .985 + .018, Math.min(1, b * 1.05 + .03)]; // photo, slightly cooled
        var w = Math.max(face, sm(.2, .36, lum));
        var cr = cl[0] + (ph[0] - cl[0]) * w, cg = cl[1] + (ph[1] - cl[1]) * w, cb = cl[2] + (ph[2] - cl[2]) * w;
        var rim = (v < .78 && (al(x - 2, y) < 128 || al(x + 2, y) < 128 || al(x, y - 2) < 128)) ? 1 : 0;
        if (rim) { cr = cr * .35 + ION[0] * .65; cg = cg * .35 + ION[1] * .65; cb = cb * .35 + ION[2] * .65; }
        var tt = (x - mid) / half, z = Math.sqrt(Math.max(0, 1 - tt * tt)) * .15 * (half / (W / 2)) + Math.sqrt(Math.max(0, 1 - rad * rad)) * .05 + lum * .012;
        var eye = 0;
        for (var e = 0; e < 2; e++) { var du = (u - eyes[e][0]) / .05, dv = (v - eyes[e][1]) / .0155, q = du * du + dv * dv; if (q < 1.6) eye = Math.max(eye, 1 - sm(.6, 1.5, q)); }
        var lip = MV + (u - MU) * MS, jaw = sm(lip, lip + .022, v) * (1 - sm(.61, .7, v)) * (1 - sm(.13, .21, Math.abs(u - MU - .01))) * face;
        var sc = fade * fade;
        o.x.push((u - .5) * asp + (rnd() - .5) * .05 * sc); o.y.push(.5 - v - rnd() * .07 * sc); o.z.push(z);
        o.c.push(cr, cg, cb, 1 - .75 * sm(.76, 1, v));
        o.f.push(eye, jaw, rim);
        o.s.push((lite ? 1.5 : 1) * 2.05 / H * (rim ? 1.1 : 1));
      }
    }
    o.n = o.x.length; o.asp = asp; o.faceX = (FX - .5) * asp; o.faceY = .5 - FY;
    return o;
  }

  /* ---------- formation buffers ---------- */
  function blank() { return { pos: new Float32Array(N * 3), col: new Float32Array(N * 4), meta: new Float32Array(N * 4), anchors: [] }; }
  function put(F, i, x, y, z, c, a, group, flow, size, kind) {
    var p = i * 3, q = i * 4;
    F.pos[p] = x; F.pos[p + 1] = y; F.pos[p + 2] = z;
    F.col[q] = c[0]; F.col[q + 1] = c[1]; F.col[q + 2] = c[2]; F.col[q + 3] = a;
    F.meta[q] = group; F.meta[q + 1] = flow; F.meta[q + 2] = size; F.meta[q + 3] = kind;
  }
  var starCache = null;
  function stars(F) {
    if (!starCache) {
      var r = rng(99); starCache = [];
      for (var i = 0; i < D1; i++) starCache.push((r() - .5) * 20, (r() - .5) * 11, -7.5 + r() * 8.5, r(), r(), r());
    }
    for (var k = 0; k < D1; k++) {
      var s = k * 6, t = starCache[s + 3], c = t < .6 ? SIL : (t < .85 ? ION : IND);
      put(F, M + D2 + k, starCache[s], starCache[s + 1], starCache[s + 2], c, .18 + .5 * starCache[s + 4] * starCache[s + 4], -9, -1, .018 + .045 * starCache[s + 5], 0);
    }
  }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function fib(k, n) { k = k % n; var y = 1 - 2 * (k + .5) / n, r = Math.sqrt(1 - y * y), a = k * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; }

  var B = {};
  /* portrait; o = {cx, cy, scale, halo:'orbit'|'rings'|'none', rx, ry} */
  B.portrait = function (o) {
    var F = blank(), s = o.scale, r = rng(3), i;
    for (i = 0; i < M; i++) put(F, i, o.cx + P.x[i] * s, o.cy + P.y[i] * s, P.z[i] * s, [P.c[i * 4], P.c[i * 4 + 1], P.c[i * 4 + 2]], P.c[i * 4 + 3], -2, -1, P.s[i] * s, 1);
    var fx = o.cx + P.faceX * s, fy = o.cy + P.faceY * s;
    for (i = 0; i < D2; i++) {
      var a = r() * TAU, g = (r() + r() + r() - 1.5) * .05, id = M + i;
      if (o.halo === 'rings') {
        var k = i % 6, rr = s * (.34 + .11 * k) + g * .5;
        put(F, id, fx + Math.cos(a) * rr, fy + Math.sin(a) * rr, -.5 - k * .12, k % 2 ? IND : ION, .5 - k * .05, -1, k / 6, .024, 0);
      } else if (o.halo === 'orbit') {
        var two = i % 3 === 0, rx = o.rx * (two ? 1.14 : 1) + g, ry = o.ry * (two ? 1.1 : 1) + g;
        put(F, id, o.cx + Math.cos(a) * rx, o.cy + Math.sin(a) * ry, -.35 + Math.sin(a * 2 + (two ? 1 : 0)) * .3, two ? IND : ION, two ? .22 : .42, -1, a / TAU, two ? .018 : .024, 0);
      } else {
        var rr2 = s * (.55 + r() * .5);
        put(F, id, fx + Math.cos(a) * rr2, fy + Math.sin(a) * rr2 * 1.1, -1 - r() * 2, r() < .5 ? ION : IND, .16, -1, -1, .02, 0);
      }
    }
    stars(F);
    F.pivot = [fx, fy, 0]; F.pscale = s;
    return F;
  };

  /* random graph; used for the boot sequence and behind the lab */
  B.network = function (o) {
    var F = blank(), r = rng(21), nodes = [], edges = [], i, j, n = 44;
    for (i = 0; i < n; i++) { var p = fib(i, n), rr = .55 + .45 * r(); nodes.push([o.cx + p[0] * o.w * .5 * rr, o.cy + p[1] * o.h * .5 * rr, p[2] * 1.3 * rr - .3]); }
    for (i = 0; i < n; i++) {
      var ds = [];
      for (j = 0; j < n; j++) if (j !== i) { var dx = nodes[i][0] - nodes[j][0], dy = nodes[i][1] - nodes[j][1], dz = nodes[i][2] - nodes[j][2]; ds.push([dx * dx + dy * dy + dz * dz, j]); }
      ds.sort(function (a, b) { return a[0] - b[0]; });
      for (j = 0; j < 3; j++) if (ds[j][1] > i || j === 0) edges.push([i, ds[j][1]]);
    }
    var nn = Math.floor(S * .3);
    for (i = 0; i < S; i++) {
      var id = perm[i];
      if (i < nn) { var k = i % n, q = fib(i, 97), rad = .035 + .05 * ((k * 7) % 5) / 5; put(F, id, nodes[k][0] + q[0] * rad, nodes[k][1] + q[1] * rad, nodes[k][2] + q[2] * rad, k % 3 ? ION : IND, .8, -1, -1, .022, 0); }
      else { var e = edges[i % edges.length], t = r(), a = nodes[e[0]], b = nodes[e[1]], jx = (r() - .5) * .012; put(F, id, a[0] + (b[0] - a[0]) * t + jx, a[1] + (b[1] - a[1]) * t + jx, a[2] + (b[2] - a[2]) * t, mixc(ION, IND, t), .3, -1, t + (i % edges.length) * .37, .014, 0); }
    }
    stars(F); F.pivot = [o.cx, o.cy, 0]; F.pscale = 1;
    return F;
  };

  /* research: six worlds on a tilted orbit around one core */
  B.galaxy = function (o) {
    var F = blank(), r = rng(5), n = o.items.length, pr = Math.min(.36, o.rx * .2), i, cen = [];
    for (i = 0; i < n; i++) { var a = i / n * TAU + .42; cen.push([o.cx + Math.cos(a) * o.rx, o.cy + Math.sin(a) * o.ey, Math.sin(a) * o.rz * -1]); }
    var nCore = Math.floor(S * .06), nPl = Math.floor(S * .66), nRing = Math.floor(S * .14);
    for (i = 0; i < S; i++) {
      var id = perm[i];
      if (i < nCore) { var p = fib(i, nCore), rr = .2 * Math.pow(r(), .5); put(F, id, o.cx + p[0] * rr, o.cy + p[1] * rr, p[2] * rr, mixc([1, 1, 1], ION, r()), .9, -1, -1, .02, 0); }
      else if (i < nCore + nPl) {
        var k = (i - nCore) % n, per = Math.floor(nPl / n), kk = Math.floor((i - nCore) / n), c = hex(o.items[k].color);
        if (k % 2 === 1 && kk % 7 === 0) { var a2 = r() * TAU, r2 = pr * (1.45 + r() * .35); put(F, id, cen[k][0] + Math.cos(a2) * r2, cen[k][1] + Math.sin(a2) * r2 * .28, cen[k][2] + Math.sin(a2) * r2 * .9, mixc(c, SIL, .4), .5, k, -1, .014, 0); }
        else { var s = fib(kk, per), sh = pr * (r() < .82 ? .94 + r() * .06 : Math.pow(r(), .4) * .9), band = .5 + .5 * Math.sin(s[1] * 9 + k * 2 + Math.sin(s[0] * 4)); put(F, id, cen[k][0] + s[0] * sh, cen[k][1] + s[1] * sh, cen[k][2] + s[2] * sh, mixc(mixc(c, [0, 0, .1], .55), c, band), .85, k, -1, .02, 0); }
      } else if (i < nCore + nPl + nRing) { var a3 = r() * TAU, g = (r() - .5) * .04; put(F, id, o.cx + Math.cos(a3) * (o.rx + g), o.cy + Math.sin(a3) * (o.ey + g), -Math.sin(a3) * o.rz, SIL, .28, -1, a3 / TAU * 3, .013, 0); }
      else { var k2 = i % n, t = .08 + r() * .84, c2 = hex(o.items[k2].color); put(F, id, o.cx + (cen[k2][0] - o.cx) * t + (r() - .5) * .015, o.cy + (cen[k2][1] - o.cy) * t + (r() - .5) * .015, cen[k2][2] * t, c2, .3, k2, t, .013, 0); }
    }
    for (i = 0; i < n; i++) F.anchors.push({ id: o.items[i].id, p: cen[i], r: pr, lab: [0, -pr - .1] });
    stars(F); F.pivot = [o.cx, o.cy, 0]; F.pscale = 1;
    return F;
  };

  /* publications: six sheets of light */
  B.papers = function (o) {
    var F = blank(), r = rng(11), n = o.items.length, cols = o.cols, rows = Math.ceil(n / cols), i, cen = [], w = o.sw, h = o.sw * 1.3;
    for (i = 0; i < n; i++) { var cI = i % cols, rI = Math.floor(i / cols), ox = (cI - (cols - 1) / 2); cen.push([o.cx + ox * o.gx, o.cy + ((rows - 1) / 2 - rI) * o.gy, -Math.abs(ox) * .3, -ox * .3]); }
    for (i = 0; i < S; i++) {
      var id = perm[i], k = i % n, c = cen[k], col = o.items[k].status === 'review' ? AMB : ION, t = r(), x, y, a = .6, sz = .014, part = (i / n | 0) % 20;
      if (part < 5) { var s = r() * 4; x = s < 1 ? s - .5 : s < 2 ? .5 : s < 3 ? 2.5 - s : -.5; y = s < 1 ? .5 : s < 2 ? 1.5 - s : s < 3 ? -.5 : s - 3.5; a = .9; sz = .016; }
      else if (part < 7) { x = -.38 + t * .5; y = .36 + (r() - .5) * .035; a = .95; sz = .02; }
      else if (part < 18) { var row = (i * 7 + k) % 8, len = .45 + .35 * (((row * 37 + k * 11) % 10) / 10); x = -.38 + t * len; y = .22 - row * .075; col = SIL; a = .42; }
      else { var a4 = r() * TAU, rr = Math.sqrt(r()) * .055; x = .3 + Math.cos(a4) * rr; y = -.38 + Math.sin(a4) * rr / 1.3; a = 1; sz = .02; }
      var cs = Math.cos(c[3]), sn = Math.sin(c[3]);
      put(F, id, c[0] + x * w * cs, c[1] + y * h, c[2] + x * w * sn, col, a, k, -1, sz, 0);
    }
    for (i = 0; i < n; i++) F.anchors.push({ id: o.items[i].n, p: [cen[i][0], cen[i][1], cen[i][2]], r: h * .5, lab: [0, -h * .5 - .09] });
    stars(F); F.pivot = [o.cx, o.cy, 0]; F.pscale = 1;
    return F;
  };

  /* skills: nodes and the edges between them */
  B.graph = function (o) {
    var F = blank(), r = rng(17), n = o.nodes.length, idx = {}, i, pts = [], wsum = 0;
    for (i = 0; i < n; i++) { var nd = o.nodes[i]; idx[nd.id] = i; pts.push([o.cx + nd.x * o.k, o.cy + nd.y * o.k, Math.sin(nd.x * 1.7 + nd.y * 2.3) * .35 * o.k]); wsum += nd.w; }
    var nNode = Math.floor(S * .5), cum = [], acc = 0;
    for (i = 0; i < n; i++) { acc += o.nodes[i].w / wsum; cum.push(acc); }
    for (i = 0; i < S; i++) {
      var id = perm[i];
      if (i < nNode) { var u = (i + .5) / nNode, k = 0; while (k < n - 1 && cum[k] < u) k++; var p = fib(i, 211), rad = .085 * o.nodes[k].w * o.k * (r() < .7 ? 1 : Math.pow(r(), .5)); put(F, id, pts[k][0] + p[0] * rad, pts[k][1] + p[1] * rad, pts[k][2] + p[2] * rad, hex(o.colors[o.nodes[k].cat]), .85, k, -1, .017 * Math.max(.75, o.k), 0); }
      else { var e = o.edges[i % o.edges.length], a = idx[e[0]], b = idx[e[1]], t = r(), bow = Math.sin(t * Math.PI) * .1 * o.k; put(F, id, pts[a][0] + (pts[b][0] - pts[a][0]) * t, pts[a][1] + (pts[b][1] - pts[a][1]) * t + bow * .3, pts[a][2] + (pts[b][2] - pts[a][2]) * t - bow, mixc(hex(o.colors[o.nodes[a].cat]), hex(o.colors[o.nodes[b].cat]), t), .26, -1, t + (i % o.edges.length) * .21, .011, 0); }
    }
    for (i = 0; i < n; i++) F.anchors.push({ id: o.nodes[i].id, p: pts[i], r: .085 * o.nodes[i].w * o.k, lab: [0, -.085 * o.nodes[i].w * o.k - .07] });
    stars(F); F.pivot = [o.cx, o.cy, 0]; F.pscale = 1;
    return F;
  };

  /* journey: a double helix with one rung per step */
  B.helix = function (o) {
    var F = blank(), r = rng(23), n = o.items.length, sp = o.sp, hr = o.hr, x0 = -1.6 * sp, len = (n - 1) * sp + 3.2 * sp, i;
    function strand(x, ph) { var a = x * 2.2 + ph; return [x, o.cy + Math.cos(a) * hr, Math.sin(a) * hr]; }
    var nS = Math.floor(S * .5), nR = Math.floor(S * .3), minor = (n - 1) * 3 + 1;
    for (i = 0; i < S; i++) {
      var id = perm[i];
      if (i < nS) { var x = x0 + r() * len, two = i % 2, p = strand(x, two ? Math.PI : 0), g = (r() - .5) * .02; put(F, id, p[0], p[1] + g, p[2] + g, two ? IND : ION, .7, -1, (x - x0) / len * 6, .017, 0); }
      else if (i < nS + nR) {
        var m = i % minor, x2 = m / 3 * sp, st2 = m % 3 === 0, k = m / 3, a = strand(x2, 0), b = strand(x2, Math.PI), t = r();
        if (!st2 && r() < .45) { x2 = x0 + r() * len; a = strand(x2, 0); b = strand(x2, Math.PI); }
        put(F, id, x2, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, st2 ? hex(o.items[k].color) : SIL, st2 ? .9 : .2, st2 ? k : -1, -1, st2 ? .02 : .011, 0);
      } else { var k2 = i % n, q = fib(i, 173), rad = .1 * (r() < .7 ? 1 : r()); put(F, id, k2 * sp + q[0] * rad, o.cy + q[1] * rad, q[2] * rad, hex(o.items[k2].color), .95, k2, -1, .02, 0); }
    }
    for (i = 0; i < n; i++) F.anchors.push({ id: i, p: [i * sp, o.cy, 0], r: .1, lab: [0, hr + .2] });
    stars(F); F.pivot = [o.cx, o.cy, 0]; F.pscale = 1;
    return F;
  };

  /* ---------- shaders ---------- */
  var VS = [
    'attribute vec3 aFrom; attribute vec4 aCFrom; attribute vec4 aCTo; attribute vec4 aRand; attribute vec4 aMFrom; attribute vec4 aMTo; attribute vec3 aFeat;',
    'uniform float uTime,uMix,uProj,uBlink,uSpeak,uScanY,uDim,uHot,uHotAmt,uPulse,uTurb,uMouseAmt,uAspect,uCalm,uPScale,uReveal;',
    'uniform vec2 uRot,uMouse; uniform vec3 uPivot,uLid,uPulseC,uOffset;',
    'varying vec4 vCol; varying float vKind;',
    'void main(){',
    ' float m=clamp((uMix-aRand.x*0.42)/0.58,0.,1.); m=m*m*m*(m*(m*6.-15.)+10.);',
    ' vec3 pos=mix(aFrom,position,m); vec4 col=mix(aCFrom,aCTo,m); vec4 mt=mix(aMFrom,aMTo,m);',
    ' float sel=step(.5,m); float group=mix(aMFrom.x,aMTo.x,sel); float flow=mix(aMFrom.y,aMTo.y,sel); float k=mt.w;',
    ' float travel=min(length(position-aFrom),2.6);',
    ' float arc=sin(m*3.14159)*uTurb*travel*.36;',
    ' vec3 tv=vec3(sin(aRand.y*6.283+uTime*.7+pos.y*1.7),cos(aRand.z*6.283+uTime*.6+pos.x*1.3),sin(aRand.w*6.283+pos.x*1.1+uTime*.5));',
    ' pos+=tv*arc*(.3+.9*aRand.y);',
    ' float sw=arc*(aRand.z-.5)*1.5; float cs=cos(sw),sn=sin(sw); pos.xz=mat2(cs,-sn,sn,cs)*pos.xz;',
    ' float isStar=step(group,-8.); float isStruct=step(-1.5,group);',
    ' pos+=uOffset*(isStruct+isStar*.05);',
    ' float j=(1.-uCalm)*(.0012+.014*(1.-k));',
    ' pos+=j*vec3(sin(uTime*1.3+aRand.x*40.),cos(uTime*1.1+aRand.y*40.),sin(uTime*.9+aRand.z*40.));',
    ' vec3 rel=pos-uPivot;',
    ' rel*=1.+k*.006*sin(uTime*1.3)*(1.-uCalm);',
    ' rel.y-=k*uSpeak*aFeat.y*.013*uPScale;',
    ' float band=exp(-pow((rel.y-uScanY)/(.045*uPScale),2.))*k; rel.z+=band*.04*uPScale;',
    ' vec3 pd=pos-uPulseC; float pl=length(pd.xy);',
    ' float pw=exp(-pow((pl-uPulse*3.4)/.17,2.))*(1.-uPulse)*step(.001,uPulse);',
    ' rel+=vec3(normalize(pd.xy+vec2(1e-4)),.5)*pw*.13;',
    ' float cy=cos(uRot.y),sy=sin(uRot.y); rel.xz=vec2(rel.x*cy+rel.z*sy,-rel.x*sy+rel.z*cy);',
    ' float cx=cos(uRot.x),sx=sin(uRot.x); rel.yz=vec2(rel.y*cx-rel.z*sx,rel.y*sx+rel.z*cx);',
    ' pos=uPivot+rel;',
    ' vec4 mv=modelViewMatrix*vec4(pos,1.); gl_Position=projectionMatrix*mv;',
    ' vec2 dm=gl_Position.xy/gl_Position.w-uMouse; dm.x*=uAspect; float f=exp(-dot(dm,dm)/.018)*uMouseAmt*(1.-.62*k);',
    ' gl_Position.xy+=normalize(dm+vec2(1e-5))*vec2(1./uAspect,1.)*f*.045*gl_Position.w;',
    ' float b=1.+band*.16+pw*mix(1.5,.22,k);',
    ' float wave=pow(.5+.5*sin(flow*14.-uTime*2.2),10.); b+=step(-.5,flow)*wave*1.5*(1.-uCalm);',
    ' float hasG=step(-.5,group); float isHot=1.-step(.5,abs(group-uHot));',
    ' b*=1.+hasG*uHotAmt*isHot*.9; b*=1.-hasG*uHotAmt*(1.-isHot)*.6; b*=1.-(isStruct-hasG)*uHotAmt*.35;',
    ' float tw=.75+.25*sin(uTime*(1.+aRand.w*2.)+aRand.x*50.); b*=mix(mix(tw,1.,uCalm),1.,k);',
    ' b*=mix(uDim,1.,max(k,isStar));',
    ' col.rgb*=1.-k*.045*(.5+.5*sin(rel.y*240./uPScale+uTime*3.))*(1.-uCalm);',
    ' col.rgb=mix(col.rgb,uLid,k*uBlink*aFeat.x); col.rgb+=(band+pw*k)*vec3(.0,.09,.11);',
    ' col.rgb+=k*aFeat.z*.12*sin(uTime*4.+aRand.y*30.)*(1.-uCalm);',
    ' col.a*=uReveal;',
    ' vCol=vec4(col.rgb*b,col.a); vKind=k;',
    ' gl_PointSize=max(1.,mt.z*uProj/-mv.z*(1.+hasG*uHotAmt*isHot*.3+pw*1.1));',
    '}'].join('\n');
  var FS = [
    'precision mediump float; varying vec4 vCol; varying float vKind;',
    'void main(){ float r=length(gl_PointCoord-.5)*2.; float soft=smoothstep(1.,0.,r); float disc=smoothstep(1.,.84,r);',
    ' float a=mix(soft*soft*1.25,disc,vKind)*vCol.a; if(a<.004) discard;',
    ' gl_FragColor=vec4(min(vCol.rgb,vec3(1.35))*a,a*vKind); }'].join('\n');

  /* ---------- tweens ---------- */
  var E = { io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, out: function (t) { return 1 - Math.pow(1 - t, 3); }, lin: function (t) { return t; } };
  function tw(obj, to, dur, ease, done) {
    if (T.reduced) dur = Math.min(dur, .01);
    for (var i = tweens.length - 1; i >= 0; i--) if (tweens[i].o === obj) { for (var k in to) delete tweens[i].to[k]; if (!Object.keys(tweens[i].to).length) tweens.splice(i, 1); }
    var from = {}; for (var k2 in to) from[k2] = obj[k2];
    tweens.push({ o: obj, from: from, to: to, t: 0, d: Math.max(.001, dur), e: E[ease || 'io'], done: done });
  }
  T.tween = tw; T.state = st;
  function stepTweens(dt) {
    for (var i = tweens.length - 1; i >= 0; i--) {
      var w = tweens[i]; w.t += dt; var p = Math.min(1, w.t / w.d), e = w.e(p);
      for (var k in w.to) w.o[k] = w.from[k] + (w.to[k] - w.from[k]) * e;
      if (p >= 1) { tweens.splice(i, 1); if (w.done) w.done(); }
    }
  }

  /* ---------- public control ---------- */
  function freeze() {            // bake the current in-flight state into the "from" buffers
    var mix = st.mix, i, p, q, m, s;
    for (i = 0; i < N; i++) {
      m = Math.min(1, Math.max(0, (mix - A.rand[i * 4] * .42) / .58)); m = q5(m); p = i * 3; q = i * 4; s = m >= .5;
      A.from[p] += (A.to[p] - A.from[p]) * m; A.from[p + 1] += (A.to[p + 1] - A.from[p + 1]) * m; A.from[p + 2] += (A.to[p + 2] - A.from[p + 2]) * m;
      A.cfrom[q] += (A.cto[q] - A.cfrom[q]) * m; A.cfrom[q + 1] += (A.cto[q + 1] - A.cfrom[q + 1]) * m; A.cfrom[q + 2] += (A.cto[q + 2] - A.cfrom[q + 2]) * m; A.cfrom[q + 3] += (A.cto[q + 3] - A.cfrom[q + 3]) * m;
      if (s) { A.mfrom[q] = A.mto[q]; A.mfrom[q + 1] = A.mto[q + 1]; }
      A.mfrom[q + 2] += (A.mto[q + 2] - A.mfrom[q + 2]) * m; A.mfrom[q + 3] += (A.mto[q + 3] - A.mfrom[q + 3]) * m;
    }
  }
  function mark() { ['aFrom', 'position', 'aCFrom', 'aCTo', 'aMFrom', 'aMTo'].forEach(function (n) { geo.attributes[n].needsUpdate = true; }); }

  /* go('galaxy', {...layout}, {dur, snap, dim, rotAmp, mouseAmt, offset}) */
  T.go = function (kind, layout, opt) {
    if (!T.ok) return;
    opt = opt || {};
    var F = B[kind](layout);
    if (opt.snap) { A.from.set(F.pos); A.cfrom.set(F.col); A.mfrom.set(F.meta); } else freeze();
    A.to.set(F.pos); A.cto.set(F.col); A.mto.set(F.meta); mark();
    T.anchors = F.anchors; T.kind = kind; T.layout = layout;
    pivot = F.pivot; pscale = F.pscale;
    st.mix = opt.snap ? 1 : 0;
    if (!opt.snap) tw(st, { mix: 1 }, opt.dur || 2.1, 'lin');
    var o = opt.offset || [0, 0, 0];
    tw(st, { dim: opt.dim == null ? 1 : opt.dim, rotAmp: opt.rotAmp == null ? 1 : opt.rotAmp, mouseAmt: opt.mouseAmt == null ? 1 : opt.mouseAmt, offx: o[0], offy: o[1], offz: o[2], hotAmt: 0 }, opt.snap ? .01 : 1.2);
    T.camera([0, 0, CAMZ], [0, 0, 0], opt.snap ? .01 : 1.4);
  };
  T.camera = function (p, l, dur) { tw(st, { cx: p[0], cy: p[1], cz: p[2], lx: l[0], ly: l[1], lz: l[2] }, dur == null ? 1.5 : dur, 'io'); };
  T.offset = function (o, dur) { tw(st, { offx: o[0], offy: o[1], offz: o[2] }, dur == null ? 1.1 : dur, 'io'); };
  T.hot = function (group, amt) { if (group != null && group >= 0) st.hot = group; tw(st, { hotAmt: amt == null ? 1 : amt }, .45, 'out'); };
  T.speak = function (on) { speaking = !!on; };
  T.attend = function (x, y) { attend[0] = x; attend[1] = y; };
  T.pulse = function (px, py) {
    var v = T.vis(); pulseC = [(px / canvas.clientWidth - .5) * v.w, (.5 - py / canvas.clientHeight) * v.h, 0];
    st.pulse = .001; tw(st, { pulse: 1 }, T.reduced ? .01 : 1.25, 'out', function () { st.pulse = 0; });
  };
  T.reveal = function (dur) { tw(st, { reveal: 1 }, dur || 1.2, 'out'); };

  /* project a formation-space point to css pixels, mirroring the shader's offset and rotation */
  var v3;
  T.project = function (p, struct) {
    var x = p[0], y = p[1], z = p[2];
    if (struct !== false) { x += st.offx; y += st.offy; z += st.offz; }
    var pv = curPivot(), rx = x - pv[0], ry = y - pv[1], rz = z - pv[2];
    var cy = Math.cos(rot[1]), sy = Math.sin(rot[1]), x2 = rx * cy + rz * sy, z2 = -rx * sy + rz * cy;
    var cx = Math.cos(rot[0]), sx = Math.sin(rot[0]), y2 = ry * cx - z2 * sx, z3 = ry * sx + z2 * cx;
    v3.set(pv[0] + x2, pv[1] + y2, pv[2] + z3);
    var d = v3.distanceTo(cam.position); v3.project(cam);
    return { x: (v3.x * .5 + .5) * canvas.clientWidth, y: (.5 - v3.y * .5) * canvas.clientHeight, vis: v3.z < 1 && v3.z > -1, s: canvas.clientHeight / (2 * Math.tan(FOV * Math.PI / 360) * d), w: [pv[0] + x2, pv[1] + y2, pv[2] + z3] };
  };
  function curPivot() { return pivot; }

  T.resize = function () {
    if (!T.ok) return;
    var w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, T.lite ? 1.5 : 2);
    R.setPixelRatio(dpr); R.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    U.uProj.value = h * dpr / (2 * Math.tan(FOV * Math.PI / 360)); U.uAspect.value = cam.aspect;
  };

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    T.render(dt);
  }
  T.render = function (dt) {
    time += dt; stepTweens(dt);
    // blink
    blinkAt -= dt;
    if (blinkAt < 0) { blink = 1; blinkAt = 2.4 + Math.random() * 3.8; }
    if (blink > 0) blink = Math.max(0, blink - dt / .16);
    var bl = blink > 0 ? Math.sin(blink * Math.PI) : 0;
    // speech envelope
    var target = speaking ? (.3 + .7 * Math.abs(Math.sin(time * 9.3)) * (.45 + .55 * Math.abs(Math.sin(time * 2.7 + 1)))) : 0;
    st.speak += (target - st.speak) * Math.min(1, dt * 16);
    // head / scene rotation
    var calm = T.reduced ? 1 : 0, amp = st.rotAmp * (1 - calm);
    var ty = (Math.sin(time * .45) * .07 + mouseN[0] * .2 + attend[0] * .22) * amp, tx = (Math.sin(time * .37 + 1) * .03 - mouseN[1] * .1 - attend[1] * .1) * amp;
    rot[1] += (ty - rot[1]) * Math.min(1, dt * 3.2); rot[0] += (tx - rot[0]) * Math.min(1, dt * 3.2);
    cam.position.set(st.cx, st.cy, st.cz); cam.lookAt(st.lx, st.ly, st.lz); cam.updateMatrixWorld();
    var pv = curPivot();
    U.uTime.value = time; U.uMix.value = st.mix; U.uBlink.value = bl; U.uSpeak.value = st.speak;
    U.uScanY.value = (((time * .22) % 1.6) - .8) * pscale * (calm ? 99 : 1); U.uDim.value = st.dim; U.uHot.value = st.hot; U.uHotAmt.value = st.hotAmt;
    U.uPulse.value = st.pulse; U.uTurb.value = T.reduced ? 0 : st.turb; U.uMouseAmt.value = st.mouseAmt * (1 - calm); U.uCalm.value = calm; U.uPScale.value = pscale; U.uReveal.value = st.reveal;
    U.uRot.value.set(rot[0], rot[1]); U.uMouse.value.set(mouse[0], mouse[1]); U.uPivot.value.set(pv[0], pv[1], pv[2]);
    U.uPulseC.value.set(pulseC[0], pulseC[1], pulseC[2]); U.uOffset.value.set(st.offx, st.offy, st.offz);
    R.render(scene, cam);
    if (T.onFrame) T.onFrame(time, dt);
  };
  T.start = function () { if (running || !T.ok || window.__NOLOOP) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  T.stop = function () { running = false; };
  T.settled = function () { return st.mix >= 1; };

  T.init = function (cv) {
    canvas = cv;
    T.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    T.lite = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 2;
    return new Promise(function (resolve) {
      if (!window.THREE) return resolve(false);
      try { R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return resolve(false); }
      R.setClearColor(0, 0);
      scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1, .1, 60); v3 = new THREE.Vector3();
      var img = new Image();
      img.onerror = function () { resolve(false); };
      img.onload = function () {
        P = sample(img, T.lite); M = P.n; D2 = T.lite ? 2600 : 5200; D1 = T.lite ? 1800 : 3600; N = M + D2 + D1; S = M + D2;
        var r = rng(1), i; perm = new Uint32Array(S);
        for (i = 0; i < S; i++) perm[i] = i;
        for (i = S - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
        A.from = new Float32Array(N * 3); A.to = new Float32Array(N * 3); A.cfrom = new Float32Array(N * 4); A.cto = new Float32Array(N * 4);
        A.mfrom = new Float32Array(N * 4); A.mto = new Float32Array(N * 4); A.rand = new Float32Array(N * 4); A.feat = new Float32Array(N * 3);
        for (i = 0; i < N * 4; i++) A.rand[i] = r();
        for (i = 0; i < M * 3; i++) A.feat[i] = P.f[i];
        for (i = 0; i < N; i++) { var a = r() * TAU, rr = 4 + r() * 7; A.from[i * 3] = Math.cos(a) * rr; A.from[i * 3 + 1] = (r() - .5) * 9; A.from[i * 3 + 2] = -6 + r() * 9; A.mfrom[i * 4] = -9; A.mfrom[i * 4 + 1] = -1; A.mfrom[i * 4 + 2] = .02; A.cfrom[i * 4] = .6; A.cfrom[i * 4 + 1] = .75; A.cfrom[i * 4 + 2] = .9; A.cfrom[i * 4 + 3] = .3; }
        geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(A.to, 3)); geo.setAttribute('aFrom', new THREE.BufferAttribute(A.from, 3));
        geo.setAttribute('aCFrom', new THREE.BufferAttribute(A.cfrom, 4)); geo.setAttribute('aCTo', new THREE.BufferAttribute(A.cto, 4));
        geo.setAttribute('aMFrom', new THREE.BufferAttribute(A.mfrom, 4)); geo.setAttribute('aMTo', new THREE.BufferAttribute(A.mto, 4));
        geo.setAttribute('aRand', new THREE.BufferAttribute(A.rand, 4)); geo.setAttribute('aFeat', new THREE.BufferAttribute(A.feat, 3));
        U = { uTime: { value: 0 }, uMix: { value: 1 }, uProj: { value: 1 }, uBlink: { value: 0 }, uSpeak: { value: 0 }, uScanY: { value: 0 }, uDim: { value: 1 }, uHot: { value: -1 }, uHotAmt: { value: 0 },
          uPulse: { value: 0 }, uTurb: { value: 1 }, uMouseAmt: { value: 1 }, uAspect: { value: 1 }, uCalm: { value: 0 }, uPScale: { value: 3 }, uReveal: { value: 0 },
          uRot: { value: new THREE.Vector2() }, uMouse: { value: new THREE.Vector2(9, 9) }, uPivot: { value: new THREE.Vector3() }, uLid: { value: new THREE.Vector3(P.lid[0], P.lid[1], P.lid[2]) },
          uPulseC: { value: new THREE.Vector3() }, uOffset: { value: new THREE.Vector3() } };
        mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false,
          blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
        var order = new Uint32Array(N), oi = 0;      // draw stars and halo first so the opaque portrait covers what is behind it
        for (i = M + D2; i < N; i++) order[oi++] = i; for (i = M; i < M + D2; i++) order[oi++] = i; for (i = 0; i < M; i++) order[oi++] = i;
        geo.setIndex(new THREE.BufferAttribute(order, 1));
        var pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
        T.ok = true; T.count = N; T.portraitCount = M; T.resize();
        window.addEventListener('pointermove', function (e) {
          mouse[0] = e.clientX / window.innerWidth * 2 - 1; mouse[1] = 1 - e.clientY / window.innerHeight * 2;
          if (e.pointerType !== 'touch') { mouseN[0] = mouse[0]; mouseN[1] = mouse[1]; }
        }, { passive: true });
        document.addEventListener('mouseleave', function () { mouse[0] = 9; mouse[1] = 9; });
        window.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') { mouse[0] = 9; mouse[1] = 9; } }, { passive: true });
        cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); T.stop(); });
        cv.addEventListener('webglcontextrestored', function () { T.start(); });
        resolve(true);
      };
      img.src = window.TWIN_IMG;
    });
  };
})();
