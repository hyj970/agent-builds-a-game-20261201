// STAR CATCHER — built from ONE prompt. No libraries, canvas only.
(function () {
  "use strict";

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var comboEl = document.getElementById("combo");
  var livesEl = document.getElementById("lives");
  var banner = document.getElementById("banner");
  var overEl = document.getElementById("over");
  var finalEl = document.getElementById("finalScore");
  var bestEl = document.getElementById("bestScore");

  var W, H;
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    basket.y = H - 90;
  }
  window.addEventListener("resize", resize);

  // ---- state ----
  var basket = { x: 0, y: 0, w: 150, h: 26, target: null };
  var items = [];        // falling stars and bombs
  var particles = [];    // catch bursts
  var bgStars = [];      // twinkling background
  var score = 0, combo = 0, bestCombo = 0, lives = 3;
  var best = 0;
  try { best = parseInt(localStorage.getItem("star-catcher-best") || "0", 10) || 0; } catch (e) {}
  var running = false, over = false;
  var spawnTimer = 0, elapsed = 0, last = 0;
  var auto = /[?&]auto=1/.test(location.search); // autopilot for demo footage

  for (var i = 0; i < 110; i++) {
    bgStars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.4,
      tw: Math.random() * Math.PI * 2, sp: 0.5 + Math.random() * 1.5 });
  }

  function difficulty() { return 1 + Math.min(score / 400, 2.2); }

  function spawn() {
    var bombChance = Math.min(0.12 + score / 4000, 0.3);
    var isBomb = Math.random() < bombChance;
    var d = difficulty();
    items.push({
      kind: isBomb ? "bomb" : "star",
      x: 30 + Math.random() * (W - 60),
      y: -30,
      vy: (2.4 + Math.random() * 2.2) * d,
      vx: (Math.random() - 0.5) * 1.2,
      r: isBomb ? 20 : 16 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.06
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 5;
      particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
        life: 1, color: color, r: 2 + Math.random() * 3 });
    }
  }

  function drawStar(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = (i % 2 === 0) ? r : r * 0.45;
      var a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.shadowColor = color; ctx.shadowBlur = 18;
    ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  }

  function drawBomb(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.shadowColor = "#ff2d55"; ctx.shadowBlur = 18;
    ctx.fillStyle = "#1c1c28"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ff2d55"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.5); ctx.lineTo(r * 0.5, r * 0.5);
    ctx.moveTo(r * 0.5, -r * 0.5); ctx.lineTo(-r * 0.5, r * 0.5);
    ctx.lineWidth = 4; ctx.strokeStyle = "#ff5c8a"; ctx.stroke();
    ctx.restore();
  }

  function drawBasket() {
    var x = basket.x - basket.w / 2, y = basket.y;
    var g = ctx.createLinearGradient(x, y, x + basket.w, y);
    g.addColorStop(0, "#7b5cff"); g.addColorStop(0.5, "#ff5c8a"); g.addColorStop(1, "#ffd23e");
    ctx.save();
    ctx.shadowColor = "#ff5c8a"; ctx.shadowBlur = 22;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + basket.w, y);
    ctx.lineTo(x + basket.w - 14, y + basket.h);
    ctx.lineTo(x + 14, y + basket.h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function update(dt) {
    elapsed += dt;
    if (basket.target !== null) {
      var dx = basket.target - basket.x;
      basket.x += dx * Math.min(1, dt * 0.012);
    }
    if (auto && !over) {
      // autopilot: chase the lowest star, dodge bombs roughly
      var bestStar = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].kind === "star" && (!bestStar || items[i].y > bestStar.y)) bestStar = items[i];
      }
      if (bestStar) basket.target = bestStar.x;
    }
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn();
      spawnTimer = Math.max(900 - score * 0.6, 260) / difficulty();
    }
    for (var j = items.length - 1; j >= 0; j--) {
      var it = items[j];
      it.y += it.vy * dt / 16.7; it.x += it.vx * dt / 16.7; it.rot += it.vr * dt / 16.7;
      var caught = it.y + it.r >= basket.y && it.y <= basket.y + basket.h &&
        Math.abs(it.x - basket.x) <= basket.w / 2 + it.r * 0.5;
      if (caught) {
        if (it.kind === "star") {
          combo++;
          bestCombo = Math.max(bestCombo, combo);
          score += 10 * Math.max(1, Math.min(combo, 5));
          burst(it.x, basket.y, "#ffd23e", 14);
        } else {
          lives--;
          combo = 0;
          burst(it.x, basket.y, "#ff2d55", 22);
          if (lives <= 0) { gameOver(); }
        }
        items.splice(j, 1);
        refreshHud();
        continue;
      }
      if (it.y - it.r > H) {
        if (it.kind === "star") combo = 0;
        items.splice(j, 1);
        refreshHud();
      }
    }
    for (var k = particles.length - 1; k >= 0; k--) {
      var p = particles[k];
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.03;
      if (p.life <= 0) particles.splice(k, 1);
    }
  }

  function render(t) {
    ctx.fillStyle = "#070714";
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < bgStars.length; i++) {
      var s = bgStars[i];
      var a = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.001 * s.sp + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#cdd6ff";
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it.kind === "star") drawStar(it.x, it.y, it.r, it.rot, "#ffd23e");
      else drawBomb(it.x, it.y, it.r, it.rot);
    }
    for (var k = 0; k < particles.length; k++) {
      var p = particles[k];
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (running) drawBasket();
  }

  function loop(t) {
    var dt = Math.min(50, t - last || 16.7);
    last = t;
    if (running && !over) update(dt);
    render(t);
    requestAnimationFrame(loop);
  }

  function refreshHud() {
    scoreEl.textContent = "SCORE " + score;
    comboEl.textContent = combo >= 2 ? "COMBO ×" + Math.min(combo, 5) : "";
    livesEl.textContent = "♥ ".repeat(Math.max(0, lives)).trim() || "—";
  }

  function gameOver() {
    over = true; running = false;
    if (score > best) {
      best = score;
      try { localStorage.setItem("star-catcher-best", String(best)); } catch (e) {}
    }
    finalEl.textContent = "Final score: " + score + "  ·  Best combo ×" + bestCombo;
    bestEl.textContent = "Best: " + best;
    overEl.style.display = "flex";
    banner.style.display = "none";
  }

  function start() {
    score = 0; combo = 0; bestCombo = 0; lives = 3;
    items = []; particles = []; spawnTimer = 0;
    over = false; running = true;
    overEl.style.display = "none";
    banner.style.display = "none";
    refreshHud();
  }

  window.addEventListener("mousemove", function (e) { basket.target = e.clientX; });
  window.addEventListener("touchmove", function (e) {
    basket.target = e.touches[0].clientX; e.preventDefault();
  }, { passive: false });
  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") basket.target = Math.max(0, (basket.target === null ? basket.x : basket.target) - 60);
    if (e.key === "ArrowRight") basket.target = Math.min(W, (basket.target === null ? basket.x : basket.target) + 60);
    if ((e.key === " " || e.key === "Enter") && !running) start();
  });
  document.getElementById("restart").addEventListener("click", start);
  canvas.addEventListener("click", function () { if (!running && !over) start(); });

  resize();
  basket.x = W / 2; basket.target = W / 2;
  refreshHud();
  requestAnimationFrame(loop);
  if (auto) start(); // demo mode starts itself
})();
