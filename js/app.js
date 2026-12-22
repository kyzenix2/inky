/* INKY ($INKY) - Ink Chain */
(function () {
  "use strict";
  var C = window.INKY_CONFIG || {};
  var isCA = typeof C.CA === "string" && /^0x[a-fA-F0-9]{40}$/.test(C.CA.trim());
  var ca = isCA ? C.CA.trim() : "";

  // ---- Contract address ----
  var caText = isCA ? ca : "TBA (Launching on " + (C.CHAIN || "Ink") + ")";
  document.querySelectorAll("[data-ca]").forEach(function (el) { el.textContent = caText; });

  // ---- Socials ----
  function wireSocial(sel, url) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (url) { el.href = url; el.hidden = false; } else { el.hidden = true; }
    });
  }
  wireSocial(".social-x", C.X_URL);
  wireSocial(".social-tg", C.TG_URL);

  // ---- Explorer / Dex links ----
  var explorerBase = C.EXPLORER_BASE || "https://explorer.inkonchain.com/token/";
  var dexBase = C.DEXSCREENER_BASE || "https://dexscreener.com/ink/";
  document.querySelectorAll("[data-explorer]").forEach(function (a) {
    a.href = isCA ? explorerBase + ca : explorerBase.replace(/\/token\/?$/, "");
  });
  document.querySelectorAll("[data-dex]").forEach(function (a) {
    a.href = isCA ? dexBase + ca : dexBase;
  });
  document.querySelectorAll("[data-bridge]").forEach(function (a) {
    a.href = C.BRIDGE_URL || "https://inkonchain.com/bridge";
  });

  // ---- Toast + copy ----
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.querySelector("span").textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  document.querySelectorAll("[data-copy-ca]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!isCA) { showToast("Contract address coming soon"); return; }
      copyText(ca).then(function () { showToast("Contract address copied"); }, function () { showToast("Copy failed"); });
    });
  });
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () { showToast("Copied"); }, function () { showToast("Copy failed"); });
    });
  });

  // ---- Add Ink network to wallet ----
  var addBtn = document.getElementById("addNetwork");
  var netStatus = document.getElementById("netStatus");
  if (addBtn) addBtn.addEventListener("click", function () {
    var eth = window.ethereum;
    if (!eth || !eth.request) {
      netStatus.textContent = "No browser wallet detected. Copy the network details above into your wallet.";
      return;
    }
    var id = C.CHAIN_ID || 57073;
    eth.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0x" + id.toString(16),
        chainName: "Ink",
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: [C.RPC_URL || "https://rpc-gel.inkonchain.com"],
        blockExplorerUrls: ["https://explorer.inkonchain.com"]
      }]
    }).then(function () { netStatus.textContent = "Ink network added to your wallet."; },
            function () { netStatus.textContent = "Request cancelled or not supported by this wallet."; });
  });

  // ---- Mobile menu ----
  var menuBtn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); });
    });
  }

  // ---- Cursor ring ----
  var ring = document.getElementById("cursorInk");
  if (ring && window.matchMedia("(pointer:fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      ring.style.opacity = "1";
      ring.style.left = e.clientX + "px";
      ring.style.top = e.clientY + "px";
    }, { passive: true });
  }

  // ---- Reveal ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add("in"); }); }

  // ---- Splash Lab canvas ----
  var canvas = document.getElementById("inkCanvas");
  var stage = document.getElementById("stage");
  if (canvas && stage) {
    var ctx = canvas.getContext("2d");
    var color = "#a855f7";
    var size = 34;
    var count = 0;
    var countEl = document.getElementById("splashCount");
    var hint = document.getElementById("canvasHint");
    var W = 0, H = 0, dpr = 1;
    var drops = []; // animated flying droplets
    var sized = false;

    function resize() {
      var r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var prev = null;
      if (sized) { prev = document.createElement("canvas"); prev.width = canvas.width; prev.height = canvas.height; prev.getContext("2d").drawImage(canvas, 0, 0); }
      sized = true; canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      W = r.width; H = r.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prev) ctx.drawImage(prev, 0, 0, prev.width, prev.height, 0, 0, W, H);
      else seed();
    }
    function shade(hex, amt) {
      var n = parseInt(hex.slice(1), 16);
      var r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
      return "rgb(" + r + "," + g + "," + b + ")";
    }
    function blob(x, y, rad, col) {
      var g = ctx.createRadialGradient(x - rad * .3, y - rad * .35, rad * .1, x, y, rad);
      g.addColorStop(0, shade(col, 60));
      g.addColorStop(.55, col);
      g.addColorStop(1, shade(col, -50));
      ctx.fillStyle = g;
      ctx.beginPath();
      var pts = 14;
      for (var i = 0; i <= pts; i++) {
        var a = (i / pts) * Math.PI * 2;
        var rr = rad * (0.82 + Math.random() * 0.3);
        var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      // gloss highlight
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.beginPath();
      ctx.ellipse(x - rad * .32, y - rad * .38, rad * .22, rad * .12, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    function splash(x, y, rad, col, burst) {
      blob(x, y, rad, col);
      var n = burst ? 16 : 4;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (burst ? 3 : 1.5) + Math.random() * (burst ? 7 : 3);
        drops.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burst ? 2 : 0), r: rad * (0.08 + Math.random() * 0.22), col: col, life: 1 });
      }
      // drip
      if (Math.random() < (burst ? 0.9 : 0.2)) {
        var len = rad * (0.8 + Math.random() * 2.2);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x - rad * .12, y);
        ctx.quadraticCurveTo(x, y + len, x + rad * .12, y);
        ctx.fill();
        ctx.beginPath(); ctx.arc(x, y + len, rad * .14, 0, Math.PI * 2); ctx.fill();
      }
    }
    function seed() {
      // subtle starter splatter
      var cols = ["#7c3aed", "#a855f7"];
      for (var i = 0; i < 5; i++) {
        blob(Math.random() * W, Math.random() * H, 30 + Math.random() * 60, cols[i % 2]);
        ctx.globalAlpha = 1;
      }
      ctx.save(); ctx.globalCompositeOperation = "destination-in"; ctx.globalAlpha = .6; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    var running = false;
    function tick() {
      if (!drops.length) { running = false; return; }
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i];
        d.x += d.vx; d.y += d.vy; d.vy += 0.18; d.vx *= 0.97;
        d.life -= 0.035;
        if (d.life <= 0) {
          blob(d.x, d.y, d.r * 1.4, d.col);
          drops.splice(i, 1);
        }
      }
      requestAnimationFrame(tick);
    }
    function startTick() { if (!running) { running = true; requestAnimationFrame(tick); } }

    var drawing = false, last = null;
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function bump() { count++; if (countEl) countEl.textContent = String(count); if (hint) hint.classList.add("gone"); }
    stage.addEventListener("pointerdown", function (e) {
      drawing = true; stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
      var p = pos(e); splash(p.x, p.y, size, color, true); last = p; bump(); startTick();
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drawing) return;
      var p = pos(e);
      var dx = p.x - last.x, dy = p.y - last.y, dist = Math.hypot(dx, dy);
      var steps = Math.max(1, Math.floor(dist / (size * 0.35)));
      for (var i = 1; i <= steps; i++) blob(last.x + dx * i / steps, last.y + dy * i / steps, size * (0.55 + Math.random() * 0.2), color);
      if (Math.random() < .3) splash(p.x, p.y, size * .6, color, false);
      last = p; startTick();
    });
    function end() { drawing = false; }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("pointerleave", end);

    document.querySelectorAll("#swatches .swatch").forEach(function (s) {
      s.addEventListener("click", function () {
        document.querySelectorAll("#swatches .swatch").forEach(function (o) { o.classList.remove("active"); o.setAttribute("aria-checked", "false"); });
        s.classList.add("active"); s.setAttribute("aria-checked", "true");
        color = s.getAttribute("data-color");
      });
    });
    var brush = document.getElementById("brush");
    var brushVal = document.getElementById("brushVal");
    if (brush) brush.addEventListener("input", function () { size = Number(brush.value); if (brushVal) brushVal.textContent = brush.value; });

    var rnd = document.getElementById("randomSplash");
    if (rnd) rnd.addEventListener("click", function () {
      var cols = ["#a855f7", "#d946ef", "#7c3aed", "#c4b5fd", "#22d3ee"];
      for (var i = 0; i < 4; i++) splash(W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.7), 24 + Math.random() * 40, cols[Math.floor(Math.random() * cols.length)], true);
      bump(); startTick();
    });
    var clr = document.getElementById("clearCanvas");
    if (clr) clr.addEventListener("click", function () {
      ctx.clearRect(0, 0, W, H); drops.length = 0; count = 0; if (countEl) countEl.textContent = "0"; if (hint) hint.classList.remove("gone");
    });

    resize();
    window.addEventListener("resize", resize);
  }
})();
