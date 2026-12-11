/* Orchestration: views, navigation around the twin, panels, labels pinned to 3D anchors, boot sequence. */
(function () {
  'use strict';
  var D = window.BT, T = window.Twin, doc = document, body = doc.body;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var NAV = [['about', 'About', 'The human behind the research'], ['research', 'Research', 'Six domains in orbit'], ['projects', 'Projects', 'Live demos you can run'], ['publications', 'Publications', 'Six manuscripts, status marked'], ['skills', 'Skills', 'A connected knowledge graph'], ['journey', 'Journey', 'Experience and leadership'], ['contact', 'Contact', 'Open a channel']];
  var VIEWS = ['home'].concat(NAV.map(function (n) { return n[0]; }));
  var KIND = { Research: '#6fe7dd', Education: '#c9d3e2', Leadership: '#8a96ff', Honour: '#ffbf7a', Selected: '#ffbf7a', Publication: '#7ef0a8', Training: '#9fd0ff', Teaching: '#c9a8ff', Service: '#c9d3e2' };
  var view = 'home', mobile = false, focusId = null, labels = [], curProject = 0, curStation = D.journey.length - 2, sayTimer = 0, pending = null, pokeN = 0, lastW = 0, lastH = 0, bootT = [], catFilter = null;
  var catCol = {}; Object.keys(D.skillCats).forEach(function (k) { catCol[k] = D.skillCats[k][1]; });
  D.journey.forEach(function (s) { s.color = KIND[s.kind] || '#6fe7dd'; });

  /* ---------- layout shared by CSS and the 3D stage ---------- */
  function measure() {
    var W = window.innerWidth, H = window.innerHeight; lastW = W; lastH = H;
    mobile = W < 860 || W / H < 1.05; body.classList.toggle('m', mobile);
    var gut = Math.max(16, Math.min(48, W * .032)), tx = Math.max(.5, Math.min(.6, (W - .4 * H - 200) / W));
    body.style.setProperty('--tx', tx.toFixed(4)); body.style.setProperty('--heroW', Math.max(230, tx * W - .3 * H - gut - 12) + 'px');
    return { W: W, H: H, tx: tx, gut: gut };
  }
  function scene(v) {
    var m = measure(), W = m.W, H = m.H, vis = T.vis();
    function wx(px) { return (px / W - .5) * vis.w; } function wy(py) { return (.5 - py / H) * vis.h; } function ws(px) { return px / H * vis.h; }
    var left = 268 + m.gut + 24, mid = wx((left + W - m.gut) / 2), free = W - left - m.gut;
    switch (v) {
      case 'home': return mobile ? ['portrait', { cx: 0, cy: wy(H * .285), scale: ws(Math.min(H * .47, W * 1.25)), halo: 'orbit', rx: ws(W * .47), ry: ws(H * .235) }, { mouseAmt: .7 }]
        : ['portrait', { cx: wx(m.tx * W), cy: wy(H * .5), scale: ws(H * .8), halo: 'orbit', rx: ws(H * .4), ry: ws(H * .44) }, { mouseAmt: .8 }];
      case 'about': case 'contact': return mobile ? ['portrait', { cx: 0, cy: wy(H * .235), scale: ws(H * .33), halo: v === 'contact' ? 'rings' : 'none' }, { mouseAmt: .7 }]
        : ['portrait', { cx: wx(W * .235), cy: wy(H * .52), scale: ws(H * .72), halo: v === 'contact' ? 'rings' : 'none' }, { mouseAmt: .8 }];
      case 'research': return mobile ? ['galaxy', { cx: 0, cy: wy(H * .31), rx: ws(W * .35), ey: ws(H * .135), rz: .6, items: D.domains }, {}]
        : ['galaxy', { cx: mid, cy: wy(H * .47), rx: Math.min(2.55, ws(free * .37)), ey: ws(H * .2), rz: 1.1, items: D.domains }, {}];
      case 'publications': var gx = mobile ? ws(W * .31) : Math.min(1.5, ws(free * .29)), sw = gx * .62;
        return ['papers', { cx: mobile ? 0 : mid, cy: mobile ? wy(H * .27) : wy(H * .45), cols: 3, gx: gx, gy: sw * 1.3 + (mobile ? .26 : .42), sw: sw, items: D.pubs }, {}];
      case 'skills': var k = mobile ? ws(W * .94) / 6.7 : Math.min(ws(free) / 7.1, ws(H * .7) / 4.5);
        return ['graph', { cx: mobile ? 0 : mid, cy: mobile ? wy(H * .28) : wy(H * .5), k: k, nodes: D.skills, edges: D.skillEdges, colors: catCol }, {}];
      case 'journey': var sp = mobile ? .95 : 1.3;
        return ['helix', { cx: 0, cy: mobile ? wy(H * .275) : wy(H * .29), sp: sp, hr: mobile ? .24 : .36, items: D.journey }, { offset: [-curStation * sp, 0, 0], rotAmp: .5 }];
      default: return ['network', { cx: 0, cy: 0, w: vis.w * .95, h: vis.h * .8 }, { dim: .1, offset: [0, 0, -1.6], mouseAmt: .5 }];
    }
  }

  /* ---------- the twin speaks ---------- */
  function speaking(on) { body.classList.toggle('speaking', on); if (T.ok) T.speak(on); $('#status-text').textContent = on ? 'twin speaking' : 'twin online'; }
  function say(text) {
    var node = view === 'home' ? $('#say-home') : $('#tl-text'), sr = node.firstChild, ty = node.lastChild;
    clearTimeout(sayTimer); sr.textContent = text;
    if (T.reduced) { ty.textContent = text; speaking(false); return; }
    ty.textContent = ''; speaking(true); var i = 0;
    (function step() { i = Math.min(text.length, i + 2); ty.textContent = text.slice(0, i); if (i < text.length) sayTimer = setTimeout(step, 26); else sayTimer = setTimeout(function () { speaking(false); }, 260); })();
  }

  /* ---------- navigation ---------- */
  function go(v, o) {
    o = o || {}; if (VIEWS.indexOf(v) < 0) v = 'home';
    if (v === view && !o.force) return;
    var prevName = view, prev = $('#v-' + prevName);
    leave(prevName);
    if (prevName !== v) { prev.classList.remove('on'); setTimeout(function () { if (view !== prevName) prev.hidden = true; }, 540); }
    view = v; body.dataset.view = v;
    $('#twinline').hidden = v === 'home'; $('#dock').hidden = v === 'home';
    $$('#dock button').forEach(function (b) { if (b.dataset.go === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (T.ok) { var s = scene(v), opt = { snap: !!o.snap }; for (var k in s[2]) opt[k] = s[2][k]; T.go(s[0], s[1], opt); T.attend(v === 'about' || v === 'contact' ? .45 : 0, 0); }
    var el = $('#v-' + v); el.hidden = false;
    setTimeout(function () { if (view !== v) return; el.classList.add('on'); enter(v); }, o.snap ? 40 : 620);
    try { var h = v === 'home' ? 'twin' : v; if (location.hash.slice(1) !== h) location.hash = h; } catch (e) {}
  }
  function leave(v) {
    clearLabels(); focusId = null; catFilter = null;
    if (v === 'projects') window.Demos.unmount();
    $$('.detail').forEach(function (d) { d.hidden = true; });
    $$('.item[aria-pressed="true"], .chip[aria-pressed="true"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  }
  function enter(v) {
    say(D.lines[v]);
    if (v === 'projects') mountProject(curProject);
    if (v === 'journey') station(curStation, true);
    if (v === 'about') countUp();
    if (v === 'research' || v === 'publications' || v === 'skills' || v === 'journey') makeLabels(v);
    if (pending && pending.view === v) { var p = pending; pending = null; setTimeout(function () { if (view === v) select(v, p.id); }, T.reduced ? 60 : 1150); }
  }

  /* ---------- labels pinned to anchors ---------- */
  function clearLabels() { labels.forEach(function (L) { L.el.remove(); }); labels = []; }
  function makeLabels(v) {
    clearLabels(); if (!T.ok) return;
    var box = $('#labels');
    T.anchors.forEach(function (a, i) {
      var b = doc.createElement('button'), html, c; b.type = 'button'; b.className = 'l3'; b.tabIndex = -1;
      if (v === 'research') { html = esc(D.domains[i].short); c = D.domains[i].color; }
      else if (v === 'publications') { var p = D.pubs[i]; html = '[' + p.n + '] ' + esc(p.short) + '<small>' + (p.status === 'review' ? 'under review' : 'peer-reviewed · ' + p.year) + '</small>'; c = p.status === 'review' ? '#ffbf7a' : '#6fe7dd'; }
      else if (v === 'skills') { html = esc(D.skills[i].name); c = catCol[D.skills[i].cat]; }
      else { html = esc(D.journey[i].when); c = D.journey[i].color; b.classList.add('plain'); }
      b.innerHTML = html; b.style.setProperty('--c', c);
      b.addEventListener('click', function () { select(v, a.id); });
      b.addEventListener('pointerenter', function () { if (focusId == null && v !== 'journey') T.hot(i, .6); });
      b.addEventListener('pointerleave', function () { if (focusId == null && v !== 'journey') T.hot(null, 0); });
      box.appendChild(b); labels.push({ el: b, a: a, i: i, id: a.id });
    });
    paintLabels();
  }
  function paintLabels() {
    var near = null;
    if (view === 'skills' && focusId != null) { near = {}; near[focusId] = 1; D.skillEdges.forEach(function (e) { if (e[0] === focusId) near[e[1]] = 1; if (e[1] === focusId) near[e[0]] = 1; }); }
    labels.forEach(function (L) {
      var hot = focusId != null && L.id === focusId, faint = false, off = false;
      if (view === 'skills') {
        var sk = D.skills[L.i];
        if (near) { faint = !near[L.id]; off = mobile && faint; }
        else if (catFilter) { faint = sk.cat !== catFilter; off = mobile && faint; }
        else off = mobile && sk.w < 1.1;
      } else if (view === 'journey') hot = L.i === curStation; else faint = focusId != null && !hot;
      L.el.classList.toggle('hot', hot); L.el.classList.toggle('faint', faint && !off); L.el.classList.toggle('off', off);
    });
  }
  T.onFrame = function () {
    if (!labels.length) return;
    var ready = T.state.mix > .82;
    for (var i = 0; i < labels.length; i++) {
      var L = labels[i], p = T.project([L.a.p[0] + L.a.lab[0], L.a.p[1] + L.a.lab[1], L.a.p[2]]);
      L.el.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) translate(-50%,' + (view === 'journey' ? '-100%' : '0') + ')';
      L.el.classList.toggle('show', ready && p.vis);
    }
  };

  /* ---------- focus on one anchor ---------- */
  function flyTo(id, dist) {
    if (!T.ok) return;
    var a = T.anchors.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var hh = 2 * dist * Math.tan(38 * Math.PI / 360), ww = hh * window.innerWidth / window.innerHeight, sx = mobile ? 0 : ww * .045, sy = mobile ? -hh * .2 : 0;
    T.camera([a.p[0] + sx, a.p[1] + sy, a.p[2] + dist], [a.p[0] + sx, a.p[1] + sy, a.p[2]], 1.5);
    T.tween(T.state, { rotAmp: .22 }, .8);
  }
  function unfocus() {
    if (focusId == null) return; focusId = null;
    $$('.detail').forEach(function (d) { d.hidden = true; });
    $$('.item[aria-pressed="true"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (T.ok) { T.camera([0, 0, 6], [0, 0, 0], 1.3); T.tween(T.state, { rotAmp: 1 }, .8); T.hot(null, 0); }
    paintLabels(); say(D.lines[view]);
  }
  function select(v, id) {
    if (v === 'journey') return station(id);
    if (focusId === id) return unfocus();
    focusId = id;
    var rail = $('#v-' + v + ' .rail'), det = $('#v-' + v + ' .detail'), idx, html, c, line;
    $$('.item', rail).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === String(id))); });
    if (v === 'research') {
      idx = D.domains.findIndex(function (d) { return d.id === id; }); var d = D.domains[idx]; c = d.color; line = d.intro;
      html = '<button type="button" class="back">← All domains</button><p class="eyebrow">Research domain</p><h2>' + esc(d.name) + '</h2><h3 class="mono">Where it shows up</h3><ul>' + d.evidence.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>'
        + (d.projects.length ? '<h3 class="mono">Projects</h3><div class="row">' + d.projects.map(function (pid) { var j = proj(pid); return '<button type="button" class="btn" data-project="' + pid + '">' + esc(j.name) + ' →</button>'; }).join('') + '</div>' : '')
        + (d.pubs.length ? '<h3 class="mono">Publications</h3><div class="row">' + d.pubs.map(function (n) { return '<button type="button" class="btn" data-pub="' + n + '">[' + n + '] ' + esc(D.pubs[n - 1].short) + '</button>'; }).join('') + '</div>' : '');
      flyTo(id, mobile ? 2.4 : 3);
    } else if (v === 'publications') {
      idx = id - 1; var p = D.pubs[idx]; c = p.status === 'review' ? '#ffbf7a' : '#6fe7dd';
      line = p.status === 'review' ? 'This manuscript is under review at ' + p.venue + '. It is not accepted yet.' : 'A peer-reviewed conference paper from ' + p.year + '.';
      html = '<button type="button" class="back">← All publications</button><span class="st ' + p.status + '">' + esc(p.statusText) + '</span><h2>' + esc(p.title) + '</h2><p><strong>' + esc(p.venue) + '</strong>, ' + p.year + '</p><p>' + esc(p.note) + '</p><div class="chips">' + p.topics.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div><div class="row">'
        + (p.link ? '<a class="btn pri" href="' + esc(p.link[1]) + '" target="_blank" rel="noopener">Open on ' + esc(p.link[0]) + ' ↗</a>' : '') + (p.project ? '<button type="button" class="btn" data-project="' + p.project + '">See the project →</button>' : '') + '</div>'
        + (p.link ? '' : '<p class="dim">No public link yet. The manuscript is still under review.</p>');
      flyTo(id, mobile ? 2.6 : 3.2);
    } else {
      idx = D.skills.findIndex(function (s) { return s.id === id; }); var s = D.skills[idx]; c = catCol[s.cat]; line = s.about;
      var nb = []; D.skillEdges.forEach(function (e) { if (e[0] === id) nb.push(e[1]); if (e[1] === id) nb.push(e[0]); });
      html = '<button type="button" class="back">← Whole graph</button><p class="eyebrow">' + esc(D.skillCats[s.cat][0]) + '</p><h2>' + esc(s.name) + '</h2><p>' + esc(s.about) + '</p><h3 class="mono">Where she used it</h3><ul>' + s.ev.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul><h3 class="mono">Connected to</h3><div class="chips">'
        + nb.map(function (n) { var t = D.skills.filter(function (q) { return q.id === n; })[0]; return '<button type="button" class="chip" data-skill="' + n + '">' + esc(t.name) + '</button>'; }).join('') + '</div>';
      flyTo(id, mobile ? 2.3 : 3.7);
    }
    det.innerHTML = html; det.style.setProperty('--c', c); det.hidden = false; det.scrollTop = 0;
    det.style.animation = 'none'; void det.offsetWidth; det.style.animation = '';
    if (T.ok) T.hot(idx, 1);
    paintLabels(); say(line);
  }
  function proj(id) { return D.projects.filter(function (j) { return j.id === id; })[0]; }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go],[data-project],[data-pub],[data-skill],.back'); if (!t) return;
    if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.project) { curProject = D.projects.findIndex(function (j) { return j.id === t.dataset.project; }); go('projects'); }
    else if (t.dataset.pub) { if (view === 'publications') select('publications', +t.dataset.pub); else { pending = { view: 'publications', id: +t.dataset.pub }; go('publications'); } }
    else if (t.dataset.skill) { focusId = null; select('skills', t.dataset.skill); }
    else unfocus();
  });

  /* ---------- static content ---------- */
  function build() {
    $$('.ava').forEach(function (a) { a.style.backgroundImage = 'url(' + window.TWIN_IMG + ')'; });
    ['#say-home', '#tl-text'].forEach(function (s) { var n = $(s); n.removeAttribute('aria-live'); n.innerHTML = '<span class="vh" aria-live="polite"></span><span class="typed" aria-hidden="true"></span>'; });
    // orbit nodes around the twin
    var ang = [-58, -40, -22, -4, 14, 32, 50];
    $('#orbit').innerHTML = NAV.map(function (n, i) { var a = ang[i] * Math.PI / 180; return '<button type="button" class="node" data-go="' + n[0] + '" style="--x:' + (40 * Math.cos(a)).toFixed(2) + ';--y:' + (44 * Math.sin(a)).toFixed(2) + ';--i:' + i + '"><i></i><b>0' + (i + 1) + '</b><div><span>' + n[1] + '</span><small>' + n[2] + '</small></div></button>'; }).join('');
    $$('.node').forEach(function (b, i) {
      b.addEventListener('pointerenter', function () { if (T.ok && !mobile) T.attend(.55, -Math.sin(ang[i] * Math.PI / 180) * .9); });
      b.addEventListener('pointerleave', function () { if (T.ok) T.attend(0, 0); });
    });
    $('#dock').innerHTML = '<button type="button" class="home" data-go="home" aria-label="Back to the twin"><span class="ava" style="background-image:url(' + window.TWIN_IMG + ')"><i></i></span>Twin</button>' + NAV.map(function (n) { return '<button type="button" data-go="' + n[0] + '">' + n[1] + '</button>'; }).join('');

    // about
    var P = D.profile, A = D.about;
    $('#about-body').innerHTML = '<p class="eyebrow"><span class="tick"></span>01 · The human behind the research</p><h2 style="max-width:22ch">' + esc(A.headline) + '</h2>'
      + '<ul class="points reveal">' + A.points.map(function (p, i) { return '<li style="--i:' + i + '">' + esc(p) + '</li>'; }).join('') + '</ul>'
      + '<div class="stats">' + A.stats.map(function (s) { return '<div class="stat"><strong data-n="' + s.n + '" data-pre="' + (s.pre || '') + '">' + (s.pre || '') + s.n + '</strong><span>' + esc(s.label) + '</span></div>'; }).join('') + '</div>'
      + '<div class="grid2"><figure class="panel human" style="margin:0"><img src="assets/basmala.jpg" width="560" height="700" alt="Portrait photograph of Basmala Taha"><p>The human. The twin beside her is sampled from her photograph, one point per pixel.</p></figure>'
      + '<div class="panel facts"><h3 class="mono">Education</h3><p><strong>' + esc(P.education.degree) + '</strong><br>' + esc(P.education.school) + ' · ' + esc(P.education.when) + '</p><p class="dim" style="font-size:13px">' + esc(P.education.detail) + '</p>'
      + '<h3 class="mono">Right now</h3><ul>' + A.now.map(function (n) { return '<li><strong>' + esc(n[0]) + '</strong> · ' + esc(n[1]) + '<br><em>' + esc(n[2]) + '</em></li>'; }).join('') + '</ul><h3 class="mono">Languages</h3><p>' + esc(P.languages) + '</p></div></div>'
      + '<div class="chips">' + A.interests.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div><p><button type="button" class="btn" data-go="research">Enter the research universe →</button></p>';

    // research
    $('#research-rail').innerHTML = '<p class="eyebrow"><span class="tick"></span>02 · Research universe</p><h2>Six worlds, one core</h2><ul>' + D.domains.map(function (d) { return '<li><button type="button" class="item" aria-pressed="false" data-id="' + d.id + '" style="--c:' + d.color + '"><i></i>' + esc(d.name) + '</button></li>'; }).join('') + '</ul>';
    // publications
    function publist(st) { return D.pubs.filter(function (p) { return p.status === st; }).map(function (p) { return '<li><button type="button" class="item" aria-pressed="false" data-id="' + p.n + '" style="--c:' + (st === 'review' ? '#ffbf7a' : '#6fe7dd') + '"><b>[' + p.n + ']</b>' + esc(p.short) + '</button></li>'; }).join(''); }
    $('#pub-rail').innerHTML = '<p class="eyebrow"><span class="tick"></span>04 · Publications</p><h2>Six manuscripts</h2><h3 class="mono" style="--c:#6fe7dd"><i></i>Peer-reviewed conference papers · 4</h3><ul>' + publist('conf') + '</ul><h3 class="mono" style="--c:#ffbf7a"><i></i>Under review · 2</h3><ul>' + publist('review') + '</ul>';
    // skills
    var cats = Object.keys(D.skillCats);
    $('#skill-rail').innerHTML = '<p class="eyebrow"><span class="tick"></span>05 · Knowledge graph</p><h2>How it connects</h2><div class="chips">' + cats.map(function (c) { return '<button type="button" class="chip" aria-pressed="false" data-cat="' + c + '" style="color:' + catCol[c] + '">' + esc(D.skillCats[c][0]) + '</button>'; }).join('') + '</div>'
      + cats.map(function (c) { return '<h3 class="mono" style="--c:' + catCol[c] + '"><i></i>' + esc(D.skillCats[c][0]) + '</h3><ul>' + D.skills.filter(function (s) { return s.cat === c; }).map(function (s) { return '<li><button type="button" class="item" aria-pressed="false" data-id="' + s.id + '" style="--c:' + catCol[c] + '">' + esc(s.name) + '</button></li>'; }).join('') + '</ul>'; }).join('');
    $$('.rail .item').forEach(function (b) { b.addEventListener('click', function () { var v = b.closest('.view').id.slice(2); select(v, v === 'publications' ? +b.dataset.id : b.dataset.id); }); });
    $$('#skill-rail [data-cat]').forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; $$('#skill-rail [data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', String(on)); catFilter = on ? b.dataset.cat : null; if (focusId != null) unfocus(); paintLabels(); }); });

    // projects
    $('#proj-tabs').innerHTML = D.projects.map(function (j, i) { return '<button type="button" class="tab" role="tab" aria-selected="false" data-i="' + i + '"><small>0' + (i + 1) + ' · ' + esc(j.year) + '</small><span>' + esc(j.name) + '</span></button>'; }).join('');
    $$('#proj-tabs .tab').forEach(function (b) { b.addEventListener('click', function () { mountProject(+b.dataset.i); }); });

    // journey
    $('#j-range').max = D.journey.length - 1;
    $('#j-prev').addEventListener('click', function () { station(curStation - 1); });
    $('#j-next').addEventListener('click', function () { station(curStation + 1); });
    $('#j-range').addEventListener('input', function () { station(+this.value); });

    // contact
    $('#contact-body').innerHTML = '<p class="eyebrow"><span class="tick"></span>07 · Contact and collaboration</p><h2>Open a channel to the human</h2><p class="lede">The twin can introduce her work. The conversation worth having is with Basmala herself.</p>'
      + '<div class="panel channel"><button type="button" class="btn pri" id="open-ch">Open collaboration channel</button><ol id="ch-log" aria-live="polite"></ol></div>'
      + '<div class="links" id="links" hidden>'
      + '<div class="panel link"><span class="k">Email</span><span class="v">' + esc(P.email) + '</span><span class="row" style="display:flex;gap:8px"><button type="button" class="btn" id="copy-mail">Copy</button><a class="btn" href="mailto:' + esc(P.email) + '">Write</a></span></div>'
      + '<div class="panel link"><span class="k">LinkedIn</span><span class="v">basmala-taha-796a701b2</span><a class="btn" href="' + esc(P.linkedin) + '" target="_blank" rel="noopener">Open ↗</a></div>'
      + '<div class="panel link"><span class="k">GitHub</span><span class="v">BasmalaTahaa</span><a class="btn" href="' + esc(P.github) + '" target="_blank" rel="noopener">Open ↗</a></div></div>'
      + '<div><h3 class="mono" style="margin-bottom:8px">Good reasons to write</h3><div class="chips">' + D.contact.reasons.map(function (r) { return '<span class="chip">' + esc(r) + '</span>'; }).join('') + '</div></div>';
    $('#open-ch').addEventListener('click', openChannel);
    $('#copy-mail').addEventListener('click', function () { var b = this; try { navigator.clipboard.writeText(P.email).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }, function () { b.textContent = 'Select the address'; }); } catch (e) { b.textContent = 'Select the address'; } });
  }

  function countUp() {
    $$('#about-body .stat strong').forEach(function (s) {
      var n = +s.dataset.n, pre = s.dataset.pre, t0 = performance.now();
      if (T.reduced) { s.textContent = pre + n; return; }
      (function f(now) { var p = Math.min(1, (now - t0) / 1100); s.textContent = pre + Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1 && view === 'about') requestAnimationFrame(f); else s.textContent = pre + n; })(t0);
    });
  }
  function mountProject(i) {
    curProject = (i + D.projects.length) % D.projects.length; var j = D.projects[curProject];
    $$('#proj-tabs .tab').forEach(function (b, k) { b.setAttribute('aria-selected', String(k === curProject)); });
    function sec(t, inner, cls) { return '<section' + (cls ? ' class="' + cls + '"' : '') + '><h3 class="mono">' + t + '</h3><div>' + inner + '</div></section>'; }
    function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    var links = j.links.map(function (l) { return '<a class="btn" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join('') + j.pubs.map(function (n) { return '<button type="button" class="btn" data-pub="' + n + '">Publication [' + n + ']</button>'; }).join('');
    $('#dossier').innerHTML = '<p class="eyebrow"><span class="tick"></span>' + esc(j.tag) + ' · ' + esc(j.year) + '</p><h2>' + esc(j.title) + '</h2><div class="chips">' + j.stack.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div>'
      + sec('Problem', '<p>' + esc(j.problem) + '</p>') + sec('Why it matters', '<p>' + esc(j.motivation) + '</p>') + sec('Method', '<p>' + esc(j.method) + '</p>') + sec('What she did', ul(j.did)) + sec('Results', ul(j.results), 'res')
      + sec('Links', '<div class="row" style="display:flex;flex-wrap:wrap;gap:8px">' + links + '</div>' + (j.links.length ? '' : '<p class="dim" style="font-size:13px;margin-top:6px">No public repository is listed in her CV for this project.</p>'));
    $('#bench-title').textContent = 'Live demo · ' + j.name;
    $('#bench-note').innerHTML = '<b>' + (j.id === 'skintelix' ? 'REPORTED' : 'TOY MODEL') + '</b>' + esc(j.demoNote);
    window.Demos.mount(j.id, { canvas: $('#demo'), ctl: $('#bench-ctl'), state: $('#bench-state'), reduced: T.reduced });
  }
  function station(i, quiet) {
    var n = D.journey.length; i = Math.max(0, Math.min(n - 1, i)); curStation = i; var s = D.journey[i], el = $('#station');
    el.style.setProperty('--c', s.color);
    el.innerHTML = '<div class="meta"><span class="st" style="color:' + s.color + '">' + esc(s.kind) + '</span><span class="mono">' + esc(s.when) + '</span><span class="mono dim" style="margin-left:auto">' + (i + 1) + ' / ' + n + '</span></div><h2>' + esc(s.title) + '</h2><p class="org">' + esc(s.org) + '</p><ul>' + s.body.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
    $('#j-range').value = i; $('#j-prev').disabled = i === 0; $('#j-next').disabled = i === n - 1;
    if (T.ok && view === 'journey') { T.offset([-i * T.layout.sp, 0, 0], quiet ? .01 : .9); T.hot(i, 1); }
    paintLabels();
  }
  function openChannel() {
    var log = $('#ch-log'), b = $('#open-ch'), lines = ['handshake with the twin … ok', 'verifying links against her CV … 3 verified', 'channel open · replies come from the human'], i = 0;
    b.disabled = true; b.textContent = 'Opening…'; if (T.ok) T.pulse(window.innerWidth * (mobile ? .5 : .235), window.innerHeight * (mobile ? .2 : .45));
    (function step() {
      var li = doc.createElement('li'); li.textContent = '› ' + lines[i]; if (i === 2) li.className = 'ok'; log.appendChild(li); i++;
      if (i < lines.length) setTimeout(step, T.reduced ? 0 : 520);
      else { $('#links').hidden = false; b.textContent = 'Channel open'; say('Channel open. From here you are talking to Basmala, not to me.'); }
    })();
  }

  /* ---------- chat ---------- */
  function toggleChat(on) {
    var b = $('#ask-btn'); if (on == null) on = !window.Chat.isOpen();
    if (on) window.Chat.open(); else window.Chat.close();
    b.setAttribute('aria-expanded', String(on)); if (!on) b.focus();
  }

  /* ---------- boot ---------- */
  function finish(v, snap) {
    bootT.forEach(function (t) { clearTimeout(t); clearInterval(t); }); bootT = [];
    body.classList.remove('booting');
    if (snap) { if (T.ok) T.state.reveal = 1; go(v, { snap: true, force: true }); } else enter('home');
  }
  function intro() {
    var log = $('#boot-log'), lines = ['initialising twin runtime', 'loading identity · Basmala Taha', 'restoring research memory · 6 manuscripts · 5 projects', 'sampling portrait · ' + T.portraitCount.toLocaleString('en-US') + ' points', 'twin online'], i = 0;
    function add() { if (i >= lines.length) return; var li = doc.createElement('li'); li.textContent = lines[i++]; log.appendChild(li); }
    add(); bootT.push(setInterval(add, 620));
    T.reveal(1.5); var n = scene('projects'); T.go('network', n[1], { dur: 1.8 });
    bootT.push(setTimeout(function () { var h = scene('home'), o = { dur: 2.5 }; for (var k in h[2]) o[k] = h[2][k]; T.go(h[0], h[1], o); }, 1650));
    bootT.push(setTimeout(function () { finish('home', false); }, 3500));
  }
  function start() {
    measure(); build(); window.Chat.init();
    $('#ask-btn').addEventListener('click', function () { toggleChat(); });
    $('#chat-close').addEventListener('click', function () { toggleChat(false); });
    $('#boot-skip').addEventListener('click', function () { finish('home', true); });
    $('#gl').addEventListener('click', function (e) {
      if (!T.ok || body.classList.contains('booting')) return;
      if (view === 'home' || view === 'about' || view === 'contact') { T.pulse(e.clientX, e.clientY); say(D.lines.poke[pokeN++ % D.lines.poke.length]); }
      else if (focusId != null) unfocus();
    });
    var sx = null;
    window.addEventListener('pointerdown', function (e) { sx = e.target.id === 'gl' ? e.clientX : null; });
    window.addEventListener('pointerup', function (e) { if (sx != null && view === 'journey' && Math.abs(e.clientX - sx) > 46) station(curStation + (e.clientX < sx ? 1 : -1)); sx = null; });
    window.addEventListener('keydown', function (e) {
      var typing = e.target.matches && e.target.matches('input, textarea');
      if (e.key === 'Escape') { if (window.Chat.isOpen()) toggleChat(false); else if (typing) e.target.blur(); else if (focusId != null) unfocus(); else if (view !== 'home') go('home'); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || body.classList.contains('booting')) return;
      if (view === 'journey' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) station(curStation + (e.key === 'ArrowRight' ? 1 : -1));
      else if (/^[1-7]$/.test(e.key)) go(NAV[+e.key - 1][0]);
    });
    window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h === 'twin') h = 'home'; if (VIEWS.indexOf(h) >= 0 && !body.classList.contains('booting')) go(h); });
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt); rt = setTimeout(function () {
        var W = window.innerWidth, H = window.innerHeight; if (W === lastW && Math.abs(H - lastH) < 130) return;
        if (T.ok) T.resize(); if (!body.classList.contains('booting')) go(view, { snap: true, force: true });
      }, 180);
    });
    T.init($('#gl')).then(function (ok) {
      var h = (location.hash || '').slice(1); if (VIEWS.indexOf(h) < 1) h = '';
      if (!ok) { body.classList.add('nogl'); var im = new Image(); im.src = window.TWIN_IMG; im.alt = ''; im.className = 'fallback-twin'; body.appendChild(im); return finish(h || 'home', true); }
      D.lines.poke[0] = D.lines.poke[0].replace('{N}', T.portraitCount.toLocaleString('en-US'));
      T.start();
      if (h || T.reduced) finish(h || 'home', true); else intro();
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
