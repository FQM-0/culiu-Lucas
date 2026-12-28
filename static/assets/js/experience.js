/* 草原帝国 · 体验厅 —— 骑射 / 围猎 / 毡帐 / 四季迁徙 */
(function () {
  "use strict";

  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };
  var rand = function (min, max) { return min + Math.random() * (max - min); };
  var byId = function (id) { return document.getElementById(id); };

  function watch(canvas) {
    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }, { threshold: 0 }).observe(canvas);
    }
    return function () { return visible; };
  }

  /* ==========================================================
     01 · 骑射
     ========================================================== */
  (function archery() {
    var canvas = byId("archery-canvas");
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var W = 1000, H = 560;
    var BOW = { x: 132, y: 442 };
    var TARGET = { x: 784, y: 246, r: 64 };
    var GROUND = 486;
    var GRAV = 640;
    var isVisible = watch(canvas);

    var el = {
      arrows: byId("ar-arrows"),
      score: byId("ar-score"),
      wind: byId("ar-wind"),
      msg: byId("ar-msg"),
      result: byId("ar-result"),
      reset: byId("ar-reset")
    };

    var state = {
      arrows: 5, score: 0, wind: 0,
      charging: false, chargeStart: 0, power: 0,
      aim: { x: 700, y: 230 }, pointerDown: false,
      shot: null, floats: [], particles: [], ring: null,
      done: false, t: 0
    };

    var blades = [];
    for (var i = 0; i < 170; i++) {
      blades.push({
        x: rand(0, W), y: rand(GROUND + 4, H),
        h: rand(7, 19), lean: rand(-5, 5),
        a: rand(0.05, 0.2), w: rand(0.6, 1.4)
      });
    }

    var clouds = [];
    for (var c = 0; c < 7; c++) {
      clouds.push({
        x: rand(0, W), y: rand(26, 200),
        w: rand(130, 320), h: rand(9, 24),
        a: rand(0.035, 0.09), v: rand(2, 8)
      });
    }

    var birds = [];
    for (var bd = 0; bd < 5; bd++) {
      birds.push({ x: rand(0, W), y: rand(86, 190), s: rand(3, 6), v: rand(7, 15), phase: rand(0, Math.PI * 2) });
    }

    var windMarks = [];
    for (var wm = 0; wm < 16; wm++) {
      windMarks.push({ x: rand(0, W), y: rand(410, 540), len: rand(18, 54), a: rand(0.05, 0.12), v: rand(18, 46) });
    }

    function fit() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener("resize", fit);

    function setMsg(text, live) {
      el.msg.textContent = text;
      el.msg.classList.toggle("is-live", !!live);
    }

    function newWind() {
      state.wind = Math.round(rand(-4, 4));
      el.wind.textContent = state.wind === 0 ? "无风" : (state.wind > 0 ? "→ " : "← ") + Math.abs(state.wind);
    }
    newWind();

    function toLocal(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / rect.width * W,
        y: (event.clientY - rect.top) / rect.height * H
      };
    }

    canvas.addEventListener("pointerdown", function (event) {
      if (state.done || state.shot) return;
      event.preventDefault();
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (e) {}
      }
      state.pointerDown = true;
      state.aim = toLocal(event);
      state.charging = true;
      state.chargeStart = performance.now();
      state.power = 0.32;
      setMsg("蓄力中", true);
    });

    canvas.addEventListener("pointermove", function (event) {
      if (!state.pointerDown) return;
      state.aim = toLocal(event);
    });

    function release() {
      if (!state.charging) return;
      state.charging = false;
      state.pointerDown = false;
      fire();
    }
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("pointerleave", function (event) {
      if (state.charging && event.buttons === 0) release();
    });

    function fire() {
      if (state.arrows <= 0) return;
      var angle = Math.atan2(state.aim.y - BOW.y, state.aim.x - BOW.x);
      var speed = 900 + state.power * 800;
      state.shot = {
        x: BOW.x + Math.cos(angle) * 30,
        y: BOW.y + Math.sin(angle) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        trail: []
      };
      state.arrows -= 1;
      el.arrows.textContent = state.arrows;
      setMsg("箭已离弦", true);
    }

    function spawnDust(x, y, tint) {
      for (var i = 0; i < 16; i++) {
        var angle = rand(-Math.PI, 0);
        var speed = rand(30, 130);
        state.particles.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.6,
          life: rand(0.45, 0.9), r: rand(1, 2.6),
          color: tint || "216,196,140"
        });
      }
    }

    function land(dx, dy, x, y) {
      var d = Math.sqrt(dx * dx + dy * dy);
      var points = d <= 13 ? 10 : d <= 27 ? 8 : d <= 41 ? 6 : d <= 55 ? 4 : 2;
      state.score += points;
      el.score.textContent = state.score;
      state.floats.push({ x: x, y: y - 8, text: points + " 环", life: 1.4, color: points >= 8 ? "#e6cc94" : "#ece6d7" });
      state.ring = { x: x, y: y, r: 6, life: 1 };
      spawnDust(x, y, "230,204,148");
      state.shot = null;
      if (state.arrows <= 0) {
        finish();
      } else {
        newWind();
        setMsg("第 " + (5 - state.arrows) + " 箭 · " + points + " 环", true);
      }
    }

    function miss(reason, x, y) {
      state.shot = null;
      state.floats.push({ x: TARGET.x, y: TARGET.y + 96, text: "未中", life: 1.2, color: "#c98a7a" });
      if (x !== undefined) spawnDust(x, y, "180,150,110");
      if (state.arrows <= 0) {
        finish();
      } else {
        newWind();
        setMsg(reason + " · 未中", false);
      }
    }

    function finish() {
      state.done = true;
      var rating = state.score >= 42 ? "神射手" : state.score >= 32 ? "巴特尔" : state.score >= 18 ? "部族猎手" : "新上弦的人";
      el.result.hidden = false;
      el.result.innerHTML = '<div class="k">五箭评定</div><div class="v">' + rating + '</div><p>总环数 ' + state.score + ' / 50。风一直在变，下一轮未必一样。</p>';
      el.reset.textContent = "再来一轮";
      setMsg("五箭已尽 · 可以重新开弓", true);
    }

    el.reset.addEventListener("click", function () {
      state.arrows = 5;
      state.score = 0;
      state.done = false;
      state.shot = null;
      state.floats = [];
      state.particles = [];
      state.ring = null;
      state.charging = false;
      state.pointerDown = false;
      state.power = 0;
      el.arrows.textContent = "5";
      el.score.textContent = "0";
      el.result.hidden = true;
      el.reset.textContent = "重新开弓";
      setMsg("按住蓄力 · 松手放箭", false);
      newWind();
    });

    function updateShot(dt) {
      var s = state.shot;
      var sub = 4, h = dt / sub;
      for (var k = 0; k < sub; k++) {
        s.vy += GRAV * h;
        s.vx += state.wind * 20 * h;
        s.x += s.vx * h;
        s.y += s.vy * h;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 26) s.trail.shift();

        var dx = s.x - TARGET.x, dy = s.y - TARGET.y;
        if (dx * dx + dy * dy <= TARGET.r * TARGET.r) { land(dx, dy, s.x, s.y); return; }
        if (s.y > GROUND + 24) { miss("箭落在草地上", s.x, GROUND); return; }
        if (s.x > W + 60 || s.x < -60 || s.y < -420) { miss("偏出靶场"); return; }
      }
    }

    function drawScene() {
      ctx.clearRect(0, 0, W, H);

      var sky = ctx.createLinearGradient(0, 0, 0, 440);
      sky.addColorStop(0, "#0d1411");
      sky.addColorStop(0.42, "#2f3122");
      sky.addColorStop(0.72, "#7d6237");
      sky.addColorStop(1, "#3a311c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 440);

      var sunX = 690, sunY = 302;
      var glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
      glow.addColorStop(0, "rgba(236,205,140,0.32)");
      glow.addColorStop(1, "rgba(236,205,140,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sunX, sunY, 190, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(238,212,156,0.46)";
      ctx.beginPath(); ctx.arc(sunX, sunY, 25, 0, Math.PI * 2); ctx.fill();

      // 云与鸟
      for (var ci = 0; ci < clouds.length; ci++) {
        var cl = clouds[ci];
        var cx = (cl.x + state.t * cl.v) % (W + 320) - 160;
        ctx.fillStyle = "rgba(238,220,182," + cl.a + ")";
        ctx.beginPath();
        ctx.ellipse(cx, cl.y, cl.w / 2, cl.h / 2, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cl.w * 0.16, cl.y - cl.h * 0.22, cl.w / 3, cl.h / 2.6, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - cl.w * 0.2, cl.y + cl.h * 0.12, cl.w / 3.4, cl.h / 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(22,28,20,0.5)";
      ctx.lineWidth = 1.2;
      for (var bi = 0; bi < birds.length; bi++) {
        var bird = birds[bi];
        var bx = (bird.x + state.t * bird.v) % (W + 90) - 45;
        var flap = Math.sin(state.t * 3 + bird.phase) * bird.s * 0.5;
        ctx.beginPath();
        ctx.moveTo(bx - bird.s, bird.y + flap);
        ctx.quadraticCurveTo(bx - bird.s / 2, bird.y - bird.s * 0.7, bx, bird.y);
        ctx.quadraticCurveTo(bx + bird.s / 2, bird.y - bird.s * 0.7, bx + bird.s, bird.y + flap);
        ctx.stroke();
      }

      // 远山
      ctx.fillStyle = "rgba(38,50,42,0.62)";
      ctx.beginPath();
      ctx.moveTo(0, 380);
      ctx.quadraticCurveTo(140, 338, 300, 370);
      ctx.quadraticCurveTo(470, 400, 640, 366);
      ctx.quadraticCurveTo(810, 336, 1000, 374);
      ctx.lineTo(1000, 470); ctx.lineTo(0, 470);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#1b2a23";
      ctx.beginPath();
      ctx.moveTo(0, 362);
      ctx.quadraticCurveTo(120, 302, 260, 346);
      ctx.quadraticCurveTo(360, 322, 470, 354);
      ctx.quadraticCurveTo(600, 308, 720, 348);
      ctx.quadraticCurveTo(860, 316, 1000, 352);
      ctx.lineTo(1000, 470); ctx.lineTo(0, 470);
      ctx.closePath(); ctx.fill();

      var haze = ctx.createLinearGradient(0, 356, 0, 456);
      haze.addColorStop(0, "rgba(190,160,104,0)");
      haze.addColorStop(0.55, "rgba(190,160,104,0.14)");
      haze.addColorStop(1, "rgba(190,160,104,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 356, W, 100);

      ctx.fillStyle = "#16221b";
      ctx.beginPath();
      ctx.moveTo(0, 402);
      ctx.quadraticCurveTo(180, 364, 350, 400);
      ctx.quadraticCurveTo(560, 430, 720, 394);
      ctx.quadraticCurveTo(860, 370, 1000, 398);
      ctx.lineTo(1000, 502); ctx.lineTo(0, 502);
      ctx.closePath(); ctx.fill();

      var ground = ctx.createLinearGradient(0, 396, 0, H);
      ground.addColorStop(0, "#4a4024");
      ground.addColorStop(0.45, "#2c2917");
      ground.addColorStop(1, "#12150e");
      ctx.fillStyle = ground;
      ctx.fillRect(0, 430, W, H - 430);

      // 地面纹理
      ctx.fillStyle = "rgba(210,188,132,0.05)";
      for (var patch = 0; patch < 5; patch++) {
        var px = 90 + patch * 190;
        ctx.beginPath();
        ctx.ellipse(px, 500 + (patch % 3) * 16, 70, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var b = 0; b < blades.length; b++) {
        var blade = blades[b];
        var sway = Math.sin(state.t * 1.4 + blade.x * 0.012) * (1.6 + Math.abs(state.wind) * 0.8);
        ctx.strokeStyle = "rgba(216,196,140," + blade.a + ")";
        ctx.lineWidth = blade.w;
        ctx.beginPath();
        ctx.moveTo(blade.x, blade.y);
        ctx.quadraticCurveTo(blade.x + (blade.lean + sway) * 0.5, blade.y - blade.h * 0.6, blade.x + blade.lean + sway, blade.y - blade.h);
        ctx.stroke();
      }

      // 风的痕迹
      for (var wi = 0; wi < windMarks.length; wi++) {
        var mark = windMarks[wi];
        var mx = (mark.x + state.t * mark.v * (state.wind >= 0 ? 1 : -1)) % W;
        if (mx < 0) mx += W;
        ctx.strokeStyle = "rgba(226,206,156," + (mark.a * (0.35 + Math.abs(state.wind) * 0.18)) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, mark.y);
        ctx.lineTo(mx + mark.len, mark.y);
        ctx.stroke();
      }

      drawTarget();
      drawBow();
      if (state.charging) drawAim();
      drawShot();

      for (var pi = 0; pi < state.particles.length; pi++) {
        var p = state.particles[pi];
        ctx.fillStyle = "rgba(" + p.color + "," + Math.max(p.life, 0) * 0.6 + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(p.r * p.life, 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      if (state.ring) {
        ctx.strokeStyle = "rgba(230,204,148," + Math.max(state.ring.life, 0) * 0.55 + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(state.ring.x, state.ring.y, state.ring.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      var vignette = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.34, W / 2, H * 0.46, H * 0.92);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.34)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      drawFloats();
    }

    function drawTarget() {
      var x = TARGET.x, y = TARGET.y, r = TARGET.r;

      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath(); ctx.ellipse(x, GROUND + 16, 46, 9, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "rgba(120,98,54,0.75)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 18, y + r - 8); ctx.lineTo(x - 30, GROUND + 12);
      ctx.moveTo(x + 18, y + r - 8); ctx.lineTo(x + 30, GROUND + 12);
      ctx.stroke();

      var rings = [
        [r, "#241f14"], [r * 0.8, "#c7b48a"], [r * 0.62, "#241f14"],
        [r * 0.44, "#c7b48a"], [r * 0.26, "#241f14"], [r * 0.11, "#c9a961"]
      ];
      for (var i = 0; i < rings.length; i++) {
        ctx.beginPath();
        ctx.arc(x, y, rings[i][0], 0, Math.PI * 2);
        ctx.fillStyle = rings[i][1];
        ctx.fill();
        ctx.strokeStyle = "rgba(10,12,11,0.5)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, r + 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(230,204,148,0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 风向旗
      var flagX = x + r + 12, flagY = y - r - 8;
      ctx.strokeStyle = "rgba(160,132,78,0.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + r - 6, y - r + 10);
      ctx.lineTo(flagX, flagY);
      ctx.stroke();
      var dir = state.wind >= 0 ? 1 : -1;
      var strength = 10 + Math.abs(state.wind) * 3;
      ctx.fillStyle = "rgba(201,169,97," + (0.35 + Math.abs(state.wind) * 0.1) + ")";
      ctx.beginPath();
      ctx.moveTo(flagX, flagY);
      ctx.lineTo(flagX + strength * dir, flagY + 5);
      ctx.lineTo(flagX, flagY + 11);
      ctx.closePath();
      ctx.fill();
    }

    function drawBow() {
      var x = BOW.x, y = BOW.y;
      var topX = x - 26 + Math.cos(-1.15) * 62;
      var topY = y + Math.sin(-1.15) * 62;
      var botX = x - 26 + Math.cos(1.15) * 62;
      var botY = y + Math.sin(1.15) * 62;
      var pull = 6 + (state.charging ? state.power : 0) * 26;

      ctx.lineCap = "round";
      ctx.strokeStyle = "#9a7c3f";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x - 26, y, 62, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = "rgba(230,204,148,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x - 26, y, 62, -1.15, 1.15); ctx.stroke();

      ctx.strokeStyle = "rgba(236,230,215,0.7)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(x - 26 - pull, y);
      ctx.lineTo(botX, botY);
      ctx.stroke();

      if (!state.shot && !state.done) {
        ctx.strokeStyle = "rgba(236,230,215,0.5)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - 26 - pull, y);
        ctx.lineTo(x - 26 - pull + 96, y - 1);
        ctx.stroke();
        ctx.fillStyle = "rgba(230,204,148,0.75)";
        ctx.beginPath();
        ctx.moveTo(x - 26 - pull + 104, y - 1);
        ctx.lineTo(x - 26 - pull + 94, y - 5);
        ctx.lineTo(x - 26 - pull + 94, y + 3);
        ctx.closePath(); ctx.fill();
      }

      if (state.charging) {
        var barW = 74;
        ctx.fillStyle = "rgba(236,230,215,0.14)";
        ctx.fillRect(x - 24, y + 78, barW, 3);
        ctx.fillStyle = "#e6cc94";
        ctx.fillRect(x - 24, y + 78, barW * state.power, 3);
        ctx.fillStyle = "rgba(236,230,215,0.45)";
        ctx.font = "9px -apple-system, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("POWER", x - 24, y + 96);
      }
    }

    function drawAim() {
      var angle = Math.atan2(state.aim.y - BOW.y, state.aim.x - BOW.x);
      var speed = 900 + state.power * 800;
      var vx = Math.cos(angle) * speed;
      var vy = Math.sin(angle) * speed;

      for (var i = 1; i <= 15; i++) {
        var t = i * 0.042;
        var x = BOW.x + vx * t + 0.5 * state.wind * 20 * t * t;
        var y = BOW.y + vy * t + 0.5 * GRAV * t * t;
        if (y > GROUND + 30) break;
        ctx.fillStyle = "rgba(230,204,148," + (0.5 - i * 0.028) + ")";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, 2.4 - i * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }

      var a = state.aim;
      ctx.strokeStyle = "rgba(230,204,148,0.62)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(a.x, a.y, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(a.x - 22, a.y); ctx.lineTo(a.x - 7, a.y);
      ctx.moveTo(a.x + 7, a.y); ctx.lineTo(a.x + 22, a.y);
      ctx.moveTo(a.x, a.y - 22); ctx.lineTo(a.x, a.y - 7);
      ctx.moveTo(a.x, a.y + 7); ctx.lineTo(a.x, a.y + 22);
      ctx.stroke();
    }

    function drawShot() {
      var s = state.shot;
      if (!s) return;

      for (var i = 0; i < s.trail.length; i++) {
        ctx.fillStyle = "rgba(236,230,215," + (i / s.trail.length) * 0.32 + ")";
        ctx.beginPath();
        ctx.arc(s.trail[i].x, s.trail[i].y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      var angle = Math.atan2(s.vy, s.vx);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(angle);
      ctx.strokeStyle = "#ece6d7";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = "#e6cc94";
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-3, -3.4); ctx.lineTo(-3, 3.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(230,204,148,0.8)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-32, -4); ctx.moveTo(-26, 0); ctx.lineTo(-32, 4); ctx.stroke();
      ctx.restore();
    }

    function drawFloats() {
      for (var i = 0; i < state.floats.length; i++) {
        var f = state.floats[i];
        ctx.globalAlpha = clamp(f.life, 0, 1);
        ctx.fillStyle = f.color;
        ctx.font = "500 17px 'Songti SC', serif";
        ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y);
        ctx.globalAlpha = 1;
      }
    }

    var last = 0;
    function loop(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      if (!isVisible()) {
        requestAnimationFrame(loop);
        return;
      }
      state.t += dt;
      if (state.charging) {
        var held = (now - state.chargeStart) / 1000;
        state.power = 0.32 + 0.68 * clamp(held / 1.15, 0, 1);
      }
      if (state.shot) updateShot(dt);

      var alive = [];
      for (var i = 0; i < state.floats.length; i++) {
        state.floats[i].life -= dt * 0.75;
        state.floats[i].y -= 20 * dt;
        if (state.floats[i].life > 0) alive.push(state.floats[i]);
      }
      state.floats = alive;

      var aliveP = [];
      for (var p = 0; p < state.particles.length; p++) {
        var part = state.particles[p];
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.vy += 90 * dt;
        part.life -= dt * 1.3;
        if (part.life > 0) aliveP.push(part);
      }
      state.particles = aliveP;

      if (state.ring) {
        state.ring.r += 72 * dt;
        state.ring.life -= dt * 1.5;
        if (state.ring.life <= 0) state.ring = null;
      }

      drawScene();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* ==========================================================
     02 · 围猎
     ========================================================== */
  (function hunt() {
    var canvas = byId("hunt-canvas");
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var W = 1000, H = 520;
    var GROUND = 340;
    var isVisible = watch(canvas);

    var el = {
      arrows: byId("hunt-arrows"),
      time: byId("hunt-time"),
      score: byId("hunt-score"),
      msg: byId("hunt-msg"),
      overlay: byId("hunt-overlay")
    };

    var TYPES = {
      deer: { key: "deer", label: "马鹿", points: 12, speed: [58, 92], scale: 1, y: [352, 424], r: 31 },
      fawn: { key: "fawn", label: "幼鹿", points: -10, speed: [46, 68], scale: 0.6, y: [372, 432], r: 21 },
      hare: { key: "hare", label: "野兔", points: 6, speed: [140, 196], scale: 0.55, y: [424, 466], r: 17 },
      goose: { key: "goose", label: "大雁", points: 8, speed: [84, 124], scale: 0.85, y: [116, 224], r: 21 }
    };

    var S = {
      running: false, ended: false, arrows: 12, score: 0, time: 40,
      animals: [], tracers: [], floats: [], particles: [], spawnIn: 0.4,
      pointer: null, t: 0, shownTime: -1
    };

    var blades = [];
    for (var i = 0; i < 140; i++) {
      blades.push({ x: rand(0, W), y: rand(GROUND + 10, H), h: rand(8, 20), lean: rand(-5, 5), a: rand(0.05, 0.18), w: rand(0.6, 1.3) });
    }

    var clouds = [];
    for (var c = 0; c < 5; c++) {
      clouds.push({ x: rand(0, W), y: rand(24, 150), w: rand(120, 300), h: rand(8, 20), a: rand(0.03, 0.08), v: rand(2, 7) });
    }

    var birds = [];
    for (var bd = 0; bd < 4; bd++) {
      birds.push({ x: rand(0, W), y: rand(70, 170), s: rand(3, 5), v: rand(6, 12), phase: rand(0, Math.PI * 2) });
    }

    var herd = [];
    for (var h = 0; h < 6; h++) {
      herd.push({ x: rand(80, 920), s: rand(0.35, 0.55), phase: rand(0, Math.PI * 2) });
    }

    function fit() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener("resize", fit);

    function setMsg(text, live) {
      el.msg.textContent = text;
      el.msg.classList.toggle("is-live", !!live);
    }

    function updateHud() {
      el.arrows.textContent = S.arrows;
      el.score.textContent = S.score;
      var seconds = Math.ceil(S.time);
      if (seconds !== S.shownTime) {
        S.shownTime = seconds;
        el.time.textContent = seconds;
      }
    }

    function start() {
      S.running = true;
      S.ended = false;
      S.arrows = 12;
      S.score = 0;
      S.time = 40;
      S.animals = [];
      S.tracers = [];
      S.floats = [];
      S.particles = [];
      S.spawnIn = 0.35;
      S.pointer = null;
      el.overlay.hidden = true;
      updateHud();
      setMsg("只射成兽 · 放过带斑点的幼鹿", true);
    }

    function toLocal(event) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / rect.width * W,
        y: (event.clientY - rect.top) / rect.height * H
      };
    }

    canvas.addEventListener("pointermove", function (event) {
      S.pointer = toLocal(event);
    });
    canvas.addEventListener("pointerleave", function () { S.pointer = null; });
    canvas.addEventListener("pointerdown", function (event) {
      if (!S.running) return;
      event.preventDefault();
      S.pointer = toLocal(event);
      shoot(S.pointer);
    });

    function spawn() {
      var roll = Math.random();
      var type = roll < 0.1 ? TYPES.fawn : roll < 0.4 ? TYPES.deer : roll < 0.74 ? TYPES.hare : TYPES.goose;
      var dir = Math.random() < 0.5 ? 1 : -1;
      S.animals.push({
        type: type,
        dir: dir,
        x: dir === 1 ? -80 : W + 80,
        y: rand(type.y[0], type.y[1]),
        vx: dir * rand(type.speed[0], type.speed[1]),
        phase: rand(0, Math.PI * 2)
      });
    }

    function burst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var angle = rand(-Math.PI, 0);
        var speed = rand(40, 170);
        S.particles.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: rand(0.4, 0.9), r: rand(1, 2.8), color: color
        });
      }
    }

    function shoot(point) {
      if (S.arrows <= 0) return;
      S.arrows -= 1;

      S.tracers.push({ x0: W / 2, y0: H - 6, x1: point.x, y1: point.y, life: 0.2 });

      var hit = null, best = 1e9;
      for (var i = 0; i < S.animals.length; i++) {
        var a = S.animals[i];
        var radius = a.type.r * a.type.scale + 10;
        var dx = point.x - a.x;
        var dy = point.y - (a.y - 20 * a.type.scale);
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < radius && d < best) { best = d; hit = a; }
      }

      if (hit) {
        S.score += hit.type.points;
        if (hit.type.points < 0) {
          S.floats.push({ x: hit.x, y: hit.y - 46, text: "幼兽不可射 −10", life: 1.8, color: "#c98a7a" });
          setMsg("大札撒：禁猎幼兽与孕兽", true);
          burst(hit.x, hit.y - 24, "190,120,96", 12);
        } else {
          S.floats.push({ x: hit.x, y: hit.y - 46, text: "+" + hit.type.points, life: 1.3, color: "#e6cc94" });
          setMsg("命中 · " + hit.type.label, true);
          burst(hit.x, hit.y - 24, "230,204,148", 18);
        }
        S.animals = S.animals.filter(function (item) { return item !== hit; });
      } else {
        setMsg("空放了一箭", false);
        burst(point.x, point.y, "180,150,110", 6);
      }

      updateHud();
      if (S.arrows <= 0) end("箭已用尽");
    }

    function end(reason) {
      if (S.ended) return;
      S.ended = true;
      S.running = false;
      var rating = S.score >= 60 ? "满载而归" : S.score >= 30 ? "猎获尚可" : S.score >= 0 ? "草草收场" : "坏了规矩";
      el.overlay.hidden = false;
      el.overlay.innerHTML =
        "<h3>" + rating + "</h3>" +
        "<p>收获 " + S.score + " 分 · " + reason + "。札撒规定狩猎季节与禁猎对象；围猎也常放走一部分兽群，以维持来年的猎物。</p>" +
        '<button type="button" class="btn btn--solid" id="hunt-again">再围一次</button>';
      byId("hunt-again").addEventListener("click", start);
    }

    function update(dt) {
      S.time -= dt;
      if (S.time <= 0) {
        S.time = 0;
        updateHud();
        end("时间到");
        return;
      }
      S.spawnIn -= dt;
      if (S.spawnIn <= 0 && S.animals.length < 6) {
        spawn();
        S.spawnIn = rand(0.55, 1.05);
      }
      for (var i = 0; i < S.animals.length; i++) {
        var a = S.animals[i];
        a.x += a.vx * dt;
        if (a.type.key === "goose") {
          a.y += Math.sin(S.t * 2.2 + a.phase) * 16 * dt;
        }
      }
      S.animals = S.animals.filter(function (a) { return a.x > -140 && a.x < W + 140; });

      var keep = [];
      for (var j = 0; j < S.floats.length; j++) {
        S.floats[j].life -= dt * 0.7;
        S.floats[j].y -= 20 * dt;
        if (S.floats[j].life > 0) keep.push(S.floats[j]);
      }
      S.floats = keep;

      var aliveP = [];
      for (var p = 0; p < S.particles.length; p++) {
        var part = S.particles[p];
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.vy += 120 * dt;
        part.life -= dt * 1.3;
        if (part.life > 0) aliveP.push(part);
      }
      S.particles = aliveP;

      var tracers = [];
      for (var k = 0; k < S.tracers.length; k++) {
        S.tracers[k].life -= dt;
        if (S.tracers[k].life > 0) tracers.push(S.tracers[k]);
      }
      S.tracers = tracers;

      updateHud();
    }

    function drawScene() {
      ctx.clearRect(0, 0, W, H);

      var sky = ctx.createLinearGradient(0, 0, 0, 360);
      sky.addColorStop(0, "#101812");
      sky.addColorStop(0.5, "#3b3522");
      sky.addColorStop(1, "#7a6238");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 360);

      var glow = ctx.createRadialGradient(830, 330, 6, 830, 330, 220);
      glow.addColorStop(0, "rgba(236,205,140,0.3)");
      glow.addColorStop(1, "rgba(236,205,140,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(830, 330, 220, 0, Math.PI * 2); ctx.fill();

      // 云
      for (var ci = 0; ci < clouds.length; ci++) {
        var cloud = clouds[ci];
        var cx = (cloud.x + S.t * cloud.v) % (W + 320) - 160;
        ctx.fillStyle = "rgba(238,220,182," + cloud.a + ")";
        ctx.beginPath();
        ctx.ellipse(cx, cloud.y, cloud.w / 2, cloud.h / 2, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cloud.w * 0.16, cloud.y - cloud.h * 0.22, cloud.w / 3, cloud.h / 2.6, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - cloud.w * 0.2, cloud.y + cloud.h * 0.12, cloud.w / 3.4, cloud.h / 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 雁阵
      ctx.strokeStyle = "rgba(22,28,20,0.48)";
      ctx.lineWidth = 1.1;
      for (var bi = 0; bi < birds.length; bi++) {
        var bird = birds[bi];
        var bx = (bird.x + S.t * bird.v) % (W + 90) - 45;
        var flap = Math.sin(S.t * 3 + bird.phase) * bird.s * 0.5;
        ctx.beginPath();
        ctx.moveTo(bx - bird.s, bird.y + flap);
        ctx.quadraticCurveTo(bx - bird.s / 2, bird.y - bird.s * 0.7, bx, bird.y);
        ctx.quadraticCurveTo(bx + bird.s / 2, bird.y - bird.s * 0.7, bx + bird.s, bird.y + flap);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(38,50,42,0.55)";
      ctx.beginPath();
      ctx.moveTo(0, 320);
      ctx.quadraticCurveTo(160, 280, 330, 314);
      ctx.quadraticCurveTo(500, 346, 670, 306);
      ctx.quadraticCurveTo(840, 276, 1000, 312);
      ctx.lineTo(1000, 400); ctx.lineTo(0, 400);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#1c2a22";
      ctx.beginPath();
      ctx.moveTo(0, 316);
      ctx.quadraticCurveTo(150, 268, 320, 310);
      ctx.quadraticCurveTo(470, 342, 640, 300);
      ctx.quadraticCurveTo(800, 268, 1000, 306);
      ctx.lineTo(1000, 400); ctx.lineTo(0, 400);
      ctx.closePath(); ctx.fill();

      var haze = ctx.createLinearGradient(0, 300, 0, 380);
      haze.addColorStop(0, "rgba(190,160,104,0)");
      haze.addColorStop(0.6, "rgba(200,172,116,0.16)");
      haze.addColorStop(1, "rgba(190,160,104,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 300, W, 82);

      var plain = ctx.createLinearGradient(0, GROUND, 0, H);
      plain.addColorStop(0, "#5c5128");
      plain.addColorStop(0.5, "#3a3520");
      plain.addColorStop(1, "#15170e");
      ctx.fillStyle = plain;
      ctx.fillRect(0, GROUND, W, H - GROUND);

      // 远处兽群
      ctx.save();
      ctx.globalAlpha = 0.26;
      for (var hh = 0; hh < herd.length; hh++) {
        var animalHerd = herd[hh];
        ctx.save();
        ctx.translate(animalHerd.x + Math.sin(S.t * 0.25 + animalHerd.phase) * 6, GROUND - 1);
        ctx.scale(animalHerd.s * 0.9, animalHerd.s * 0.9);
        drawDeer(false);
        ctx.restore();
      }
      ctx.restore();

      for (var i = 0; i < blades.length; i++) {
        var b = blades[i];
        var sway = Math.sin(S.t * 1.3 + b.x * 0.01) * 1.6;
        ctx.strokeStyle = "rgba(222,202,146," + b.a + ")";
        ctx.lineWidth = b.w;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + (b.lean + sway) * 0.5, b.y - b.h * 0.6, b.x + b.lean + sway, b.y - b.h);
        ctx.stroke();
      }

      S.animals.sort(function (a, b) { return a.y - b.y; });
      for (var j = 0; j < S.animals.length; j++) drawAnimal(S.animals[j]);

      if (S.running) drawBow();

      if (S.running && S.pointer) {
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle = "rgba(230,204,148,0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(W / 2, H - 6);
        ctx.lineTo(S.pointer.x, S.pointer.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (var k = 0; k < S.tracers.length; k++) {
        var t = S.tracers[k];
        ctx.strokeStyle = "rgba(236,230,215," + clamp(t.life * 4, 0, 0.55) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(t.x0, t.y0);
        ctx.lineTo(t.x1, t.y1);
        ctx.stroke();
      }

      for (var p = 0; p < S.particles.length; p++) {
        var part = S.particles[p];
        ctx.fillStyle = "rgba(" + part.color + "," + Math.max(part.life, 0) * 0.7 + ")";
        ctx.beginPath();
        ctx.arc(part.x, part.y, Math.max(part.r * part.life, 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      if (S.running && S.pointer) {
        ctx.strokeStyle = "rgba(230,204,148,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(S.pointer.x, S.pointer.y, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(S.pointer.x - 19, S.pointer.y); ctx.lineTo(S.pointer.x - 5, S.pointer.y);
        ctx.moveTo(S.pointer.x + 5, S.pointer.y); ctx.lineTo(S.pointer.x + 19, S.pointer.y);
        ctx.stroke();
      }

      var vignette = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.36, W / 2, H * 0.52, H * 0.95);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.34)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      for (var f = 0; f < S.floats.length; f++) {
        var fl = S.floats[f];
        ctx.globalAlpha = clamp(fl.life, 0, 1);
        ctx.fillStyle = fl.color;
        ctx.font = "500 16px 'Songti SC', serif";
        ctx.textAlign = "center";
        ctx.fillText(fl.text, fl.x, fl.y);
        ctx.globalAlpha = 1;
      }
    }

    function drawBow() {
      var x = W / 2, y = H - 2;
      ctx.strokeStyle = "rgba(154,124,63,0.85)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(x, y, 30, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.strokeStyle = "rgba(236,230,215,0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 22, y - 14);
      ctx.lineTo(x, y - 3);
      ctx.lineTo(x + 22, y - 14);
      ctx.stroke();
    }

    function drawAnimal(a) {
      var s = a.type.scale;
      var bob = a.type.key === "goose" ? 0 : Math.sin(S.t * 8 + a.phase) * 1.3;
      if (a.type.key !== "goose") {
        ctx.fillStyle = "rgba(10,12,8,0.22)";
        ctx.beginPath();
        ctx.ellipse(a.x, a.y + 2, 20 * s, 3.4 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(a.x, a.y + bob);
      ctx.scale(a.dir * s, s);
      if (a.type.key === "goose") {
        drawGoose();
      } else if (a.type.key === "hare") {
        drawHare();
      } else {
        drawDeer(a.type.key === "fawn");
      }
      ctx.restore();
    }

    function drawDeer(fawn) {
      var ink = "#171a10";
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;

      ctx.beginPath();
      ctx.moveTo(-9, -22); ctx.lineTo(-12, 0);
      ctx.moveTo(-3, -22); ctx.lineTo(-1, 0);
      ctx.moveTo(9, -22); ctx.lineTo(12, 0);
      ctx.moveTo(15, -22); ctx.lineTo(16, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, -30, 20, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(13, -35);
      ctx.lineTo(20, -53);
      ctx.lineTo(27, -51);
      ctx.lineTo(21, -30);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(26, -55, 7.5, 4.8, -0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(35, -51, 4.6, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-18, -33); ctx.lineTo(-26, -26); ctx.stroke();

      if (!fawn) {
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(26, -59); ctx.lineTo(24, -70);
        ctx.moveTo(24, -64); ctx.lineTo(32, -68);
        ctx.moveTo(30, -59); ctx.lineTo(37, -66);
        ctx.moveTo(28, -70); ctx.lineTo(36, -75);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(226,206,158,0.5)";
        ctx.beginPath(); ctx.arc(-6, -32, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(2, -35, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -30, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-1, -27, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawHare() {
      var ink = "#1a1a10";
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;

      ctx.beginPath();
      ctx.ellipse(0, -10, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, -17, 5.4, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -26, 2.1, 6, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12.5, -25, 2.1, 6, 0.25, 0, Math.PI * 2); ctx.fill();

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -5); ctx.lineTo(-14, 0);
      ctx.moveTo(5, -5); ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-13, -11, 4, 3.4, 0.6, 0, Math.PI * 2); ctx.fill();
    }

    function drawGoose() {
      ctx.strokeStyle = "#1a1a12";
      ctx.fillStyle = "#1a1a12";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-15, -8);
      ctx.quadraticCurveTo(-5, -16, 0, -3);
      ctx.quadraticCurveTo(5, -16, 15, -8);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -2, 4.6, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(5, -4, 2.2, 1.6, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    var startBtn = byId("hunt-start");
    if (startBtn) startBtn.addEventListener("click", start);

    var last = 0;
    function loop(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      if (!isVisible()) {
        requestAnimationFrame(loop);
        return;
      }
      S.t += dt;
      if (S.running) update(dt);
      drawScene();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* ==========================================================
     03 · 搭毡帐
     ========================================================== */
  (function ger() {
    var steps = byId("ger-steps");
    if (!steps) return;

    var ns = "http://www.w3.org/2000/svg";
    var hint = byId("ger-hint");
    var count = byId("ger-count");
    var reset = byId("ger-reset");
    var dots = byId("ger-dots").querySelectorAll("i");

    var order = ["base", "khana", "toono", "uni", "felt", "ropes"];
    var revealMap = {
      base: ["ger-base", "ger-door"],
      khana: ["ger-khana"],
      toono: ["ger-toono"],
      uni: ["ger-uni"],
      felt: ["ger-felt"],
      ropes: ["ger-ropes"]
    };
    var hints = {
      base: "先在地面划出圆形地基，把门框立在朝南的一面。",
      khana: "哈那（网格墙）一片片展开，首尾相系，围成一圈。",
      toono: "把陶脑（顶圈）举到圆心，由人扶着，天窗就是它。",
      uni: "椽木从墙头向顶圈聚拢，像伞骨一样撑起屋顶。",
      felt: "先盖顶毡，再围壁毡，门帘留出，天窗盖可开可合。",
      ropes: "马鬃绳绕过毡面、压住边角，才扛得住草原上的白毛风。"
    };
    var labels = {
      base: "定基与门", khana: "展开墙架", toono: "升起顶圈",
      uni: "架起椽木", felt: "覆盖毛毡", ropes: "系紧绳索"
    };

    var revealed = 0;
    var lit = false;

    function addLine(parent, x1, y1, x2, y2, color, width) {
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", color);
      line.setAttribute("stroke-width", width);
      parent.appendChild(line);
    }

    // 墙架网格
    var lattice = byId("ger-lattice");
    if (lattice) {
      for (var x = 44; x <= 384; x += 22) {
        addLine(lattice, x, 186, x + 96, 294, "rgba(196,158,104,0.34)", 0.8);
        addLine(lattice, x, 294, x + 96, 186, "rgba(196,158,104,0.34)", 0.8);
      }
    }

    // 椽木
    var uniGroup = byId("ger-uni");
    if (uniGroup) {
      for (var i = 0; i <= 12; i++) {
        var t = i / 12;
        var x0 = 210 + (t - 0.5) * 58;
        var y0 = 123 + 9 * Math.sin(Math.PI * t);
        var x1 = 80 + t * 260;
        var y1 = 202 + 23 * Math.sin(Math.PI * t);
        addLine(uniGroup, x0, y0, x1, y1, "rgba(230,204,148,0.55)", 1.1);
      }
    }

    function setHint(text, good) {
      hint.textContent = text;
      hint.classList.toggle("is-good", !!good);
    }

    function findButton(key) {
      return steps.querySelector('[data-step="' + key + '"]');
    }

    function reveal(key) {
      (revealMap[key] || []).forEach(function (id) {
        var part = byId(id);
        if (part) part.classList.add("on");
      });
      var button = findButton(key);
      if (button) {
        button.classList.add("done");
        button.disabled = true;
      }
      dots[revealed].classList.add("on");
      revealed += 1;
      count.textContent = revealed + " / 6";

      if (revealed === order.length) {
        lit = true;
        setHint("搭成了。两个人，两小时，一个可以搬走的家。门朝南，是为了让阳光照进来。", true);
      } else {
        setHint("好。下一步：" + labels[order[revealed]] + "——" + hints[order[revealed]], true);
      }
    }

    steps.addEventListener("click", function (event) {
      var button = event.target.closest(".ger-step");
      if (!button || lit || button.disabled) return;
      var key = button.getAttribute("data-step");
      if (key === order[revealed]) {
        reveal(key);
      } else {
        button.classList.add("wrong");
        setTimeout(function () { button.classList.remove("wrong"); }, 420);
        setHint("这一步还立不住。先" + labels[order[revealed]] + "：" + hints[order[revealed]]);
      }
    });

    reset.addEventListener("click", function () {
      revealed = 0;
      lit = false;
      var parts = document.querySelectorAll(".ger-part");
      for (var i = 0; i < parts.length; i++) parts[i].classList.remove("on");
      var buttons = steps.querySelectorAll(".ger-step");
      for (var j = 0; j < buttons.length; j++) {
        buttons[j].classList.remove("done");
        buttons[j].disabled = false;
      }
      for (var k = 0; k < dots.length; k++) dots[k].classList.remove("on");
      count.textContent = "0 / 6";
      setHint("先定地基，立起门框。");
    });
  })();

  /* ==========================================================
     04 · 四季迁徙
     ========================================================== */
  (function migration() {
    var cards = byId("mig-cards");
    if (!cards) return;

    var el = {
      season: byId("mig-season"),
      track: byId("mig-track").querySelectorAll("span"),
      herd: byId("mig-herd"),
      grass: byId("mig-grass"),
      herdBar: byId("mig-herd-bar"),
      grassBar: byId("mig-grass-bar"),
      log: byId("mig-log"),
      reset: byId("mig-reset"),
      img: byId("mig-img"),
      cap: byId("mig-cap"),
      fact: byId("mig-fact")
    };

    var SEASONS = [
      {
        title: "春季 · 接羔",
        img: "assets/img/camp.jpg",
        cap: "春季 · 接羔",
        fact: "雪化后母畜产羔，营地靠近水源、避开风口；牲畜经过冬天最瘦，需要嫩草。",
        options: [
          { name: "向阳的河谷", grass: 6, herd: 14, tags: [["草场 +", 0], ["畜群 ++", 0]], note: "雪化得早，母畜吃上嫩草，羔羊成活多。" },
          { name: "山阴的旧营地", grass: -8, herd: 4, tags: [["草场 −", 1], ["避风", 0]], note: "背阴处雪还没化，草少，但风小。" },
          { name: "边墙外的草场", grass: -4, herd: 8, tags: [["草场 −", 1], ["有风险", 1]], note: "草还可以，只是容易撞上巡边的军队。" }
        ]
      },
      {
        title: "夏季 · 避蚊",
        img: "assets/img/steppe_wide.jpg",
        cap: "夏季 · 避蚊",
        fact: "牧户迁往高山或风口，避开蚊虫与寄生虫；牲畜在这里上膘，也制作马奶酒。",
        options: [
          { name: "高山牧场", grass: 2, herd: 10, tags: [["草场 +", 0], ["凉爽", 0]], note: "风口凉爽，蚊虫少，牲畜安稳上膘。" },
          { name: "河边洼地", grass: 8, herd: -8, tags: [["草场 ++", 0], ["蚊虫", 1]], note: "水草最盛，蚊虫也最盛，幼畜容易生病。" },
          { name: "戈壁边缘", grass: -10, herd: 2, tags: [["草场 −−", 1], ["干燥", 0]], note: "干燥少病，可草不够吃，畜群要散开。" }
        ]
      },
      {
        title: "秋季 · 抓膘",
        img: "assets/img/horse.jpg",
        cap: "秋季 · 抓膘",
        fact: "秋草结籽，是抓膘与打草的季节；也常在此季围猎储肉，并清算赋税与纠纷。",
        options: [
          { name: "开阔的针茅草场", grass: 4, herd: 16, tags: [["草场 +", 0], ["畜群 ++", 0]], note: "秋草结籽，最宜抓膘；也方便围猎储肉。" },
          { name: "盐碱湖畔", grass: -2, herd: 10, tags: [["草场 −", 1], ["盐", 0]], note: "牲畜需要盐，膘情稳，草量一般。" },
          { name: "林地边缘", grass: 2, herd: 6, tags: [["草场 +", 0], ["柴薪", 0]], note: "有柴薪也有猎物，草被落叶压住一些。" }
        ]
      },
      {
        title: "冬季 · 避风雪",
        img: "assets/img/mountains.jpg",
        cap: "冬季 · 避风雪",
        fact: "冬营地要背风、积雪薄；牲畜用蹄刨雪取枯草，一场白灾就可能损失大半畜群。",
        options: [
          { name: "山坳冬营地", grass: 2, herd: 8, tags: [["草场 +", 0], ["背风", 0]], note: "背风处积雪薄，牲畜能用蹄子刨出枯草。" },
          { name: "开阔的冬草场", grass: 6, herd: -14, tags: [["草场 ++", 0], ["白灾", 1]], note: "草高，可一场白灾就能埋掉整个畜群。" },
          { name: "河谷柳林", grass: 0, herd: 4, tags: [["草场 =", 0], ["柳枝", 0]], note: "柳枝可作补充饲料，营地狭小，粪污难清。" }
        ]
      }
    ];

    var state = { season: 0, herd: 100, grass: 70, done: false, logs: [] };

    function clampStats() {
      state.herd = clamp(state.herd, 0, 200);
      state.grass = clamp(state.grass, 0, 100);
    }

    function paintStats() {
      el.herd.textContent = state.herd;
      el.grass.textContent = state.grass;
      el.herdBar.style.width = (state.herd / 200 * 100) + "%";
      el.grassBar.style.width = state.grass + "%";
    }

    function paintTrack() {
      for (var i = 0; i < el.track.length; i++) {
        el.track[i].className = "";
        if (i < state.season) el.track[i].className = "done";
        if (i === state.season && !state.done) el.track[i].className = "active";
        if (i === state.season && state.done) el.track[i].className = "done";
      }
    }

    function paintLog() {
      el.log.innerHTML = state.logs.map(function (line) {
        return "<p>" + line + "</p>";
      }).join("");
    }

    function optionCard(option, index) {
      var tags = option.tags.map(function (tag) {
        return '<span class="' + (tag[1] ? "down" : "") + '">' + tag[0] + "</span>";
      }).join("");
      return '<button type="button" class="mig-card" data-index="' + index + '">' +
        "<h4>" + option.name + "</h4>" +
        "<p>" + option.note + "</p>" +
        '<div class="mig-tags">' + tags + "</div>" +
        "</button>";
    }

    function render() {
      paintStats();
      paintTrack();
      paintLog();

      if (state.done) {
        cards.innerHTML = "";
        return;
      }

      var season = SEASONS[state.season];
      el.season.textContent = season.title;
      if (el.cap) el.cap.textContent = season.cap;
      if (el.fact) el.fact.textContent = season.fact;
      if (el.img) {
        el.img.src = season.img;
        el.img.alt = season.cap + "（艺术再现）";
      }
      cards.innerHTML = season.options.map(optionCard).join("");
    }

    function choose(index) {
      if (state.done) return;
      var season = SEASONS[state.season];
      var option = season.options[index];
      if (!option) return;

      state.herd += option.herd;
      state.grass += option.grass;

      if (state.grass < 28) {
        state.herd -= 8;
        state.logs.push("<strong>" + season.title + " · " + option.name + "</strong>　畜群 " + (option.herd >= 0 ? "+" : "") + option.herd + "，草场 " + (option.grass >= 0 ? "+" : "") + option.grass + "。" + option.note + "草场透支，冬天更难过，畜群再减 8。");
      } else {
        state.logs.push("<strong>" + season.title + " · " + option.name + "</strong>　畜群 " + (option.herd >= 0 ? "+" : "") + option.herd + "，草场 " + (option.grass >= 0 ? "+" : "") + option.grass + "。" + option.note);
      }

      clampStats();
      state.season += 1;

      if (state.season >= SEASONS.length) {
        state.done = true;
        finish();
      } else {
        render();
      }
    }

    function finish() {
      var title, text;
      if (state.herd >= 140 && state.grass >= 40) {
        title = "富足的牧户";
        text = "畜群壮大、草场仍有余额。这样的牧户可以分出人力参加围猎与远征，也有余畜用于交换。";
      } else if (state.herd >= 80) {
        title = "平稳的一年";
        text = "人畜都熬过了冬天。四季轮牧的关键不是让某一季收益最大，而是让草场有时间恢复。";
      } else if (state.herd >= 40) {
        title = "艰难的年景";
        text = "草场变薄，畜群下降。历史上的牧户会用扩大迁徙半径、与邻近部族联姻或依附更强部族来分散风险。";
      } else {
        title = "白灾之后";
        text = "牲畜大量损失。失去畜群的牧户往往受雇放牧，或加入军队与商队。";
      }

      el.season.textContent = "四季走完";
      paintStats();
      paintTrack();
      paintLog();

      cards.innerHTML =
        '<div class="mig-end" style="grid-column:1 / -1">' +
        "<h4>" + title + "</h4>" +
        "<p>" + text + "　畜群 " + state.herd + "，草场 " + state.grass + "。</p>" +
        "</div>";
    }

    cards.addEventListener("click", function (event) {
      var card = event.target.closest(".mig-card");
      if (!card) return;
      choose(parseInt(card.getAttribute("data-index"), 10));
    });

    el.reset.addEventListener("click", function () {
      state = { season: 0, herd: 100, grass: 70, done: false, logs: [] };
      el.season.textContent = SEASONS[0].title;
      render();
    });

    render();
  })();
})();
