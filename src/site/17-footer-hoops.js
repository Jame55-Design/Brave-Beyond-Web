// BB Footer Hoops ("Fling"): slingshot basketball in the footer.
// A cute lime ball with a face sits in the slingshot on the left. Drag it back, let go, and fling it
// into the hoops on the right. Hoops sit at different heights and distances and score more the harder
// they are (10 / 20 / 30 / 50); the top hoop bobs up and down. Clean shots (no rim or board) are a SWISH x2.
// The ball is the Sling footer's character (lime, solid ink face, stick arms) with legs added: it hangs loose,
// grits its teeth as you pull, flails its arms and legs in flight, goes dizzy off the rim, cheers when it scores
// and slumps when it misses. Score 3 in a row and YOU'RE ON FIRE: the ball becomes the Brave Beyond pixel fireball
// and every basket counts double until a ball misses. Sink 3 more while on fire and he gets a pair of pixel
// high-tops (Purps, lavender, lime laces) for the rest of the round, and baskets stay double points even after the fire goes out. 20 balls a round, and the next ball loads while the last is still flying, best score saved in this browser.
// Instagram, Privacy Policy and the rights line stay under the game, like the other footer games.
// Pages: set in H.SEL / H.PATHS below (Barba namespace or URL path + .bb-footer). Not on any page yet.

