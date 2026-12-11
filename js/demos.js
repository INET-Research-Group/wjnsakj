/* Live project demos. Each one is a small real computation, clearly labelled as a toy model. */
window.Demos = (function () {
  'use strict';
  var C = { ion: '#6fe7dd', ind: '#8a96ff', amb: '#ffbf7a', sil: '#c9d3e2', mute: '#8fa0b8', line: 'rgba(150,190,220,.2)', red: '#ff8f8f', green: '#7ef0a8', ink: '#e6edf7' };
  var MONO = '"IBM Plex Mono",ui-monospace,monospace', cur = null, raf = 0, cv, g, W = 0, H = 0, last = 0, reduced = false, uid = 0;

  function txt(s, x, y, col, al, sz, wt) { g.font = (wt || 400) + ' ' + (sz || 11) + 'px ' + MONO; g.fillStyle = col || C.mute; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
  function line(x0, y0, x1, y1, col, w, dash, off) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = w || 1; g.setLineDash(dash || []); g.lineDashOffset = off || 0; g.stroke(); g.setLineDash([]); }
  function dot(x, y, r, col, glow) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = col; if (glow) { g.shadowColor = col; g.shadowBlur = glow; } g.fill(); g.shadowBlur = 0; }
  function bar(x, y, w, h, frac, col, label, val) { g.fillStyle = 'rgba(150,190,220,.1)'; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h); txt(label, x, y - 9, C.mute); txt(val, x + w, y - 9, C.ink, 'right'); }
  function btn(ctl, label, fn, primary) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (primary) b.className = 'pri'; b.addEventListener('click', function () { fn(b); }); ctl.appendChild(b); return b; }
  function slider(ctl, label, min, max, val, step, fn) {
    var id = 'demo-s' + (++uid), w = document.createElement('label'); w.className = 'sl'; w.htmlFor = id;
    var sp = document.createElement('span'); sp.textContent = label; var i = document.createElement('input'); i.type = 'range'; i.id = id; i.min = min; i.max = max; i.step = step; i.value = val;
    i.addEventListener('input', function () { fn(+i.value); }); w.appendChild(sp); w.appendChild(i); ctl.appendChild(w); return i;
  }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var defs = {};

  /* ---------- COMO-RL: max-flow metabolism + tabular Q-learning over gene pairs ---------- */
  defs.como = function (x) {
    var NODES = { S: [.07, .5, 'uptake'], A: [.23, .5, 'A'], B: [.43, .17, 'B'], C: [.43, .83, 'C'], D: [.65, .25, 'D'], M: [.65, .78, 'M'], BIO: [.9, .25, 'growth'], MED: [.9, .78, 'mediator'] };
    var ids = Object.keys(NODES), ix = {}; ids.forEach(function (k, i) { ix[k] = i; });
    var EDGES = [['S', 'A', 10, 0], ['A', 'B', 6, 1], ['A', 'C', 6, 2], ['B', 'D', 5, 3], ['C', 'D', 4, 4], ['B', 'M', 4, 5], ['C', 'M', 3, 6], ['D', 'BIO', 8, 7], ['M', 'MED', 6, 0]];
    function solve(ko) {
      var n = ids.length, cap = [], fl = [], i;
      for (i = 0; i < n; i++) { cap.push(new Array(n).fill(0)); fl.push(new Array(n).fill(0)); }
      EDGES.forEach(function (e) { if (!(e[3] && ko.indexOf(e[3]) >= 0)) cap[ix[e[0]]][ix[e[1]]] = e[2]; });
      function maxflow(s, t) {
        var total = 0;
        for (;;) {
          var prev = new Array(n).fill(-1), q = [s]; prev[s] = s;
          while (q.length && prev[t] < 0) { var u = q.shift(); for (var v = 0; v < n; v++) if (prev[v] < 0 && cap[u][v] - fl[u][v] > 1e-9) { prev[v] = u; q.push(v); } }
          if (prev[t] < 0) return total;
          var f = 1e9, v2; for (v2 = t; v2 !== s; v2 = prev[v2]) f = Math.min(f, cap[prev[v2]][v2] - fl[prev[v2]][v2]);
          for (v2 = t; v2 !== s; v2 = prev[v2]) { fl[prev[v2]][v2] += f; fl[v2][prev[v2]] -= f; }
          total += f;
        }
      }
      var bio = maxflow(ix.S, ix.BIO), med = maxflow(ix.S, ix.MED);     // growth first, like FBA; the rest leaks to the mediator
      return { bio: bio, med: med, flux: EDGES.map(function (e) { return Math.max(0, fl[ix[e[0]]][ix[e[1]]]); }) };
    }
    var WT = solve([]);
    function reward(r) { return (WT.med - r.med) / WT.med - 2 * Math.max(0, .8 - r.bio / WT.bio); }
    var ko = [], res = WT, Q, ep, eps, hist, learning = false, acc = 0, best, G = 7, rnd = rng(4);
    function reset() { Q = []; for (var i = 0; i <= G; i++) Q.push(new Array(G + 1).fill(0)); ep = 0; eps = 1; hist = []; best = null; }
    function argmax(row, skip) { var b = -1, bv = -1e9; for (var a = 1; a <= G; a++) if (a !== skip && row[a] > bv) { bv = row[a]; b = a; } return b; }
    function episode() {
      var a1 = rnd() < eps ? 1 + Math.floor(rnd() * G) : argmax(Q[0]), a2 = rnd() < eps ? 1 + Math.floor(rnd() * G) : argmax(Q[a1], a1);
      var pair = a1 === a2 ? [a1] : [a1, a2], r = solve(pair), rw = reward(r);
      Q[a1][a2] += .4 * (rw - Q[a1][a2]); Q[0][a1] += .4 * (Math.max.apply(null, Q[a1].slice(1)) - Q[0][a1]);
      ep++; eps = Math.max(.06, 1 - ep / 300); hist.push(rw); ko = pair; res = r;
      var g1 = argmax(Q[0]), g2 = argmax(Q[g1], g1); best = [g1, g2];
      if (ep >= 420) { learning = false; ko = best.slice(); res = solve(ko); go.textContent = 'Learn again'; }
    }
    reset();
    var go = btn(x.ctl, 'Let the agent learn', function (b) { if (ep >= 420) reset(); learning = !learning; b.textContent = learning ? 'Pause' : (ep ? 'Resume' : 'Let the agent learn'); }, true);
    btn(x.ctl, 'Wild type', function () { learning = false; ko = []; res = WT; go.textContent = ep ? 'Resume' : 'Let the agent learn'; });
    var hit = [];
    x.canvas.onclick = function (e) {
      var r = x.canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, bestd = 22, gi = 0;
      hit.forEach(function (h) { var d = Math.hypot(h[0] - px, h[1] - py); if (d < bestd) { bestd = d; gi = h[2]; } });
      if (!gi) return; learning = false; go.textContent = ep ? 'Resume' : 'Let the agent learn';
      var k = ko.indexOf(gi); if (k >= 0) ko.splice(k, 1); else { if (ko.length >= 2) ko.shift(); ko.push(gi); }
      res = solve(ko);
    };
    return { draw: function (g2, W2, H2, t, dt) {
      if (learning) { acc += dt; while (acc > .03) { acc -= .03; if (learning) episode(); } }
      var nw = W2 * (W2 < 520 ? 1 : .66), nh = W2 < 520 ? H2 * .6 : H2; hit = [];
      function P(k) { return [NODES[k][0] * nw, NODES[k][1] * nh]; }
      EDGES.forEach(function (e, i) {
        var a = P(e[0]), b = P(e[1]), f = res.flux[i], dead = e[3] && ko.indexOf(e[3]) >= 0, col = e[1] === 'MED' || e[1] === 'M' ? C.amb : C.ion;
        line(a[0], a[1], b[0], b[1], dead ? 'rgba(255,143,143,.55)' : C.line, 1, dead ? [3, 5] : []);
        if (f > 0.01 && !dead) line(a[0], a[1], b[0], b[1], col, 1 + f * .55, [2 + f, 9], reduced ? 0 : -t * (18 + f * 9));
        if (e[3]) { var mx = a[0] + (b[0] - a[0]) * .5, my = a[1] + (b[1] - a[1]) * .5 + (e[0] === 'A' || e[1] === 'BIO' ? -13 : 0); if (e[0] === 'B' && e[1] === 'M') { mx -= nw * .05; my -= nh * .11; } if (e[0] === 'C' && e[1] === 'D') { mx -= nw * .05; my += nh * .11; }
          g.fillStyle = dead ? 'rgba(255,143,143,.18)' : 'rgba(10,17,32,.9)'; g.strokeStyle = dead ? C.red : C.line; g.lineWidth = 1; g.beginPath(); g.rect(mx - 15, my - 9, 30, 18); g.fill(); g.stroke();
          txt((dead ? '✕' : '') + 'g' + e[3], mx, my, dead ? C.red : C.sil, 'center', 10.5); hit.push([mx, my, e[3]]); }
      });
      ids.forEach(function (k) { var p = P(k), sink = k === 'BIO' || k === 'MED'; dot(p[0], p[1], sink ? 9 : 6, k === 'MED' ? C.amb : k === 'BIO' ? C.green : C.sil, sink ? 14 : 0); txt(NODES[k][2], p[0], p[1] + (sink ? 22 : -15), C.mute, 'center', 10.5); });
      var px = W2 < 520 ? 14 : nw + 6, py = W2 < 520 ? nh + 18 : 34, pw = W2 < 520 ? W2 - 28 : W2 - nw - 22, rw = reward(res);
      bar(px, py, pw, 6, res.bio / WT.bio, C.green, 'growth flux', res.bio.toFixed(0) + ' / ' + WT.bio);
      bar(px, py + 34, pw, 6, res.med / 6, C.amb, 'mediator flux', res.med.toFixed(0));
      txt('reward', px, py + 62); txt(rw.toFixed(2), px + pw, py + 62, rw > .9 ? C.green : C.ink, 'right', 12, 500);
      txt('knocked out', px, py + 82); txt(ko.length ? ko.map(function (k) { return 'g' + k; }).join(' + ') : 'none', px + pw, py + 82, C.ink, 'right');
      if (W2 >= 520 || H2 - py > 150) {
        var sy = py + 108, sh = Math.min(54, H2 - sy - 34); txt('episode ' + ep + ' · ε ' + eps.toFixed(2), px, sy - 8);
        g.strokeStyle = C.line; g.strokeRect(px, sy + 4, pw, sh);
        if (hist.length > 1) { g.beginPath(); var n = hist.length, win = 12; for (var i = 0; i < n; i++) { var s = 0, c = 0; for (var j = Math.max(0, i - win); j <= i; j++) { s += hist[j]; c++; } var yy = sy + 4 + sh - (Math.max(-.6, s / c) + .6) / 1.6 * sh, xx = px + i / 419 * pw; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.strokeStyle = C.ion; g.lineWidth = 1.5; g.stroke(); }
        if (best) txt('greedy policy: g' + best[0] + ' + g' + best[1], px, sy + sh + 20, best[0] + best[1] === 11 && best[0] * best[1] === 30 ? C.green : C.sil);
      }
      x.state.textContent = learning ? 'Q-learning · episode ' + ep : (ko.length ? 'knockout applied' : 'wild type');
    } };
  };

  /* ---------- Twin-driven safe exploration: three paths, an exploring agent, a gateway that asks the twin first ---------- */
  defs.dtsafe = function (x) {
    var cap = [10, 7, 5], base = [8, 12, 6], SLA = 45, ACT = [[1, 0, 0], [.7, .3, 0], [.6, .2, .2], [.5, .5, 0], [.5, .3, .2], [.4, .4, .2], [.4, .2, .4], [.3, .5, .2], [.2, .6, .2], [.34, .33, .33], [.1, .3, .6], [0, .5, .5]];
    var err = .04, surge = 0, step = 0, acc = 0, rnd = rng(8), val = ACT.map(function () { return 0; }), cnt = ACT.map(function () { return 0; });
    var hist = [], vG = 0, vR = 0, lastD = 9.5, lastA = ACT[4], verdict = 0, flash = 0, pred = 0, meas = 0, pk = [];
    function lat(w, d, caps, noise) { var L = 0; for (var i = 0; i < 3; i++) { if (!w[i]) continue; var rho = d * w[i] / caps[i]; L += w[i] * (rho >= .97 ? 400 : base[i] + 22 * rho / (1 - rho)); } return L + (noise ? (rnd() + rnd() + rnd() - 1.5) * 4 : 0); }
    function tick() {
      step++; if (surge > 0) surge--;
      var d = 9.5 + 2.5 * Math.sin(step / 46 * 6.2832) + (surge > 0 ? 3.5 : 0) + (rnd() - .5); lastD = d;
      var twinCap = [cap[0] * (1 + err), cap[1] * (1 - err * .8), cap[2] * (1 + err)];
      var a, i, explore = rnd() < .34;
      if (explore) a = Math.floor(rnd() * ACT.length); else { a = 0; for (i = 1; i < ACT.length; i++) if (val[i] > val[a] || !cnt[a]) a = i; }
      var raw = lat(ACT[a], d, cap, true);
      pred = lat(ACT[a], d, twinCap, false);
      var ex = a; verdict = 1;
      if (pred > SLA * .9) { verdict = -1; cnt[a]++; val[a] += (-pred - val[a]) / Math.min(cnt[a], 12); ex = 0; var bp = 1e9; for (i = 0; i < ACT.length; i++) { var p = lat(ACT[i], d, twinCap, false); if (p < bp) { bp = p; ex = i; } } }
      meas = ex === a ? raw : lat(ACT[ex], d, cap, true); flash = 1; lastA = ACT[ex];
      cnt[ex]++; val[ex] += (-meas - val[ex]) / Math.min(cnt[ex], 12);
      if (raw > SLA) vR++; if (meas > SLA) vG++;
      hist.push([Math.min(raw, 120), Math.min(meas, 120)]); if (hist.length > 150) hist.shift();
      for (i = 0; i < 3; i++) if (rnd() < lastA[i] * 1.6) pk.push([i, 0]);
    }
    slider(x.ctl, 'Twin calibration error', 0, 30, 4, 1, function (v) { err = v / 100; });
    btn(x.ctl, 'Traffic surge', function () { surge = 40; });
    btn(x.ctl, 'Reset counters', function () { step = 0; vG = 0; vR = 0; hist = []; });
    for (var w0 = 0; w0 < 60; w0++) tick();
    step = 0; vG = 0; vR = 0;
    return { draw: function (g2, W2, H2, t, dt) {
      acc += dt; while (acc > .13) { acc -= .13; tick(); }
      flash = Math.max(0, flash - dt * 3);
      var th = H2 * .5, sx = W2 * .1, ex2 = W2 * .9, cy = th * .52, ys = [cy - th * .3, cy, cy + th * .3];
      for (var i = 0; i < 3; i++) {
        var rho = Math.min(1, lastD * lastA[i] / cap[i]), col = rho > .9 ? C.red : rho > .7 ? C.amb : C.ion;
        g.beginPath(); g.moveTo(sx, cy); g.bezierCurveTo(W2 * .3, ys[i], W2 * .7, ys[i], ex2, cy); g.strokeStyle = lastA[i] ? col : C.line; g.globalAlpha = lastA[i] ? .35 + .5 * lastA[i] : 1; g.lineWidth = 1 + lastA[i] * 5; g.stroke(); g.globalAlpha = 1;
        txt('path ' + (i + 1) + ' · ' + Math.round(lastA[i] * 100) + '%', W2 * .5, ys[i] + (i === 0 ? -11 : i === 2 ? 12 : -10), C.mute, 'center', 10.5);
      }
      for (var k = pk.length - 1; k >= 0; k--) { var p = pk[k]; p[1] += dt * (reduced ? 0 : .8); if (p[1] > 1) { pk.splice(k, 1); continue; } var u = p[1], y = ys[p[0]], bx = Math.pow(1 - u, 3) * sx + 3 * (1 - u) * (1 - u) * u * W2 * .3 + 3 * (1 - u) * u * u * W2 * .7 + u * u * u * ex2, by = Math.pow(1 - u, 3) * cy + 3 * (1 - u) * (1 - u) * u * y + 3 * (1 - u) * u * u * y + u * u * u * cy; dot(bx, by, 1.8, C.ink); }
      if (pk.length > 160) pk.splice(0, pk.length - 160);
      var gc = verdict < 0 ? C.amb : C.green;
      g.strokeStyle = gc; g.lineWidth = 1.5 + flash * 2; g.strokeRect(sx - 16, cy - 16, 32, 32); dot(sx, cy, 4 + flash * 3, gc, 12 * flash); dot(ex2, cy, 7, C.sil);
      txt('gateway', sx, cy + 30, C.mute, 'center', 10.5); txt('server', ex2, cy + 22, C.mute, 'center', 10.5);
      txt(verdict < 0 ? 'twin says no: replaced' : 'twin says safe', sx - 16, cy - 28, gc, 'left', 10.5);
      txt('twin ' + pred.toFixed(0) + ' ms → measured ' + meas.toFixed(0) + ' ms', W2 - 12, 12, C.mute, 'right', 10.5);
      var cx0 = 14, cw = W2 - 28, cy0 = th + 26, ch = H2 - cy0 - 46;
      g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(cx0, cy0, cw, ch);
      var ySLA = cy0 + ch - SLA / 120 * ch; line(cx0, ySLA, cx0 + cw, ySLA, C.red, 1, [4, 4]); txt('SLA ' + SLA + ' ms', cx0 + 4, ySLA - 8, C.red, 'left', 10);
      [0, 1].forEach(function (s) { g.beginPath(); hist.forEach(function (h, j) { var xx = cx0 + j / 149 * cw, yy = cy0 + ch - h[s] / 120 * ch; if (j) g.lineTo(xx, yy); else g.moveTo(xx, yy); }); g.strokeStyle = s ? C.ion : 'rgba(255,191,122,.55)'; g.lineWidth = s ? 1.8 : 1; g.stroke(); });
      var n = Math.max(1, step), by2 = H2 - 22;
      txt('SLA violations', cx0, by2, C.mute); txt('no gateway ' + (vR / n * 100).toFixed(1) + '%', cx0 + cw * .36, by2, C.amb); txt('with gateway ' + (vG / n * 100).toFixed(1) + '%', cx0 + cw, by2, C.ion, 'right', 11, 500);
      x.state.textContent = 'step ' + step + ' · twin error ' + Math.round(err * 100) + '%';
    } };
  };

  /* ---------- Skintelix: every number here is a reported result ---------- */
  defs.skintelix = function (x) {
    var stage = 0, auto = !reduced, hold = 0, prog = 1, names = ['Curate the data', 'Fine-tune three CNNs', 'Tune with Optuna', 'Stack with LightGBM'], bs = [];
    names.forEach(function (n, i) { bs.push(btn(x.ctl, (i + 1) + ' ' + n, function () { auto = false; set(i); }, i === 0)); });
    function set(i) { stage = i; prog = reduced ? 1 : 0; bs.forEach(function (b, j) { b.className = j === i ? 'pri' : ''; }); }
    return { draw: function (g2, W2, H2, t, dt) {
      prog = Math.min(1, prog + dt * 1.4); var e = 1 - Math.pow(1 - prog, 3);
      if (auto) { hold += dt; if (hold > 3.2) { hold = 0; set((stage + 1) % 4); } }
      var small = W2 < 520, L = 16, top = Math.max(30, (H2 - 250) / 2);
      if (stage === 0) {
        var bw = W2 - 32, f = 27230 / 37640;
        txt('images collected', L, top); g.fillStyle = 'rgba(150,190,220,.22)'; g.fillRect(L, top + 12, bw, 22); txt('37,640', L + bw - 6, top + 23, C.ink, 'right', 12, 500);
        txt('after perceptual-hash deduplication', L, top + 62); g.fillStyle = C.ion; g.globalAlpha = .85; g.fillRect(L, top + 74, bw * (1 - (1 - f) * e), 22); g.globalAlpha = 1; txt('27,230 unique', L + 8, top + 85, '#05080f', 'left', 12, 500);
        txt((10410 * e).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' duplicates removed', L + bw, top + 110, C.amb, 'right');
        var cw = (bw - 7 * 6) / 8; for (var c = 0; c < 8; c++) { g.strokeStyle = C.line; g.strokeRect(L + c * (cw + 6), top + 140, cw, 30); txt('class ' + (c + 1), L + c * (cw + 6) + cw / 2, top + 155, C.mute, 'center', small ? 8 : 10); }
        txt('8 skin-condition classes · CLAHE contrast normalisation · resized to 512×512', L, top + 196, C.mute, 'left', small ? 9 : 11);
      } else {
        var ax0 = small ? 46 : 150, ax1 = W2 - (small ? 20 : 150), lo = 70, hi = 95, mods = ['ConvNeXt', 'EfficientNet', 'ResNet'], rowH = Math.min(46, (H2 - 150) / 3);
        function X(v) { return ax0 + (v - lo) / (hi - lo) * (ax1 - ax0); }
        for (var v = 70; v <= 95; v += 5) { line(X(v), top, X(v), top + rowH * 3 + 46, C.line); txt(v + '%', X(v), top - 12, C.mute, 'center', 10); }
        var a = stage === 1 ? [76, 81] : [76 + 11 * (stage === 2 ? e : 1), 81 + 8 * (stage === 2 ? e : 1)];
        mods.forEach(function (m, i) {
          var y = top + 14 + i * rowH; txt(m, small ? X(lo) : ax0 - 12, small ? y - 12 : y + 5, C.sil, small ? 'left' : 'right');
          g.fillStyle = 'rgba(111,231,221,.28)'; g.fillRect(X(a[0]), y, X(a[1]) - X(a[0]), 10); g.fillStyle = C.ion; g.fillRect(X(a[0]), y, 2, 10); g.fillRect(X(a[1]) - 2, y, 2, 10);
          if (stage === 3) { var my = top + 14 + 3 * rowH + 20; g.beginPath(); g.moveTo(X(a[1]), y + 5); g.quadraticCurveTo(X(90.9), y + 5, X(90.9), my - 8); g.strokeStyle = C.amb; g.globalAlpha = .5; g.setLineDash([3, 6]); g.lineDashOffset = reduced ? 0 : -t * 24; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
        });
        var by = top + 14 + 3 * rowH + 20;
        txt(stage === 1 ? 'pretrained, fine-tuned: 76–81% across the three models' : 'after Optuna, 30 trials per model: 87–89%', (ax0 + ax1) / 2, by + (stage === 3 ? 34 : 4), C.sil, 'center', small ? 9.5 : 11);
        if (stage === 3) { var px = X(70 + 20.9 * e); line(X(70), by, px, by, C.amb, 3); dot(px, by, 6, C.amb, 16); txt('LightGBM meta-learner', small ? X(lo) : ax0 - 12, small ? by - 14 : by, C.amb, small ? 'left' : 'right'); txt((70 + 20.9 * e).toFixed(1) + '% accuracy · 0.861 macro-F1', px - 10, by + 16, C.ink, 'right', 12, 500); }
      }
      x.state.textContent = 'stage ' + (stage + 1) + ' of 4 · reported results';
    } };
  };

  /* ---------- Predictive maintenance: synthetic engine, rolling detector ---------- */
  defs.pm = function (x) {
    var wear = 1, noise = 1, seed = 31, rnd, data, z, t0, alarm, fail, n, acc = 0, ema, mu, sd, runs, lead = null;
    function start() { rnd = rng(seed++); data = [[], [], []]; z = []; n = 0; alarm = -1; fail = -1; t0 = 70 + Math.floor(rnd() * 50); ema = [0, 0, 0]; mu = [0, 0, 0]; sd = [1, 1, 1]; runs = 0; }
    function tick() {
      if (fail >= 0) { if (n - fail > 26) start(); n++; return; }
      var age = Math.max(0, n - t0), gdeg = Math.pow(age / 60, 1.7) * wear, k = [1, -.7, .5], s = 0;
      for (var c = 0; c < 3; c++) {
        var v = k[c] * gdeg * 3 + (rnd() + rnd() + rnd() - 1.5) * .9 * noise + Math.sin(n / 9 + c) * .25; data[c].push(v);
        if (n < 40) { mu[c] += v / 40; } else if (n === 40) { var q = 0; for (var j = 0; j < 40; j++) q += Math.pow(data[c][j] - mu[c], 2); sd[c] = Math.sqrt(q / 40) || 1; }
        ema[c] += (v - ema[c]) * .18; if (n > 40) s += Math.abs(ema[c] - mu[c]) / sd[c] / 3;
      }
      z.push(s); if (n > 40 && s > 1.6) runs++; else runs = 0;
      if (alarm < 0 && runs >= 5) alarm = n;
      if (gdeg * 3 > 7.5) { fail = n; lead = alarm >= 0 ? fail - alarm : 0; }
      n++;
    }
    slider(x.ctl, 'Wear rate', 4, 30, 10, 1, function (v) { wear = v / 10; });
    slider(x.ctl, 'Sensor noise', 2, 30, 10, 1, function (v) { noise = v / 10; });
    btn(x.ctl, 'New engine', start);
    start(); for (var w0 = 0; w0 < 90; w0++) tick();
    return { draw: function (g2, W2, H2, t, dt) {
      acc += dt; while (acc > .06) { acc -= .06; tick(); }
      var L = 14, w = W2 - 28, win = 220, len = data[0].length, from = Math.max(0, len - win), cols = [C.ion, C.ind, C.sil], hh = (H2 - 96) / 4;
      function X(i) { return L + (i - from) / win * w; }
      for (var c = 0; c < 4; c++) {
        var y0 = 22 + c * (hh + 8), arr = c < 3 ? data[c] : z, sc = c < 3 ? hh / 18 : hh / 5, mid = c < 3 ? y0 + hh / 2 : y0 + hh;
        g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(L, y0, w, hh); txt(c < 3 ? 'sensor ' + (c + 1) : 'fused health index', L + 5, y0 + 9, C.mute, 'left', 10);
        g.save(); g.beginPath(); g.rect(L, y0, w, hh); g.clip(); g.beginPath();
        for (var i = from; i < arr.length; i++) { var yy = mid - arr[i] * sc; if (i === from) g.moveTo(X(i), yy); else g.lineTo(X(i), yy); }
        g.strokeStyle = c < 3 ? cols[c] : C.amb; g.lineWidth = c < 3 ? 1.1 : 1.8; g.stroke();
        if (c === 3) line(L, mid - 1.6 * sc, L + w, mid - 1.6 * sc, C.amb, 1, [3, 5]);
        g.restore();
      }
      var bot = 22 + 4 * (hh + 8) - 8;
      if (alarm >= from) { line(X(alarm), 22, X(alarm), bot, C.amb, 1.5); txt('early warning', X(alarm) + 5, 14, C.amb, 'left', 10.5); }
      if (fail >= from && fail >= 0) { line(X(fail), 22, X(fail), bot, C.red, 1.5); txt('failure', X(fail) - 5, 14, C.red, 'right', 10.5); }
      txt(lead == null ? 'waiting for the first failure' : 'last engine: warning ' + lead + ' cycles before failure', L, H2 - 16, lead ? C.green : C.mute, 'left', 11, 500);
      x.state.textContent = 'synthetic engine · cycle ' + n;
    } };
  };

  /* ---------- Wavefront alignment, computed on the visitor's own sequences ---------- */
  defs.wfa = function (x) {
    var A = 'GATTACAGATTACACCTGAGC', Bq = 'GATTACCGATTTACACTGAGC', R = null, shown = 0, acc = 0, rnd = rng(12);
    function clean(s) { return s.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 34); }
    function run() {
      var a = A, b = Bq, n = a.length, m = b.length, cells = {}, order = [], wf = {}, s = 0, lo = 0, hi = 0, guard = 0;
      function ext(k, j) { var i = j - k; while (i < n && j < m && a[i] === b[j]) { mark(i, j, s); i++; j++; } mark(i, j, s); return j; }
      function mark(i, j, sc) { var key = i + ',' + j; if (!(key in cells)) { cells[key] = sc; order.push([i, j, sc]); } }
      wf[0] = ext(0, 0);
      while (!(wf[m - n] != null && wf[m - n] >= m) && guard++ < 400) {
        s++; var nw = {}, k;
        for (k = lo - 1; k <= hi + 1; k++) {
          var c = [wf[k - 1] != null ? wf[k - 1] + 1 : -1, wf[k] != null ? wf[k] + 1 : -1, wf[k + 1] != null ? wf[k + 1] : -1], j = -1;
          for (var q = 0; q < 3; q++) if (c[q] >= 0 && c[q] <= m && c[q] - k >= 0 && c[q] - k <= n && c[q] > j) j = c[q];
          if (j < 0) continue;
          nw[k] = ext(k, j);
        }
        wf = nw; lo--; hi++;
      }
      var dp = [], i2, j2; for (i2 = 0; i2 <= n; i2++) { dp.push([i2]); for (j2 = 1; j2 <= m; j2++) dp[i2][j2] = i2 === 0 ? j2 : Math.min(dp[i2 - 1][j2] + 1, dp[i2][j2 - 1] + 1, dp[i2 - 1][j2 - 1] + (a[i2 - 1] === b[j2 - 1] ? 0 : 1)); }
      R = { n: n, m: m, order: order, s: s, dp: dp[n][m], total: (n + 1) * (m + 1) }; shown = reduced ? s : 0; acc = 0;
    }
    function field(label, val, fn) { var id = 'demo-f' + (++uid), w = document.createElement('label'); w.className = 'tf'; w.htmlFor = id; var sp = document.createElement('span'); sp.textContent = label; var i = document.createElement('input'); i.type = 'text'; i.id = id; i.value = val; i.maxLength = 34; i.spellcheck = false; i.addEventListener('input', function () { var v = clean(i.value); if (v) { fn(v); run(); } }); w.appendChild(sp); w.appendChild(i); x.ctl.appendChild(w); return i; }
    var fa = field('Sequence A', A, function (v) { A = v; }), fb = field('Sequence B', Bq, function (v) { Bq = v; });
    btn(x.ctl, 'Mutate B', function () { var p = Math.floor(rnd() * Bq.length), al = 'ACGT', ch = al[Math.floor(rnd() * 4)], r = rnd(); Bq = r < .5 ? Bq.slice(0, p) + ch + Bq.slice(p + 1) : r < .75 && Bq.length < 34 ? Bq.slice(0, p) + ch + Bq.slice(p) : Bq.length > 4 ? Bq.slice(0, p) + Bq.slice(p + 1) : Bq; fb.value = Bq; run(); });
    btn(x.ctl, 'Replay', function () { shown = 0; acc = 0; }, true);
    run();
    return { draw: function (g2, W2, H2, t, dt) {
      acc += dt; if (acc > .32 && shown < R.s) { acc = 0; shown++; }
      var pad = 26, gw = W2 - pad - 14, gh = H2 - pad - 44, cs = Math.max(3, Math.min(gw / (R.m + 1), gh / (R.n + 1), 20)), ox = pad + (gw - cs * (R.m + 1)) / 2, oy = pad, i, touched = 0;
      g.fillStyle = 'rgba(150,190,220,.07)'; g.fillRect(ox, oy, cs * (R.m + 1), cs * (R.n + 1));
      g.strokeStyle = 'rgba(150,190,220,.08)'; g.lineWidth = 1; g.beginPath();
      for (i = 0; i <= R.m + 1; i++) { g.moveTo(ox + i * cs, oy); g.lineTo(ox + i * cs, oy + cs * (R.n + 1)); }
      for (i = 0; i <= R.n + 1; i++) { g.moveTo(ox, oy + i * cs); g.lineTo(ox + cs * (R.m + 1), oy + i * cs); } g.stroke();
      R.order.forEach(function (c) { if (c[2] > shown) return; touched++; var f = R.s ? c[2] / R.s : 0, fresh = c[2] === shown; g.fillStyle = fresh ? C.ink : 'rgb(' + Math.round(111 + (138 - 111) * f) + ',' + Math.round(231 + (150 - 231) * f) + ',' + Math.round(221 + (255 - 221) * f) + ')'; g.globalAlpha = fresh ? 1 : .8; g.fillRect(ox + c[1] * cs + 1, oy + c[0] * cs + 1, cs - 1.5, cs - 1.5); }); g.globalAlpha = 1;
      if (cs >= 9) { for (i = 0; i < R.m; i++) txt(Bq[i], ox + (i + .5) * cs, oy - 9, C.mute, 'center', Math.min(11, cs - 1)); for (i = 0; i < R.n; i++) txt(A[i], ox - 9, oy + (i + .5) * cs, C.mute, 'center', Math.min(11, cs - 1)); }
      var by = H2 - 18, done = shown >= R.s;
      txt('wavefront score ' + shown + (done ? ' · edit distance ' + R.s + (R.s === R.dp ? ' (matches full DP)' : ' (DP says ' + R.dp + ')') : ''), 14, by - 16, done ? C.green : C.sil, 'left', 11, 500);
      txt('cells touched: ' + touched + ' of ' + R.total + ' (' + (touched / R.total * 100).toFixed(0) + '% of the full matrix)', 14, by, C.mute);
      x.state.textContent = 'classic WFA · ' + R.n + ' × ' + R.m;
    } };
  };

  function size() { var dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = Math.round(W < 520 ? W * .92 : Math.min(W * .6, 430)); cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function loop(now) { raf = requestAnimationFrame(loop); if (!cur || document.hidden) { last = now; return; } var dt = Math.min(.05, (now - last) / 1000); last = now; cur.t += dt; frame(dt); }
  function frame(dt) { g.clearRect(0, 0, W, H); cur.draw(g, W, H, cur.t, dt); }
  function unmount() { cancelAnimationFrame(raf); raf = 0; if (cv) cv.onclick = null; cur = null; }
  function mount(id, els) {
    unmount(); cv = els.canvas; g = cv.getContext('2d'); reduced = !!els.reduced; els.ctl.innerHTML = ''; size();
    cur = defs[id]({ ctl: els.ctl, state: els.state, canvas: cv }); cur.t = 0; last = performance.now(); frame(0); raf = requestAnimationFrame(loop);
  }
  window.addEventListener('resize', function () { if (cur) { size(); frame(0); } });
  return { mount: mount, unmount: unmount, step: function (dt) { if (cur) { cur.t += dt; frame(dt); } } };
})();