(function () {
  var H = window.BBH = window.BBH || {};
  var s = document.createElement('style');
  s.textContent =
    '.bb-footer.bbhp-on{padding-top:4vw}' +
    '.bb-footer.bbhp-on .bbft-lm{display:none}' +
    '.bbhp-stage{order:0;align-self:stretch;margin:0 -5vw;position:relative}' +
    '.bbhp-stage canvas{display:block;width:100%;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    // sky layer: the strip between the top of the footer and the game, where only high balls are drawn, on top of the arcade button
    '.bbhp-stage canvas.bbhp-sky{position:absolute;left:0;bottom:100%;pointer-events:none;z-index:3}' +
    '.bb-footer.bbhp-on .bbft-ig{order:1;margin:2vw 0 0}' +
    '@media (max-width:479px){.bb-footer.bbhp-on{padding-top:24px}.bb-footer.bbhp-on .bbft-ig{margin:16px 0 0}}';
  document.head.appendChild(s);
  H.SEL = '[data-barba-namespace="hoops"] .bb-footer';
  H.PATHS = [];
  H.BALLS = 20;          // balls per round
  H.RELOAD = 0.45;       // seconds before the next ball pops into the sling (the last one can still be flying)
  H.SWISH = 2;           // multiplier for a clean shot
  H.FIRE_AT = 3;         // baskets in a row to catch fire (a nod to the old 90s arcade basketball games)
  H.FIRE_X = 2;          // points multiplier while on fire
  // Desktop court (992px and up): one compact size on every screen, however wide the window, so the far hoop is a short
  // throw like it is on phones. Centred; the score bar and floor still run full width. Phones and tablets use the full width.
  H.MAX_W = 960;
  H.BAND_DESK = 480;     // court height on desktop (sets how high the hoops sit and how big everything is drawn)
  H.APEX = 40;           // desktop: the highest any throw can go above the game, so the ball never slams into the roof
  H.WALL_MIN = 992;      // desktop starts here: compact court, longer pull, and the graffiti brick wall (not on phones or tablets)
  // Desktop pull (992px and up; phones and tablets keep the original feel): a longer pull, and its range covers only
  // useful speeds, from H.V_LOW of the top speed to H.V_TOP x just enough to reach the far hoop. So there's a wide
  // sweet spot instead of "full pull flies miles past, a bit less falls short".
  H.PULL_DESK = 1.35;
  H.V_TOP = 1.22;
  H.V_LOW = 0.45;
  H.KICKS_AT = 3;        // baskets made while already on fire to earn the high-tops (kept for the rest of the round)
  // Once he has the kicks every basket stays double points for the rest of the round, fire or no fire (they don't stack: x2 max)
  // Pixel basketball high-top (our own design), facing right with the heel at the left.
  // O = ink outline/sole, P = Purps collar, L = lime laces, V = lavender upper
  H.KICKS = ['OOO....', 'OPPO...', 'OVPO...', 'OVLLOO.', 'OVVVVVO', 'OOOOOOO'];
  // Brave Beyond pixel flame (same as the bricks game). O = ink outline, L = lime flame, V = lavender core
  H.FLAME = ['.....O.....', '....OLO....', '...OLLO.O..', '...OLLLOLO.', '..OLLLLLLO.', '.OLLLVLLLLO', '.OLLVVLLLLO', 'OLLVVVVLLLO', 'OLLVVVVVLLO', 'OLLVVVVVLLO', '.OLLVVVLLO.', '..OLLLLLO..', '...OOOOO...'];
  // C.inn: ink that sits inside a filled shape (his face on the lime ball). Same black to the
  // eye, but the ink 404 page only turns #212121 cream, so anything drawn in C.inn stays black there.
  var C = { ink: '#212121', inn: '#212122', lime: '#CCFF00', lav: '#E9DBEC', purps: '#AE9AE4', pink: '#E8CAE9', cream: '#F4E9D6', mint: '#66C9B0' };
  H.C = C;
  // Colour sets: the green footer (home, goodies) and the Purps footer (contact, privacy), with the same swaps as the
  // other purple-footer games so nothing blends into the background.
  H.THEMES = {
    green:  { bg: '#07A87E', wall: [C.purps, C.lav], rim: C.purps, pop: C.lav, fire: C.lime, flash: C.lav, conf: [C.purps, C.lav, C.lime, C.pink] },
    purple: { bg: '#AE9AE4', wall: ['#07A87E', C.mint], rim: '#07A87E', pop: C.lime, fire: C.lime, flash: C.lime, conf: ['#07A87E', C.lime, C.lav, C.ink] }
  };
  H.theme = function (g) {
    if (g.frame) return H.THEMES[g.frame.theme] || H.THEMES.green;
    if (g.themeName) return H.THEMES[g.themeName] || H.THEMES.green;
    var bg = '', el = g.st.parentNode;
    while (el && el !== document.documentElement) {   // first painted background behind the footer
      try { bg = getComputedStyle(el).backgroundColor; } catch (e) { bg = ''; }
      if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) break;
      el = el.parentElement;
    }
    return /174,\s*154,\s*228/.test(bg) ? H.THEMES.purple : H.THEMES.green;
  };
  // Hoops: x as a share of the width, height above the floor as a share of the play height, points.
  H.HOOPS = [
    { fx: 0.40, fh: 0.28, pts: 10 },
    { fx: 0.56, fh: 0.60, pts: 20 },
    { fx: 0.73, fh: 0.38, pts: 30 },
    { fx: 0.89, fh: 0.68, pts: 50, bob: 1 }
  ];
  H.HOOPS_PHONE = [   // phones get all four too, packed closer together
    { fx: 0.40, fh: 0.26, pts: 10 },
    { fx: 0.56, fh: 0.56, pts: 20 },
    { fx: 0.72, fh: 0.34, pts: 30 },
    { fx: 0.88, fh: 0.66, pts: 50, bob: 1 }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Frame mode (window.BBH_FRAME = { w, h, css, theme }): renders the footer as it looks on the live site in a browser
  // window `css` px wide (nav monogram at the top, open sky, the game, then the site's footer links), drawn at w/css
  // scale so a 1080 x 1350 recording looks like a screen recording of bravebeyond.com. Without it the game sizes
  // itself to the real footer as normal.
  H.size = function (g) {
    var F = window.BBH_FRAME, rw = Math.round(g.st.getBoundingClientRect().width);
    if (!rw) return;
    var css = F ? (F.css || 540) : rw;
    if (F) { g.k = css / rw; g.cv.style.height = Math.round(rw * F.h / F.w) + 'px'; if (g.W === css && g.frame === F) return; }
    var T = !F && window.BBI && BBI.heightFor ? BBI.heightFor(rw) : 0;   // the shared footer game height
    if (!F) { g.k = 1; if (rw === g.W && T === g.T) return; }
    g.T = T;
    var W = g.W = css;
    g.frame = F || null;
    g.pal = H.theme(g);
    g.fs = Math.max(11, Math.min(16, Math.round(W / 96)));
    g.hy = Math.round(g.fs * 1.6);
    g.phone = !F && W < 560;   // the recorder always uses the full four-hoop layout
    var desk = g.desk = !F && W >= H.WALL_MIN;
    // play width: on desktop the court (sling, hoops, walls) is capped at H.MAX_W and centred; score bar and floor still run full width
    var PW = g.pw = desk ? Math.min(W, H.MAX_W) : W, ox = g.ox = Math.round((W - PW) / 2);
    var band = g.phone ? 400 : desk ? H.BAND_DESK : Math.round(clamp(PW * 0.36, 440, 560));   // the game's height on the site at this width
    if (T && !g.phone) band = Math.max(440, Math.min(band, T));           // short laptop screens: fit under the nav
    var dpr = F ? F.w / css : Math.min(2, window.devicePixelRatio || 1);
    g.H = F ? Math.round(F.h / dpr) : Math.max(band, T);   // shared footer game height (extra sky)
    g.cv.width = Math.round(W * dpr); g.cv.height = Math.round(g.H * dpr); if (!F) g.cv.style.height = g.H + 'px';
    g.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var u = g.u = desk ? band / 440 : clamp(Math.min(PW / 1200, band / 440), 0.62, 1.25);
    g.footH = F ? H.FOOT_H : 0;
    g.floorY = g.H - g.footH - Math.round(10 * u);
    g.top = g.hy + g.fs * 2;
    g.band = band;
    g.r = Math.max(12, 17 * u);
    g.G = 1500 * u;
    g.sx = ox + Math.round(Math.max(56, PW * (g.phone ? 0.13 : 0.11)));
    g.forkY = g.floorY - 118 * u;
    g.pouch = { x: g.sx, y: g.forkY + 4 * u };
    g.maxPull = 92 * u;
    g.vmax = Math.sqrt(g.G * ((ox + PW * 0.98 - g.sx) * 1.3 + (g.floorY - g.top) * 0.8));
    var list = g.phone ? H.HOOPS_PHONE : H.HOOPS, playH = band - Math.round(10 * u) - g.top - 70 * u;
    var old = g.hoops || [];
    g.hoops = list.map(function (d, i) {
      var rw = g.r * (g.phone ? 3.1 : 3.2);
      return { pts: d.pts, bob: d.bob, x: ox + Math.round(PW * d.fx), baseY: g.floorY - 40 * u - d.fh * playH, y: 0, rw: rw, rr: 3.5 * u, sw: old[i] ? old[i].sw : 0 };
    });
    // pixel brick wall at the right end of the court (the ball bounces off its face); keep the far hoop in front of it
    var wp = g.wallP = Math.max(2, Math.round(3 * u));
    // desktop only: no wall on phones and tablets (under 992px, Webflow's tablet size), the ball bounces off the footer's edge there
    g.wallT = !F && !desk ? 0 : 20 * wp;   // same thickness on every desktop screen; on wide screens the footer carries on past it
    g.wallX = ox + PW - g.wallT;
    var last = g.hoops[g.hoops.length - 1], edge = last.x + last.rw / 2 + 24 * u;
    if (edge > g.wallX - 8) last.x -= edge - (g.wallX - 8);
    g.vmin = 0;
    if (desk) {
      g.maxPull = 92 * u * H.PULL_DESK;
      var fdx = last.x - g.sx, frise = g.pouch.y - last.baseY;            // to the far hoop's rim
      g.vmax = H.V_TOP * Math.sqrt(g.G * (frise + Math.hypot(fdx, frise)));   // slowest throw that gets there, plus a bit
      g.vmin = g.vmax * H.V_LOW;
    }
    H.placeHoops(g);
    if (g.b) H.toPouch(g, true);
  };

  H.placeHoops = function (g) {
    for (var i = 0; i < g.hoops.length; i++) {
      var h = g.hoops[i];
      h.y = h.baseY + (h.bob ? Math.sin(g.clock * 0.9) * 34 * g.u : 0);
      h.lx = h.x - h.rw / 2; h.rx = h.x + h.rw / 2;
      h.bx = h.rx + 8 * g.u;                    // backboard line
      h.bt = h.y - 62 * g.u; h.bb = h.y + 12 * g.u;
    }
  };

  H.newBall = function () {
    return { x: 0, y: 0, vx: 0, vy: 0, held: true, pull: 0, mood: 'idle', moodT: 0, blink: 2, sq: 0, sqa: 0, pop: 0, hit: {}, up: {}, fade: 1 };
  };
  H.toPouch = function (g, keep) {
    var b = g.b = g.b || H.newBall();
    b.x = g.pouch.x; b.y = g.pouch.y; b.vx = b.vy = 0; b.held = true; b.drag = false;
    b.rest = 0; b.fly = 0; b.touched = false; b.scored = 0; b.hit = {}; b.up = {};
    if (!keep) { b.pop = 0; b.mood = 'idle'; b.moodT = 0; }
  };

  // ---- input --------------------------------------------------------------------------------------
  H.input = function (g) {
    var cv = g.cv;
    function pt(e) { var r = cv.getBoundingClientRect(), k = g.k || 1; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; }
    function nearBall(p) { var b = g.b; return !!b && Math.hypot(p.x - b.x, p.y - b.y) < Math.max(g.r * 2.6, 34); }
    // stop the page scrolling only when a touch starts on the ball, so the footer still scrolls on phones
    cv.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; if (!t) return;
      if (g.mode === 'over' || nearBall(pt(t)) || H.stickerAt(g, pt(t)) >= 0) e.preventDefault();
    }, { passive: false });
    cv.addEventListener('pointerdown', function (e) {
      var p = pt(e);
      var sn = H.stickerAt(g, p);   // graffiti stickers on the wall can be picked up and moved around
      if (sn >= 0) {
        var bx = g.grBox[sn];
        g.sd = { n: sn, ox: p.x - bx.x, oy: p.y - bx.y, pid: e.pointerId };
        g.stkOrder.splice(g.stkOrder.indexOf(sn), 1); g.stkOrder.push(sn);   // the one you pick up goes on top
        try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        cv.style.cursor = 'grabbing';
        return;
      }
      if (g.mode === 'over') {
        var bt = g.btn;
        if (bt && g.overT > 0.6 && p.x > bt.x && p.x < bt.x + bt.w && p.y > bt.y && p.y < bt.y + bt.h) H.reset(g);
        return;
      }
      if (!nearBall(p)) return;
      if (!g.b) return;
      g.b.drag = true; g.pid = e.pointerId; g.hint = 0;
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      H.aim(g, p);
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pt(e); g.mx = p.x; g.my = p.y; g.mT = 2.5; g.hover = true;
      if (g.sd && e.pointerId === g.sd.pid) { H.moveSticker(g, p); cv.style.cursor = 'grabbing'; return; }
      if (g.b && g.b.drag && e.pointerId === g.pid) H.aim(g, p);
      else cv.style.cursor = H.stickerAt(g, p) >= 0 ? 'grab' : g.mode === 'over' ? (g.btn && p.x > g.btn.x && p.x < g.btn.x + g.btn.w && p.y > g.btn.y && p.y < g.btn.y + g.btn.h ? 'pointer' : '') : nearBall(p) ? 'grab' : '';
    });
    function up(e) {
      if (g.sd && e.pointerId === g.sd.pid) { g.sd = null; cv.style.cursor = 'grab'; H.saveStickers(g); return; }
      if (!g.b || !g.b.drag || e.pointerId !== g.pid) return;
      g.b.drag = false; cv.style.cursor = '';
      H.release(g);
    }
    cv.addEventListener('pointerup', up);
    // Never lose a pull. The browser used to start its own drag if any page text was highlighted, which cancelled the
    // throw, so that's blocked while a ball or sticker is held. The release is also caught anywhere on the page, and if
    // the mouse-up went missing altogether he lets go as soon as the mouse moves with no button down.
    function held() { return !!(g.sd || (g.b && g.b.drag)); }
    function noDrag(e) { if (held()) e.preventDefault(); }
    function lost(e) { if (e.pointerType === 'mouse' && e.buttons === 0 && held()) up(e); }
    cv.addEventListener('mousedown', noDrag);
    window.addEventListener('dragstart', noDrag, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointermove', lost, true);
    g.offInput = function () {
      window.removeEventListener('dragstart', noDrag, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointermove', lost, true);
    };
    cv.addEventListener('pointerleave', function () { g.hover = false; });
    cv.addEventListener('pointercancel', function (e) { if (g.sd && e.pointerId === g.sd.pid) { g.sd = null; H.saveStickers(g); } if (g.b && g.b.drag && e.pointerId === g.pid) { if (e.pointerType === 'mouse') { up(e); return; } g.b.drag = false; H.toPouch(g, true); } });
  };

  H.aim = function (g, p) {
    var b = g.b, dx = p.x - g.pouch.x, dy = p.y - g.pouch.y, d = Math.hypot(dx, dy);
    if (d > g.maxPull) { dx *= g.maxPull / d; dy *= g.maxPull / d; d = g.maxPull; }
    // keep the ball above the floor while pulling down
    if (g.pouch.y + dy > g.floorY - g.r) dy = g.floorY - g.r - g.pouch.y;
    b.x = Math.max(g.r + 2, g.pouch.x + dx); b.y = g.pouch.y + dy;   // keep the ball on screen at full pull
    b.pull = Math.hypot(dx, dy) / g.maxPull;
    g.cv.style.cursor = 'grabbing';
  };

  H.launchV = function (g) {
    var b = g.b, dx = g.pouch.x - b.x, dy = g.pouch.y - b.y, d = Math.hypot(dx, dy);
    if (d < 1) return null;
    var top = g.vmax, low = g.vmin || 0;
    if (g.desk && dy < 0) {
      // aim high and full power eases off, so a flat-out throw peaks just above the game instead of hitting the roof.
      // The whole pull still counts (it's scaled, not cut off), and the aiming dots show exactly where he'll go.
      var rise = b.y - Math.max(g.ceil + g.r * 1.5, -H.APEX * g.u), safe = Math.sqrt(2 * g.G * Math.max(0, rise)) * d / -dy;
      if (safe < top) { low *= safe / top; top = safe; }
    }
    var sp = low + (d / g.maxPull) * (top - low);
    return { vx: dx / d * sp, vy: dy / d * sp };
  };

  H.release = function (g) {
    var b = g.b;
    if (b.pull < 0.14) { H.toPouch(g, true); return; }
    var v = H.launchV(g);
    b.held = false; b.drag = false; b.vx = v.vx; b.vy = v.vy; b.fly = 0; b.pop = 1;
    b.mood = 'wheee'; b.moodT = 0;
    b.n = ++g.seq; b.res = null; g.queue.push(b);   // results count towards the streak in the order balls were thrown
    g.fly.push(b); g.b = null; g.reload = H.RELOAD;
    while (g.fly.length > 6) { var gone = g.fly.shift(); if (!gone.res) { gone.res = 'miss'; H.resolve(g); } }
    g.left--; g.mode = 'play'; g.snap = 0.35;
  };

  H.reset = function (g) {
    g.score = 0; g.left = H.BALLS; g.mode = 'ready'; g.overT = 0; g.streak = 0; g.onFire = false; g.fireMsg = 0; g.fireRun = 0; g.kicks = false; g.queue = []; g.seq = 0; g.fx = []; g.confetti = []; g.fly = []; g.parts = [];
    g.b = null; H.toPouch(g);
  };

  // ---- physics -----------------------------------------------------------------------------------
  function bump(g, b, nx, ny, e, what) {
    var vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
    var hard = -vn;
    if (hard > 120) { b.sq = Math.min(0.35, hard / 2600); b.sqa = Math.atan2(ny, nx); }
    if (what !== 'floor') { b.touched = true; if (hard > 140) { b.mood = 'dizzy'; b.moodT = 0; } }
  }

  H.step = function (g, b, dt) {
    var r = g.r, u = g.u;
    b.vy += g.G * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    // floor: it lands on its feet
    var foot = r * 1.95;
    if (b.y > g.floorY - foot) {
      b.y = g.floorY - foot;
      if (b.vy > 0) {
        if (b.vy > 140) { b.sq = Math.min(0.35, b.vy / 2600); b.sqa = Math.PI / 2; }
        b.vy = b.vy > 90 ? -b.vy * 0.5 : 0;
        b.vx *= 0.82;
        if (!b.scored && b.mood !== 'dizzy') { b.mood = 'sad'; b.moodT = 0; }
        if (!b.scored && !b.res && b.n) { b.res = 'miss'; H.resolve(g); }   // a miss counts the moment it lands
      }
      b.vx *= Math.pow(0.35, dt);    // rolling friction
    }
    // side walls
    var wl = r, wr = g.wallX - (g.wallT ? g.wallP : 0) - r;   // the footer's left edge, and the brick wall's face on the right
    if (b.x > wr && b.vx > 0) { b.x = wr; b.vx *= -0.5; }
    if (b.x < wl && b.vx < 0) { b.x = wl; b.vx *= -0.5; }
    // ceiling: the top of the footer (or of the video frame), so a big fling bounces back instead of vanishing
    if (b.y < g.ceil + r && b.vy < 0) { b.y = g.ceil + r; b.vy *= -0.45; }
    for (var i = 0; i < g.hoops.length; i++) {
      var h = g.hoops[i];
      // rim ends
      var ends = [h.lx, h.rx];
      for (var k = 0; k < 2; k++) {
        var dx = b.x - ends[k], dy = b.y - h.y, d = Math.hypot(dx, dy), m = r + h.rr;
        if (d < m && d > 0) { var nx = dx / d, ny = dy / d; b.x = ends[k] + nx * m; b.y = h.y + ny * m; bump(g, b, nx, ny, 0.55, 'rim'); }
      }
      // backboard: a short vertical capsule
      var cy = clamp(b.y, h.bt, h.bb), ddx = b.x - h.bx, ddy = b.y - cy, dd = Math.hypot(ddx, ddy), mm = r + 3 * u;
      if (dd < mm && dd > 0) { var bx = ddx / dd, by = ddy / dd; b.x = h.bx + bx * mm; b.y = cy + by * mm; bump(g, b, bx, by, 0.5, 'board'); }
      // scored: he was above this rim, and is now below it, between the rim ends and falling. Which side he's on is
      // remembered from step to step (b.up), measured against where the hoop is now, because the far hoop bobs: comparing
      // positions within one step missed baskets when the rim rose past him between frames.
      if (b.y < h.y) b.up[i] = 1;
      else if (b.up[i]) {
        if (b.x <= h.lx || b.x >= h.rx) b.up[i] = 0;       // came down outside the rim
        else if (b.vy > 0) { b.up[i] = 0; if (!b.hit[i]) { b.hit[i] = 1; H.scored(g, b, h); } }
      }
    }
  };

  // Settle the streak in throw order: a basket only counts towards YOU'RE ON FIRE (and the kicks) once every ball
  // thrown before it has gone in or missed, so a miss still rolling about can't be skipped by a quick next shot.
  H.resolve = function (g) {
    while (g.queue.length && g.queue[0].res) {
      var b = g.queue.shift();
      if (b.res === 'hit') {
        var h = b.resH;
        g.streak++;
        if (g.onFire && !g.kicks && ++g.fireRun >= H.KICKS_AT) {
          g.kicks = true; g.fx.push({ x: h.x, y: h.y - 52 * g.u, t: -0.2, text: 'FRESH KICKS!' });
        }
        if (!g.onFire && g.streak >= H.FIRE_AT) { g.onFire = true; g.fireMsg = 2.2; g.fireRun = 0; }
      } else {
        g.streak = 0;
        if (g.onFire) { g.onFire = false; g.fx.push({ x: b.x, y: b.y - 30 * g.u, t: 0, text: 'FIRE\u2019S OUT' }); }
      }
    }
  };

  H.scored = function (g, b, h) {
    var swish = !b.touched, pts = h.pts * (swish ? H.SWISH : 1);
    b.scored++;
    if (g.onFire || g.kicks) pts *= H.FIRE_X;
    g.score += pts; g.flash = 0.5;
    b.mood = 'happy'; b.moodT = 0;
    h.sw = 1;
    g.fx.push({ x: h.x, y: h.y - 28 * g.u, t: 0, text: (swish ? 'SWISH +' : '+') + pts });
    if (!b.res && b.n) { b.res = 'hit'; b.resH = h; H.resolve(g); }
    if (!g.rm) for (var i = 0; i < (g.phone ? 10 : 18); i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = (180 + Math.random() * 260) * g.u;
      g.confetti.push({ x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, c: g.pal.conf[i % 4], s: (3 + Math.random() * 3) * g.u, rot: Math.random() * 6 });
    }
  };

  H.update = function (g, dt) {
    g.clock += dt;
    H.placeHoops(g);
    if (g.snap > 0) g.snap -= dt;
    if (g.flash > 0) g.flash -= dt;
    if (g.mT > 0) g.mT -= dt;
    if (g.mode === 'over') g.overT += dt;
    if (g.fireMsg > 0) g.fireMsg -= dt;
    // fireball trail: lime and lavender pixel sparks
    if (g.onFire && !g.rm) {
      var on = g.fly.concat(g.b ? [g.b] : []);
      for (var q = 0; q < on.length; q++) if (on[q].fade > 0.5 && Math.random() < (on[q].held ? 0.25 : 0.7)) {
        var ob = on[q];
        g.parts.push({ x: ob.x + (Math.random() - 0.5) * g.r, y: ob.y + (Math.random() - 0.5) * g.r, vx: -ob.vx * 0.08 + (Math.random() - 0.5) * 40, vy: -ob.vy * 0.08 - 50 * g.u, t: 0, life: 0.25 + Math.random() * 0.25, c: Math.random() < 0.6 ? C.lime : C.lav, s: Math.max(2, Math.round(2.6 * g.u)) });
      }
    }
    for (var pi = g.parts.length - 1; pi >= 0; pi--) {
      var pp = g.parts[pi]; pp.t += dt; pp.x += pp.vx * dt; pp.y += pp.vy * dt;
      if (pp.t > pp.life) g.parts.splice(pi, 1);
    }
    for (var i = 0; i < g.hoops.length; i++) if (g.hoops[i].sw > 0) g.hoops[i].sw = Math.max(0, g.hoops[i].sw - dt * 1.4);
    // the ball in the sling (or the next one loading)
    var b = g.b;
    if (b) {
      b.moodT += dt; b.pop = Math.min(1, b.pop + dt * 4);
      if (b.drag) b.mood = 'grit';
      else if (b.mood !== 'idle' && b.moodT > 0.4) { b.mood = 'idle'; b.moodT = 0; }
    } else if (g.left > 0 && g.mode !== 'over') {
      g.reload -= dt;
      if (g.reload <= 0) H.toPouch(g);
    }
    // balls in flight
    for (var j = g.fly.length - 1; j >= 0; j--) {
      b = g.fly[j];
      b.moodT += dt;
      if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 1.6);
      var n = 4, h = dt / n;
      for (var k = 0; k < n; k++) H.step(g, b, h);
      b.fly += dt;
      if (b.mood === 'wheee' && b.vy > 260 && b.moodT > 0.25) { b.mood = 'scared'; b.moodT = 0; }
      if ((b.mood === 'dizzy' && b.moodT > 0.7) || (b.mood === 'happy' && b.moodT > 1.3)) {
        if (b.y < g.floorY - g.r * 1.95 - 2) { b.mood = b.vy > 200 ? 'scared' : 'wheee'; b.moodT = 0; }
        else if (b.mood === 'dizzy') { b.mood = b.scored ? 'happy' : 'sad'; b.moodT = 0; }
      }
      var onFloor = b.y >= g.floorY - g.r * 1.95 - 0.5, slow = Math.hypot(b.vx, b.vy) < 30 * g.u;
      b.rest = onFloor && slow ? b.rest + dt : 0;
      if (b.rest > 0.6 || b.fly > 9) b.fade -= dt * 3.5;     // settles, then fades away
      if (b.fade <= 0) {
        if (!b.res && b.n) { b.res = 'miss'; H.resolve(g); }
        g.fly.splice(j, 1);
      }
    }
    if (g.mode !== 'over' && g.mode !== 'ready' && g.left <= 0 && !g.b && !g.fly.length) {
      g.mode = 'over'; g.overT = 0; g.newBest = g.score > g.best;
      if (g.newBest) { g.best = g.score; try { localStorage.setItem('bbHoopsBest', g.score); } catch (e) {} }
    }
    for (i = g.fx.length - 1; i >= 0; i--) { g.fx[i].t += dt; if (g.fx[i].t > 1.1) g.fx.splice(i, 1); }
    for (i = g.confetti.length - 1; i >= 0; i--) {
      var c = g.confetti[i]; c.t += dt; c.vy += g.G * 0.6 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= Math.pow(0.4, dt); c.rot += dt * 8;
      if (c.t > 1.4 || c.y > g.floorY) g.confetti.splice(i, 1);
    }
  };

  // ---- drawing -----------------------------------------------------------------------------------
  function line(x, a, b, c, d, w, col) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }

  // Retro pixel brick wall behind the far hoop: from the floor up to just under the score bar, g.wallT thick.
  // Bricks are 8 x 4 wall pixels (mortar included), every other row offset by half a brick; each brick has a lighter
  // top row. Mortar is C.inn (stays black on the ink 404 page), the face line is ink.
  // Pixel graffiti sprayed on the wall (our own little tags), in wall pixels. L = lime, K = pink, W = cream,
  // O = ink (inside a tag). Every tag gets a 1-pixel ink outline plus a drop shadow to the bottom right, so it reads
  // over the bricks like a spray throw-up. at: how far up the wall (0 = floor, 1 = top); drips: [column, length].
  H.GRAFF = [
    { at: 0.90, rows: ['L...L...L', 'LL.LLL.LL', 'LLLLLLLLL', 'LLLLLLLLL', 'LLLLLLLLL'], drips: [[1, 2], [7, 3]] },                         // crown
    { at: 0.70, rows: ['KKKKK..KKKKK.', 'KK..KK.KK..KK', 'KK..KK.KK..KK', 'KKKKK..KKKKK.', 'KK..KK.KK..KK', 'KK..KK.KK..KK', 'KKKKK..KKKKK.'], drips: [[0, 3], [4, 2], [8, 4], [12, 2]] },   // BB tag
    { at: 0.48, rows: ['..LLLL..', '.LLLLLL.', 'LLOLLOLL', 'LLLLLLLL', 'LOLLLLOL', 'LLOOOOLL', '.LLLLLL.', '..LLLL..'], drips: [[3, 3]] },   // his face
    { at: 0.28, rows: ['.KK.KK.', 'KKKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..', '...K...'], drips: [[1, 2], [5, 3]] },                        // heart
    { at: 0.10, rows: ['...W...', '..WWW..', 'WWWWWWW', '.WWWWW.', '..WWW..', '.WW.WW.', '.W...W.'], drips: [] }                          // star
  ];
  // Sticker positions: fx = across the wall (0 left .. 1 right), fy = down it (0 top .. 1 bottom). Saved per visitor
  // in localStorage (bbHoopsWall) once someone moves one; otherwise the defaults from H.GRAFF.
  H.STK_KEY = 'bbHoopsWall';
  H.stickers = function (g) {
    if (g.stk) return;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(H.STK_KEY) || 'null'); } catch (e) {}
    g.stk = []; g.stkOrder = [];
    for (var n = 0; n < H.GRAFF.length; n++) {
      var sv = saved && saved.p && saved.p[n];
      g.stk.push(sv ? { fx: +sv[0] || 0, fy: +sv[1] || 0 } : { fx: n % 2 ? 0.75 : 0.25, fy: 1 - H.GRAFF[n].at });
    }
    if (saved && saved.o && saved.o.length === H.GRAFF.length) g.stkOrder = saved.o.slice();
    else for (n = 0; n < H.GRAFF.length; n++) g.stkOrder.push(n);
  };
  H.saveStickers = function (g) {
    try { localStorage.setItem(H.STK_KEY, JSON.stringify({ p: g.stk.map(function (s) { return [+s.fx.toFixed(3), +s.fy.toFixed(3)]; }), o: g.stkOrder })); } catch (e) {}
  };
  // free room for a sticker on the wall, in wall pixels (keeps its outline, shadow and drips on the bricks)
  H.stkRoom = function (g, n) {
    var wb = g.wallBox, t = H.GRAFF[n], w = t.rows[0].length, h = t.rows.length, dr = 0;
    for (var k = 0; k < t.drips.length; k++) dr = Math.max(dr, t.drips[k][1]);
    return { w: w, h: h, cx: Math.max(0, wb.cols - w - 3), cy: Math.max(0, wb.rows - h - dr - 4) };
  };
  H.stickerAt = function (g, p) {
    if (!g.wallT || !g.grBox || !g.stkOrder) return -1;
    var P = g.wallP;
    for (var i = g.stkOrder.length - 1; i >= 0; i--) {
      var n = g.stkOrder[i], b = g.grBox[n];
      if (b && p.x > b.x - P && p.x < b.x + b.w + P && p.y > b.y - P && p.y < b.y + b.h + P) return n;
    }
    return -1;
  };
  H.moveSticker = function (g, p) {
    var sd = g.sd, wb = g.wallBox, P = g.wallP, rm = H.stkRoom(g, sd.n);
    var col = (p.x - sd.ox - wb.x0) / P - 1, row = (p.y - sd.oy - wb.yt) / P - 2;
    g.stk[sd.n].fx = rm.cx ? clamp(col / rm.cx, 0, 1) : 0.5;
    g.stk[sd.n].fy = rm.cy ? clamp(row / rm.cy, 0, 1) : 0.5;
  };
  H.drawGraffiti = function (g, x0, x1, yt, yb) {
    var x = g.ctx, P = g.wallP;
    H.stickers(g);
    g.wallBox = { x0: x0, yt: yt, cols: Math.round((x1 - x0) / P), rows: Math.floor((yb - yt) / P) };
    g.grBox = [];
    var pal = { L: C.lime, K: C.pink, W: C.cream, O: C.inn };
    for (var o = 0; o < g.stkOrder.length; o++) {
      var n = g.stkOrder[o], t = H.GRAFF[n], rm = H.stkRoom(g, n), w = rm.w, h = rm.h;
      if (w + 3 > g.wallBox.cols) continue;
      var lift = g.sd && g.sd.n === n ? P : 0;   // a picked-up sticker lifts off the wall a little
      var gx = x0 + (1 + Math.round(g.stk[n].fx * rm.cx)) * P - lift;
      var gy = yt + (2 + Math.round(g.stk[n].fy * rm.cy)) * P - lift;
      g.grBox[n] = { x: gx, y: gy, w: w * P, h: h * P };
      // every painted pixel of the tag, drips included
      var px = [];
      for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) if (t.rows[r][c] !== '.') px.push([c, r, t.rows[r][c]]);
      for (var k = 0; k < t.drips.length; k++) {
        var dc = t.drips[k][0], col = '';
        for (r = h - 1; r >= 0 && !col; r--) if (t.rows[r][dc] !== '.' && t.rows[r][dc] !== 'O') col = t.rows[r][dc];
        if (col) for (r = h; r < h + t.drips[k][1]; r++) px.push([dc, r, col]);
      }
      x.fillStyle = C.inn;   // outline + shadow (deeper while lifted)
      var sh = 4 + (lift ? 2 : 0);
      for (var i = 0; i < px.length; i++) x.fillRect(gx + (px[i][0] - 1) * P, gy + (px[i][1] - 1) * P, sh * P, sh * P);
      for (i = 0; i < px.length; i++) { x.fillStyle = pal[px[i][2]]; x.fillRect(gx + px[i][0] * P, gy + px[i][1] * P, P, P); }
    }
  };
  H.drawWall = function (g) {
    if (!g.wallT) return;
    var x = g.ctx, P = g.wallP, x0 = g.wallX, x1 = g.wallX + g.wallT, yb = Math.round(g.floorY), yt = Math.round(g.top + g.fs), bw = 8 * P, bh = 4 * P;
    var col = g.pal.wall || H.THEMES.green.wall;
    x.fillStyle = C.inn; x.fillRect(x0, yt, x1 - x0, yb - yt);
    for (var row = 0, y = yb - bh; y > yt - bh; row++, y -= bh) {
      var top = Math.max(y, yt), off = row % 2 ? -bw / 2 : 0;
      for (var bx = x0 + off; bx < x1; bx += bw) {
        var l = Math.max(bx + P, x0 + P), rr = Math.min(bx + bw, x1), h = y + bh - P - top;
        if (rr <= l || h <= 0) continue;
        x.fillStyle = col[0]; x.fillRect(l, top, rr - l, h);
        if (top === y) { x.fillStyle = col[1]; x.fillRect(l, top, rr - l, P); }
      }
    }
    H.drawGraffiti(g, x0, x1, yt, yb);
    x.fillStyle = C.ink; x.fillRect(x0 - P, yt, P, yb - yt);   // face of the wall
  };

  H.drawHoopBack = function (g, h) {
    var x = g.ctx, u = g.u;
    // pole down to the floor, behind everything
    x.fillStyle = C.ink;
    x.fillRect(h.bx + 2 * u, h.bb, 3 * u, g.floorY - h.bb);
    x.fillRect(h.bx - 6 * u, g.floorY - 3 * u, 19 * u, 3 * u);
    // backboard
    var bw = 9 * u;
    x.fillStyle = C.lav; x.fillRect(h.bx, h.bt, bw, h.bb - h.bt);
    x.lineWidth = 1.5; x.strokeStyle = C.ink; x.strokeRect(h.bx, h.bt, bw, h.bb - h.bt);
    // points sign above the board
    x.font = '700 ' + g.fs + 'px ' + g.font; x.textAlign = 'center'; x.textBaseline = 'bottom';
    x.fillStyle = C.ink; x.fillText(h.pts, h.bx + bw / 2, h.bt - 4 * u);
    // bracket from board to rim
    line(x, h.rx, h.y, h.bx, h.y, 3 * u, C.ink);
    // back half of the rim
    x.lineWidth = 4 * u; x.strokeStyle = h.pts >= 50 ? C.lime : g.pal.rim;
    x.beginPath(); x.ellipse(h.x, h.y, h.rw / 2, h.rw * 0.11, 0, Math.PI, Math.PI * 2); x.stroke();
  };

  H.drawHoopFront = function (g, h) {
    var x = g.ctx, u = g.u, hw = h.rw / 2, depth = h.rw * 0.62, bw = hw * 0.62;
    var sw = Math.sin(h.sw * 18) * h.sw * 5 * u, stretch = 1 + h.sw * 0.25;
    var by = h.y + depth * stretch;
    // net: lavender lattice, swishes when the ball drops through
    x.strokeStyle = C.lav; x.lineWidth = 1.5;
    x.beginPath();
    var cols = 6;
    for (var i = 0; i <= cols; i++) {
      var t = i / cols, tx = h.x - hw + t * 2 * hw, bx = h.x - bw + t * 2 * bw + sw;
      x.moveTo(tx, h.y); x.lineTo(bx, by);
      if (i < cols) { var nx = h.x - bw + (t + 1 / cols) * 2 * bw + sw; x.moveTo(tx, h.y); x.lineTo(nx, by); }
    }
    for (var j = 1; j <= 2; j++) {
      var f = j / 3, yy = h.y + (by - h.y) * f, ww = hw + (bw - hw) * f;
      x.moveTo(h.x - ww + sw * f, yy); x.lineTo(h.x + ww + sw * f, yy);
    }
    x.moveTo(h.x - bw + sw, by); x.lineTo(h.x + bw + sw, by);
    x.stroke();
    // front half of the rim
    x.lineWidth = 4 * u; x.strokeStyle = h.pts >= 50 ? C.lime : g.pal.rim; x.lineCap = 'round';
    x.beginPath(); x.ellipse(h.x, h.y, hw, h.rw * 0.11, 0, 0, Math.PI); x.stroke();
    x.lineCap = 'butt';
  };

  // pixel sprites (flame, high-tops): ink outline, or deep purple on the ink 404 page, where ink would turn cream
  H.outline = function () { return (window.BB404 && window.BB404.on && window.BB404.DEEP) || C.ink; };
  H.drawSling = function (g, part) {
    var x = g.ctx, u = g.u, sx = g.sx, fy = g.forkY, fl = 26 * u, b = g.b;
    var wood = (window.BB404 && window.BB404.on && window.BB404.SLING) || C.ink;   // the catapult is purple on the ink 404 page
    var lx = sx - fl, rx = sx + fl * 0.9;
    if (part === 'back') {
      // stem and fork (ink), back band
      x.strokeStyle = wood; x.lineCap = 'round'; x.lineJoin = 'round';
      x.lineWidth = 11 * u;
      x.beginPath(); x.moveTo(sx, g.floorY); x.lineTo(sx, fy + 46 * u); x.stroke();
      x.lineWidth = 9 * u;
      x.beginPath(); x.moveTo(sx, fy + 50 * u); x.quadraticCurveTo(sx, fy + 26 * u, rx, fy - 6 * u); x.stroke();
      if (b) band(rx, fy - 2 * u);
      x.lineCap = 'butt';
    } else {
      x.strokeStyle = wood; x.lineCap = 'round'; x.lineWidth = 9 * u;
      x.beginPath(); x.moveTo(sx, fy + 50 * u); x.quadraticCurveTo(sx, fy + 26 * u, lx, fy - 6 * u); x.stroke();
      if (b) band(lx, fy - 2 * u);
      else if (g.snap > 0) {
        // bands twang back after release
        var k = g.snap / 0.35, wob = Math.sin(k * 30) * k * 12 * u;
        x.strokeStyle = C.lav; x.lineWidth = 5 * u;
        x.beginPath(); x.moveTo(lx, fy - 2 * u); x.quadraticCurveTo(sx + wob, fy + 6 * u, rx, fy - 2 * u); x.stroke();
      } else {
        x.strokeStyle = C.lav; x.lineWidth = 5 * u;
        x.beginPath(); x.moveTo(lx, fy - 2 * u); x.quadraticCurveTo(sx, fy + 4 * u, rx, fy - 2 * u); x.stroke();
      }
      x.lineCap = 'butt';
    }
    function band(ax, ay) {
      // band runs to the back of the ball
      var dx = b.x - g.pouch.x, dy = b.y - g.pouch.y, d = Math.hypot(dx, dy) || 1;
      var bx = b.x + dx / d * g.r * 0.7, by = b.y + dy / d * g.r * 0.7;
      x.strokeStyle = C.lav; x.lineWidth = (5 - 2 * (b.pull || 0)) * u;
      x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
    }
  };

  H.drawAim = function (g) {
    var b = g.b; if (!b || !b.drag || b.pull < 0.14) return;
    var v = H.launchV(g); if (!v) return;
    var x = g.ctx, px = b.x, py = b.y, vx = v.vx, vy = v.vy, dt = 0.055;
    x.fillStyle = C.lav;
    for (var i = 1; i <= 9; i++) {
      vy += g.G * dt; px += vx * dt; py += vy * dt;
      if (py > g.floorY) break;
      x.globalAlpha = 1 - i / 11;
      x.beginPath(); x.arc(px, py, (4.2 - i * 0.28) * g.u, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;
  };

  // The ball as a character, same style as the Sling footer's: lime ball, solid ink face, stick arms and legs.
  // Drawn in ball space (radius r). k = how hard it's being pulled (0-1).
  H.drawGuy = function (x, r, mood, t, k, kicks) {
    var lw = Math.max(1.6, r * 0.13);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = C.ink; x.fillStyle = C.ink; x.lineWidth = lw;
    var feet = [];
    function limb(sx, sy, a1, a2, L1, L2) {   // joint -> elbow/knee -> hand/foot, angles in radians
      var ex = sx + Math.cos(a1) * L1, ey = sy + Math.sin(a1) * L1, fx = ex + Math.cos(a2) * L2, fy = ey + Math.sin(a2) * L2;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.lineTo(fx, fy); x.stroke();
      return { x: fx, y: fy };
    }
    function arms(a1, a2, b1, b2) {   // left arm angles, right arm angles (0 = pointing right, PI/2 = down)
      limb(-r * 0.9, r * 0.15, a1, a2, r * 0.6, r * 0.55);
      limb(r * 0.9, r * 0.15, b1, b2, r * 0.6, r * 0.55);
    }
    function legs(a1, a2, b1, b2) {
      feet = [limb(-r * 0.38, r * 0.86, a1, a2, r * 0.5, r * 0.5), limb(r * 0.38, r * 0.86, b1, b2, r * 0.5, r * 0.5)];
    }
    var P = Math.PI, f, g2, sw;
    // limbs go behind the ball
    if (mood === 'idle') {                       // hanging loose, a gentle sway
      sw = Math.sin(t * 2) * 0.08;
      arms(P - 1.15 + sw, P - 1.45 + sw, 1.15 - sw, 1.45 - sw);
      legs(P / 2 + 0.25, P / 2 + 0.1, P / 2 - 0.25, P / 2 - 0.1);
    } else if (mood === 'grit') {                // gripping the bands, legs braced
      var tr = Math.sin(t * 40) * 0.05 * k;
      arms(P + 0.7 + tr, P + 1.3 + tr, -0.7 - tr, -1.3 - tr);
      legs(P / 2 + 0.55, P / 2 + 0.2, P / 2 - 0.55, P / 2 - 0.2);
    } else if (mood === 'wheee' || mood === 'scared') {   // flailing: arms windmill, legs kick
      var sp = mood === 'scared' ? 22 : 16;
      f = Math.sin(t * sp) * 0.6; g2 = Math.sin(t * sp + 1.7) * 0.6;
      arms(P + 1.0 + f, P + 1.5 - f * 1.2, -1.0 + g2, -1.5 - g2 * 1.2);
      legs(P / 2 + 0.4 + g2 * 0.7, P / 2 + f * 0.8, P / 2 - 0.4 + f * 0.7, P / 2 + g2 * 0.8);
    } else if (mood === 'happy') {               // both arms up, waving, little kicks
      f = Math.sin(t * 16) * 0.35;
      arms(P + 1.0, P + 1.5 + f, -1.0, -1.5 - f);
      legs(P / 2 + 0.3 + f * 0.5, P / 2 + 0.1, P / 2 - 0.3 - f * 0.5, P / 2 - 0.1);
    } else if (mood === 'dizzy') {               // floppy
      f = Math.sin(t * 9) * 0.3;
      arms(P - 0.6 + f, P - 1.2 + f, 0.6 - f, 1.2 - f);
      legs(P / 2 + 0.5, P / 2 + 0.2 + f, P / 2 - 0.5, P / 2 - 0.2 - f);
    } else {                                     // sad: arms limp, slumped
      arms(P - 1.35, P - 1.5, 1.35, 1.5);
      legs(P / 2 + 0.15, P / 2, P / 2 - 0.15, P / 2);
    }
    x.fillStyle = C.lime; x.beginPath(); x.arc(0, 0, r, 0, P * 2); x.fill();
    // high-tops on the feet, toes pointing outwards
    if (kicks && feet.length) {
      var kp = Math.max(1.5, r * 0.12), rows = H.KICKS, kw = rows[0].length, kh = rows.length, col = { O: H.outline(), P: C.purps, L: C.lime, V: C.lav };
      for (var fi = 0; fi < 2; fi++) {
        var ft = feet[fi], dir = fi ? 1 : -1;
        for (var ky = 0; ky < kh; ky++) for (var kx = 0; kx < kw; kx++) {
          var kc = col[rows[ky][kx]]; if (!kc) continue;
          x.fillStyle = kc;
          x.fillRect(ft.x + dir * (kx - 1.5) * kp - (dir < 0 ? kp : 0), ft.y + (ky - kh + 1.5) * kp, kp + 0.3, kp + 0.3);
        }
      }
    }
    x.fillStyle = C.inn; x.strokeStyle = C.inn;   // the face is always black on the lime ball
    var ex = r * 0.34, ey = -r * 0.16, er = r * 0.15, s;
    if (mood === 'idle' || mood === 'sad') {     // relaxed, half-closed eyes
      var blink = (t % 3.2) < 0.12;
      for (s = -1; s <= 1; s += 2) {
        x.beginPath();
        if (blink) { x.moveTo(s * ex - er, ey); x.lineTo(s * ex + er, ey); x.stroke(); }
        else { x.arc(s * ex, ey, er, 0, P); x.fill(); }
      }
      x.beginPath();
      if (mood === 'idle') x.arc(0, r * 0.12, r * 0.28, 0.25 * P, 0.75 * P);     // easy smile
      else x.arc(0, r * 0.62, r * 0.26, 1.25 * P, 1.75 * P);                     // frown
      x.stroke();
    } else if (mood === 'grit') {                // focused: eyes narrow, a cheeky smirk that grows as you pull
      var nar = 0.55 - 0.2 * k;
      for (s = -1; s <= 1; s += 2) { x.beginPath(); x.ellipse(s * ex, ey + er * 0.2, er, er * nar, 0, 0, P * 2); x.fill(); }
      var sr = r * (0.2 + 0.1 * k);
      x.beginPath(); x.arc(r * 0.06, r * 0.22, sr, 0.15 * P, 0.7 * P); x.stroke();
    } else if (mood === 'wheee') {               // wide-eyed with a big open grin
      for (s = -1; s <= 1; s += 2) { x.beginPath(); x.arc(s * ex, ey - r * 0.04, er * 1.15, 0, P * 2); x.fill(); }
      x.beginPath(); x.moveTo(-r * 0.38, r * 0.14); x.arc(0, r * 0.14, r * 0.38, 0, P); x.closePath(); x.fill();
    } else if (mood === 'scared') {              // wide eyes, open O
      for (s = -1; s <= 1; s += 2) { x.beginPath(); x.arc(s * ex, ey - r * 0.04, er * 1.3, 0, P * 2); x.fill(); }
      x.beginPath(); x.ellipse(0, r * 0.4, r * 0.15, r * 0.2, 0, 0, P * 2); x.fill();
    } else if (mood === 'happy') {               // ^ ^ eyes and a big grin
      for (s = -1; s <= 1; s += 2) { x.beginPath(); x.arc(s * ex, ey + r * 0.06, er, P * 1.1, P * 1.9); x.stroke(); }
      x.beginPath(); x.moveTo(-r * 0.4, r * 0.14); x.arc(0, r * 0.14, r * 0.4, 0, P); x.closePath(); x.fill();
    } else if (mood === 'dizzy') {               // X eyes, wobbly mouth
      for (s = -1; s <= 1; s += 2) {
        x.beginPath(); x.moveTo(s * ex - er, ey - er); x.lineTo(s * ex + er, ey + er); x.moveTo(s * ex + er, ey - er); x.lineTo(s * ex - er, ey + er); x.stroke();
      }
      x.beginPath();
      for (q = 0; q <= 6; q++) { var wx = -r * 0.24 + q * r * 0.08, wy = r * 0.38 + (q % 2 ? -1 : 1) * r * 0.05; if (q) x.lineTo(wx, wy); else x.moveTo(wx, wy); }
      x.stroke();
    }
    x.lineCap = 'butt'; x.lineJoin = 'miter';
  };

  H.drawBall = function (g, b) {
    var x = g.ctx, r = g.r * (b.held ? Math.max(0.2, 0.4 + 0.6 * easeBack(clamp(b.pop, 0, 1))) : 1);
    var sp = Math.hypot(b.vx, b.vy);
    x.save(); x.translate(b.x, b.y);
    if (g.onFire) H.drawFlame(g, b, r, sp);
    // stretch along the flight path, squash on impact
    if (!b.held && sp > 200) {
      var st = 1 + Math.min(0.12, sp / 9000), a = Math.atan2(b.vy, b.vx);
      x.rotate(a); x.scale(st, 1 / st); x.rotate(-a);
    } else if (b.drag) {
      var pa = Math.atan2(b.y - g.pouch.y, b.x - g.pouch.x), ps = 1 + b.pull * 0.12;
      x.rotate(pa); x.scale(ps, 1 / ps); x.rotate(-pa);
    }
    if (b.sq > 0) { x.rotate(b.sqa); x.scale(1 - b.sq, 1 + b.sq * 0.8); x.rotate(-b.sqa); }
    H.drawGuy(x, r, b.mood, g.clock, b.pull || 0, g.kicks);
    x.restore();
  };
  // the Brave Beyond pixel flame wrapped round the ball, trailing behind it and flickering
  H.drawFlame = function (g, b, r, sp) {
    var x = g.ctx, rows = H.FLAME, w = rows[0].length, h = rows.length, P = Math.max(2, Math.round(r / 3.6));
    var flip = Math.floor(g.clock * 12) % 2, grow = 1 + Math.sin(g.clock * 23) * 0.06;
    var a = (!b.held && sp > 60) ? Math.atan2(-b.vy, -b.vx) + Math.PI / 2 : 0;   // tip points away from travel
    x.save(); x.rotate(a); x.scale(1, grow);
    var ox = -w * P / 2, oy = -h * P + r * 1.05, col = { O: H.outline(), L: C.lime, V: C.lav };
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var ch = rows[j][flip ? w - 1 - i : i];
      if (col[ch]) { x.fillStyle = col[ch]; x.fillRect(Math.round(ox + i * P), Math.round(oy + j * P), P, P); }
    }
    x.restore();
  };
  function easeBack(t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  H.draw = function (g) {
    var x = g.ctx, W = g.W, u = g.u, i;
    x.clearRect(0, 0, W, g.H);
    if (g.frame) { x.fillStyle = g.pal.bg; x.fillRect(0, 0, W, g.H); H.drawFoot(g); }
    // HUD
    x.textBaseline = 'alphabetic'; x.fillStyle = C.ink;
    x.font = (g.flash > 0 ? '700 ' : '500 ') + g.fs + 'px ' + g.font; x.textAlign = 'left';
    var pad = W < 560 ? 16 : Math.round(W * 0.05);   // score bar side padding, the same in every footer game
    var hb = g.hy + Math.round(g.fs * 0.35);          // text baseline that centres the score bar on g.hy, like the other games
    x.fillStyle = g.flash > 0 ? g.pal.flash : C.ink;
    x.fillText('SCORE ' + g.score, pad, hb);
    x.fillStyle = C.ink; x.font = '500 ' + g.fs + 'px ' + g.font;
    var sw = x.measureText('SCORE 0000').width + g.fs * 1.5;
    x.font = '500 ' + g.fs + 'px ' + g.font;
    var bestR = (window.BBA && BBA.hud ? BBA.hud(g.st, W - pad, g.hy, W) : W - pad) - (window.BBA && BBA.hudOn(g.st) ? 4 : 0);
    var bestL = bestR - x.measureText('BEST ' + g.best).width;
    var dsp = Math.min(g.fs * 0.8, (bestL - g.fs - pad - sw) / H.BALLS), drr = Math.min(g.fs * 0.26, dsp * 0.34);   // ball dots fit before BEST
    for (i = 0; i < H.BALLS; i++) {
      x.beginPath(); x.arc(pad + sw + i * dsp, g.hy, drr, 0, Math.PI * 2);
      if (i < g.left) { x.fillStyle = C.lime; x.fill(); }
      x.lineWidth = 1.5; x.strokeStyle = C.ink; x.stroke();
    }
    if (!g.phone && (g.onFire ? Math.floor(g.clock * 6) % 2 : g.kicks)) {   // flashing while on fire, steady once it's just the kicks
      x.textAlign = 'left'; x.fillStyle = g.onFire ? g.pal.fire : C.ink; x.font = '600 ' + g.fs + 'px ' + g.font;
      x.fillText((g.onFire ? 'ON FIRE x' : 'KICKS x') + H.FIRE_X, pad + sw + H.BALLS * dsp + g.fs, hb);
    }
    x.textAlign = 'right'; x.fillStyle = C.ink; x.font = '500 ' + g.fs + 'px ' + g.font;
    x.fillText('BEST ' + g.best, bestR, hb);
    if (g.frame) H.drawNav(g);   // the logo sits back with the score bar, so the ball flies in front of it
    // floor rule
    x.fillStyle = C.ink; x.fillRect(0, g.floorY, W, 1.5);
    H.drawWall(g);
    for (i = 0; i < g.hoops.length; i++) H.drawHoopBack(g, g.hoops[i]);
    H.drawSling(g, 'back');
    H.drawAim(g);
    for (i = 0; i < g.fly.length; i++) { x.globalAlpha = Math.max(0, g.fly[i].fade); H.drawBall(g, g.fly[i]); }
    x.globalAlpha = 1;
    if (g.b) H.drawBall(g, g.b);
    H.drawSling(g, 'front');
    for (i = 0; i < g.hoops.length; i++) H.drawHoopFront(g, g.hoops[i]);
    // confetti
    for (i = 0; i < g.confetti.length; i++) {
      var c = g.confetti[i]; x.save(); x.translate(c.x, c.y); x.rotate(c.rot); x.globalAlpha = Math.max(0, 1 - c.t / 1.4);
      x.fillStyle = c.c; x.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2); x.restore();
    }
    x.globalAlpha = 1;
    // fire sparks
    for (i = 0; i < g.parts.length; i++) {
      var q = g.parts[i]; x.globalAlpha = Math.max(0, 1 - q.t / q.life); x.fillStyle = q.c;
      x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s);
    }
    x.globalAlpha = 1;
    // YOU'RE ON FIRE! slams in, holds, then fades
    if (g.fireMsg > 0) {
      var e = 2.2 - g.fireMsg, sc = e < 0.18 ? 1.6 - (e / 0.18) * 0.6 : 1, big = Math.round(Math.min(g.fs * 3.4, W / 9));
      x.save(); x.translate(W / 2, g.top + (g.floorY - g.top) * 0.3); x.scale(sc, sc);
      x.globalAlpha = g.fireMsg < 0.4 ? g.fireMsg / 0.4 : 1;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = g.pal.fire;
      x.font = '700 ' + big + 'px ' + g.font; x.fillText('YOU\u2019RE ON FIRE!', 0, 0);
      x.restore(); x.globalAlpha = 1; x.textBaseline = 'alphabetic';
    }
    // score pop-ups
    x.textAlign = 'center'; x.font = '700 ' + Math.round(g.fs * 1.25) + 'px ' + g.font;
    for (i = 0; i < g.fx.length; i++) {
      var f = g.fx[i]; if (f.t < 0) continue;
      x.globalAlpha = f.t < 0.8 ? 1 : 1 - (f.t - 0.8) / 0.3;
      x.fillStyle = g.pal.pop; x.fillText(f.text, f.x, f.y - f.t * 40 * u);
    }
    x.globalAlpha = 1;
    // first-time hint
    if (g.mode === 'ready' && g.b && !g.b.drag) {
      x.textAlign = 'left'; x.font = '500 ' + g.fs + 'px ' + g.font; x.fillStyle = C.ink;
      if (g.phone) x.fillText('Drag the ball back, let go', Math.max(16, Math.round(W * 0.05)), g.top + g.fs * 0.6);
      else x.fillText('Pull the ball back and let go', g.sx - 30 * u, g.forkY - 48 * u + Math.sin(g.clock * 3) * 2 * u);
    }
    if (g.mode === 'over') H.drawOver(g);
    else if (window.BBPILL && window.BBPILL.place) window.BBPILL.place(g.st, 'again', { show: false });
    if (g.frame) H.drawCursor(g);
    if (g.sky) H.drawSky(g);
  };

  // high balls keep flying above the game, over the footer's top padding and the arcade button, up to the footer's top edge
  H.syncSky = function (g, f) {
    var c = g.sky; if (!c) { g.ceil = 0; return; }
    var h = Math.max(0, Math.round(g.st.getBoundingClientRect().top - f.getBoundingClientRect().top));
    g.ceil = -h;
    if (h === g.skyH && c.width === Math.round(g.W * g.skyD)) return;
    var d = g.skyD = Math.min(2, window.devicePixelRatio || 1);
    g.skyH = h; c.width = Math.round(g.W * d); c.height = Math.max(1, Math.round(h * d)); c.style.height = h + 'px';
  };
  H.drawSky = function (g) {
    var c = g.sky, x = c.getContext('2d'), list = g.fly.concat(g.b ? [g.b] : []), main = g.ctx, any = false;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    for (var i = 0; i < list.length; i++) if (list[i].y < g.r * 3) any = true;
    if (!any || !g.skyH) return;
    x.setTransform(g.skyD, 0, 0, g.skyD, 0, g.skyH * g.skyD);   // same coordinates as the game, shifted down by the sky
    g.ctx = x;
    for (i = 0; i < list.length; i++) if (list[i].y < g.r * 3) { x.globalAlpha = Math.max(0, list[i].fade == null ? 1 : list[i].fade); H.drawBall(g, list[i]); }
    x.globalAlpha = 1; g.ctx = main;
  };

  // frame mode only: the footer's links row (ink rule, Instagram / Privacy Policy / rights line), like the site
  // frame mode only: the site's footer bottom, drawn as it looks on the live site (centred): round outline Instagram
  // button, PRIVACY POLICY / COOKIE SETTINGS ink pills, then the rights line. Sized like the phone footer at 2x.
  H.FOOT_H = 14 + 44 + 18 + 14 + 9 + 17 + 22;   // the site's footer links stack under the game, in css px
  H.drawFoot = function (g) {
    var x = g.ctx, W = g.W, k = 1, cx = W / 2, y = g.H - g.footH + 14;
    // Instagram button: 44px circle, 1px ink outline, camera glyph
    var R = 22 * k;
    x.strokeStyle = C.ink; x.lineWidth = Math.max(1, 1 * k);
    x.beginPath(); x.arc(cx, y + R, R - x.lineWidth / 2, 0, Math.PI * 2); x.stroke();
    var gs = 18 * k, gx = cx - gs / 2, gy = y + R - gs / 2;
    x.lineWidth = 1.6 * k;
    x.beginPath(); if (x.roundRect) x.roundRect(gx + 1.5 * k, gy + 1.5 * k, gs - 3 * k, gs - 3 * k, 4.5 * k); else x.rect(gx + 1.5 * k, gy + 1.5 * k, gs - 3 * k, gs - 3 * k); x.stroke();
    x.beginPath(); x.arc(cx, y + R, 3.6 * k, 0, Math.PI * 2); x.stroke();
    x.fillStyle = C.ink; x.beginPath(); x.arc(cx + 4.6 * k, y + R - 4.6 * k, 1.1 * k, 0, Math.PI * 2); x.fill();
    // pills: ink, #F4F4F4 uppercase 9px text, letter-spaced
    y += 44 * k + 18 * k;
    var labels = ['PRIVACY POLICY', 'COOKIE SETTINGS'], ph = 14 * k, gap = 6 * k, padX = 6.5 * k, fs = 9 * k;
    x.font = '500 ' + fs + 'px ' + g.font;
    var ls = 0.54 * k, ws = labels.map(function (t) { return x.measureText(t).width + ls * (t.length - 1) + padX * 2; });
    var px = cx - (ws[0] + gap + ws[1]) / 2;
    x.textBaseline = 'middle'; x.textAlign = 'left';
    for (var i = 0; i < 2; i++) {
      x.fillStyle = C.ink; x.beginPath(); if (x.roundRect) x.roundRect(px, y, ws[i], ph, 2 * k); else x.rect(px, y, ws[i], ph); x.fill();
      x.fillStyle = '#F4F4F4';
      var tx = px + padX, t = labels[i];
      for (var j = 0; j < t.length; j++) { x.fillText(t[j], tx, y + ph / 2 + 0.5 * k); tx += x.measureText(t[j]).width + ls; }
      px += ws[i] + gap;
    }
    // rights line
    y += ph + 9 * k;
    x.fillStyle = C.ink; x.font = '500 ' + 12 * k + 'px ' + g.font; x.textAlign = 'center';
    x.fillText('All rights reserved \u00A9 ' + new Date().getFullYear() + ' Brave Beyond', cx, y + 8.5 * k);
    x.textBaseline = 'alphabetic';
  };

  // frame mode only: a small stacked Brave Beyond logo centred at the top (paths from BBB.LOGO, as in the bricks game)
  H.LOGO_W = 92;   // css px wide
  H.drawNav = function (g) {
    var B = window.BBB; if (!B || !B.LOGO || !window.Path2D) return;
    if (!H.logo) H.logo = B.LOGO.map(function (d) { return new Path2D(d); });
    var x = g.ctx, w = H.LOGO_W, h = w * B.VH / B.VW;
    x.save(); x.translate(g.W / 2 - w / 2, g.hy + 14); x.scale(w / B.VW, h / B.VH);   // sits just under the score bar
    x.fillStyle = C.ink; for (var i = 0; i < H.logo.length; i++) x.fill(H.logo[i]); x.restore();
  };
  H.drawCursor = function (g) {
    if (!(g.mT > 0) || !g.hover) return;
    var x = g.ctx; x.fillStyle = C.lime;
    x.beginPath(); x.arc(g.mx, g.my, 7, 0, Math.PI * 2); x.fill();
  };

  H.drawOver = function (g) {
    var x = g.ctx, W = g.W, cy = g.top + (g.floorY - g.top) * 0.34, a = Math.min(1, g.overT * 3);
    x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = C.ink; x.font = '700 ' + Math.round(g.fs * 2.6) + 'px ' + g.font;
    x.fillText(g.newBest ? 'NEW BEST' : 'OUT OF BALLS', W / 2, cy);
    x.font = '500 ' + Math.round(g.fs * 1.3) + 'px ' + g.font;
    x.fillText(g.score + ' points', W / 2, cy + g.fs * 2);
    var bh = W < 480 ? 36 : 40, by = Math.round(cy + g.fs * 3.4);
    var th = g.pal === H.THEMES.purple ? 'purple' : 'green';
    if (g.frame || !window.BBPILL.place) g.btn = window.BBPILL.draw(x, W / 2, by + bh / 2, 'Play again', { W: W, font: g.font, theme: th, alpha: a });   // the recorder draws it into the video
    else {   // on the site it's a real button over the canvas (reverse squiggle + bounce, 10z-footer-pill.js)
      g.btn = null;
      window.BBPILL.place(g.st, 'again', { show: true, x: W / 2, y: by + bh / 2, text: 'Play again', theme: th, enabled: g.overT > 0.6,
        onClick: function () { if (g.mode === 'over') H.reset(g); } });
    }
    x.globalAlpha = 1; x.textBaseline = 'alphabetic';
  };

  // ---- mount -------------------------------------------------------------------------------------
  function footer() {
    if (window.BBH_PREVIEW) return document.querySelector('.bb-footer');
    var f = document.querySelector(H.SEL);
    if (f) return f;
    var path = location.pathname.replace(/\/+$/, '') || '/';
    if (H.PATHS.indexOf(path) < 0) return null;
    var cs = document.querySelectorAll('[data-barba="container"]'), c = cs[cs.length - 1];
    return (c && c.querySelector('.bb-footer')) || document.querySelector('.bb-footer');
  }
  H.mount = function (f0, theme) {
    if (H.g) { H.g.stop(); H.g = null; }
    var f = f0 || footer();
    if (!f) return false;
    f.classList.add('bbhp-on');
    var st = f.querySelector('.bbhp-stage');
    if (!st) { st = document.createElement('div'); st.className = 'bbhp-stage'; st.innerHTML = '<canvas aria-label="Mini game: pull the ball back in the slingshot and fling it into the hoops"></canvas>'; f.insertBefore(st, f.firstChild); }
    var cv = st.querySelector('canvas'), best = 0, sky = null;
    if (!window.BBH_FRAME && !st.querySelector('.bbhp-sky')) { sky = document.createElement('canvas'); sky.className = 'bbhp-sky'; sky.setAttribute('aria-hidden', 'true'); st.appendChild(sky); }
    try { best = +localStorage.getItem('bbHoopsBest') || 0; } catch (e) {}
    var g = { st: st, cv: cv, sky: sky, ceil: 0, skyH: 0, skyD: 1, ctx: cv.getContext('2d'), W: 0, best: best, clock: 0, fx: [], confetti: [], streak: 0, flash: 0, snap: 0, mT: 0, mx: 0, my: 0,
      rm: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
      font: getComputedStyle(document.body).fontFamily || 'sans-serif',
      fly: [], parts: [], reload: 0, b: null, themeName: theme || null };
    H.size(g); H.reset(g); H.input(g);
    var raf = 0, last = performance.now(), dead = false;
    var ro = window.ResizeObserver ? new ResizeObserver(function () { H.size(g); }) : null;
    if (ro) ro.observe(st);
    var onWinH = function () { H.size(g); };   // the window getting shorter / taller changes the shared game height on laptops
    window.addEventListener('resize', onWinH);
    function loop(now) {
      if (dead || !cv.isConnected) return;
      var dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;   // never negative (a frame stamp can predate mount)
      if (!g.W) H.size(g);
      var r = st.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
      if (g.W && r.bottom > 0 && r.top < vh && r.width > 0) { H.syncSky(g, f); H.update(g, dt); H.draw(g); }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    g.stop = function () { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener('resize', onWinH); if (g.offInput) g.offInput(); };
    H.g = g;
    return true;
  };
  if (window.BBH_PREVIEW) H.mount();   // the stand-alone preview / recorder page
  // on the site it's started by the footer arcade (18-footer-arcade.js)
  (window.BBARCADE = window.BBARCADE || []).push({ id: 'hoops', name: 'Hoops', themes: ['green', 'purple'],
    ns: [], paths: H.PATHS, cls: 'bbhp-on', stage: '.bbhp-stage',
    mount: function (f, t) { return H.mount(f, t); }, stop: function () { if (H.g) { H.g.stop(); H.g = null; } } });
})();
