/* Portfolio Paolo Vilcapoma — tema multicloud fijo.
   Canvas de topología cloud + ciclo de identidad AWS↔Azure (17 s) que recolorea
   los tokens CSS y los servicios del pipeline. Sin dependencias.
   Pausa animaciones con prefers-reduced-motion y document.hidden. */
(function () {
  "use strict";

  var CICLO = {
    aws:   { bg: "#0D1017", acc: "#FF9900", acc2: "#FFC46B", acctxt: "#FFB44D" },
    azure: { bg: "#0A1220", acc: "#3EA0EA", acc2: "#50E6FF", acctxt: "#8AD6FF" }
  };
  var CICLO_DUR = 17000;
  var TOKENS_CICLO = ["bg", "acc", "acc2", "acctxt", "line", "nav", "onacc"];

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // paleta viva que leen el canvas y el ciclo (arranca en los tokens de :root)
  var pal = { bg: "#0A0F17", acc: "#3EA0EA", acc2: "#FF9900", acctxt: "#FFB44D" };

  /* ---------- utilidades de color ---------- */

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  // cruce corto: mezcla RGB directa, sin rodeos por el círculo cromático
  function lerpHex(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return "#" + A.map(function (v, i) {
      return Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0");
    }).join("");
  }

  // meseta: ~8 s de marca pura, ~0.7 s de cruce (smoothstep)
  function curvaCiclo(x) {
    var cruce = 0.0206, u;
    if (x < cruce) { u = (x + cruce) / (2 * cruce); return 1 - u * u * (3 - 2 * u); }
    if (x < 0.5 - cruce) return 0;
    if (x < 0.5 + cruce) { u = (x - (0.5 - cruce)) / (2 * cruce); return u * u * (3 - 2 * u); }
    if (x < 1 - cruce) return 1;
    u = (x - (1 - cruce)) / (2 * cruce);
    return 1 - u * u * (3 - 2 * u);
  }

  /* ---------- ciclo AWS ↔ Azure ---------- */

  var cicloRaf = 0;
  var etiquetaNube = null;
  var serviciosNube = [];
  var nubeVigente = "";

  // sincroniza etiqueta y servicios del pipeline con la nube activa del ciclo
  function fijarNube(nube) {
    nubeVigente = nube;
    if (etiquetaNube) etiquetaNube.textContent = nube;
    serviciosNube.forEach(function (el) {
      el.textContent = el.getAttribute("data-" + nube);
    });
  }

  function pasoCiclo() {
    var t = reduceMotion.matches ? 0 : curvaCiclo((performance.now() % CICLO_DUR) / CICLO_DUR);
    pal.bg = lerpHex(CICLO.aws.bg, CICLO.azure.bg, t);
    pal.acc = lerpHex(CICLO.aws.acc, CICLO.azure.acc, t);
    pal.acc2 = lerpHex(CICLO.aws.acc2, CICLO.azure.acc2, t);
    pal.acctxt = lerpHex(CICLO.aws.acctxt, CICLO.azure.acctxt, t);
    pal.line = "rgba(" + hexToRgb(pal.acc).join(",") + ",.22)";
    pal.nav = "rgba(" + hexToRgb(pal.bg).join(",") + ",.8)";
    pal.onacc = pal.bg;
    TOKENS_CICLO.forEach(function (k) { root.style.setProperty("--" + k, pal[k]); });
    var nube = t < 0.5 ? "aws" : "azure";
    if (nube !== nubeVigente) fijarNube(nube);
  }

  function iniciarCiclo() {
    cancelAnimationFrame(cicloRaf);
    var tick = function () {
      pasoCiclo();
      if (!reduceMotion.matches && !document.hidden) cicloRaf = requestAnimationFrame(tick);
    };
    tick();
  }

  /* ---------- canvas de topología cloud ---------- */

  var canvas = null, ctx = null;
  var canvasRaf = 0;
  var W = 0, H = 0;
  var nodos = [], aristas = [], nubes = [];

  function dimensionar() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    construirTopologia();
  }

  function construirTopologia() {
    var celda = W < 900 ? 260 : 230; // menos densidad en pantallas chicas
    var cols = Math.max(4, Math.round(W / celda)), filas = Math.max(3, Math.round(H / celda));
    nodos = [];
    for (var i = 0; i < cols; i++) {
      for (var j = 0; j < filas; j++) {
        var cx = (i + 0.5) * (W / cols), cy = (j + 0.5) * (H / filas);
        nodos.push({
          x: cx + (Math.random() - 0.5) * (W / cols) * 0.55,
          y: cy + (Math.random() - 0.5) * (H / filas) * 0.55,
          r: Math.random() < 0.16 ? 4.5 : 2,
          fase: Math.random() * Math.PI * 2,
          vel: 0.15 + Math.random() * 0.25
        });
      }
    }
    aristas = [];
    var maxD = Math.min(W / cols, H / filas) * 1.65;
    for (var a = 0; a < nodos.length; a++) {
      for (var b = a + 1; b < nodos.length; b++) {
        var dx = nodos[a].x - nodos[b].x, dy = nodos[a].y - nodos[b].y;
        if (Math.hypot(dx, dy) < maxD) {
          aristas.push({ a: a, b: b, t: Math.random(), vel: 0.0011 + Math.random() * 0.0022, activo: Math.random() < 0.4 });
        }
      }
    }
    nubes = [];
    for (var n = 0; n < 5; n++) {
      nubes.push({
        x: Math.random() * W, y: Math.random() * H * 0.85,
        r: 220 + Math.random() * 260,
        dx: (Math.random() - 0.5) * 0.09, dy: (Math.random() - 0.5) * 0.05,
        c: n % 2
      });
    }
  }

  function dibujarFrame(animar) {
    var A = hexToRgb(pal.acc), B = hexToRgb(pal.acc2);
    ctx.clearRect(0, 0, W, H);

    // volúmenes de nube
    nubes.forEach(function (n) {
      if (animar) {
        n.x += n.dx; n.y += n.dy;
        if (n.x < -n.r) n.x = W + n.r; if (n.x > W + n.r) n.x = -n.r;
        if (n.y < -n.r) n.y = H + n.r; if (n.y > H + n.r) n.y = -n.r;
      }
      var g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      var col = n.c === 0 ? A : B;
      g.addColorStop(0, "rgba(" + col.join(",") + ",0.16)");
      g.addColorStop(1, "rgba(" + col.join(",") + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    });

    // grilla de región
    ctx.strokeStyle = "rgba(" + A.join(",") + ",0.05)";
    ctx.lineWidth = 1;
    for (var x = 0; x < W; x += 72) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
    for (var y = 0; y < H; y += 72) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }

    // aristas + paquetes de datos
    aristas.forEach(function (e) {
      var na = nodos[e.a], nb = nodos[e.b];
      ctx.strokeStyle = "rgba(" + A.join(",") + ",0.1)";
      ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
      if (!e.activo) return;
      if (animar) { e.t += e.vel; if (e.t > 1) e.t = 0; }
      var px = na.x + (nb.x - na.x) * e.t, py = na.y + (nb.y - na.y) * e.t;
      var g = ctx.createRadialGradient(px, py, 0, px, py, 7);
      g.addColorStop(0, "rgba(" + B.join(",") + ",0.95)");
      g.addColorStop(1, "rgba(" + B.join(",") + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
    });

    // nodos (regiones / servicios)
    var t = animar ? performance.now() / 1000 : 0;
    nodos.forEach(function (n) {
      var brillo = 0.35 + 0.35 * Math.sin(t * n.vel * 2 + n.fase);
      ctx.fillStyle = "rgba(" + B.join(",") + "," + brillo + ")";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      if (n.r > 3) {
        ctx.strokeStyle = "rgba(" + A.join(",") + ",0.28)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 7 + Math.sin(t * n.vel * 2 + n.fase) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  function iniciarLienzo() {
    cancelAnimationFrame(canvasRaf);
    if (reduceMotion.matches) { dibujarFrame(false); return; } // un frame estático
    var loop = function () {
      dibujarFrame(true);
      if (!document.hidden) canvasRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- pausa / reanudación global ---------- */

  function reanudar() {
    iniciarCiclo();
    iniciarLienzo();
  }

  function pausar() {
    cancelAnimationFrame(cicloRaf);
    cancelAnimationFrame(canvasRaf);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pausar(); else reanudar();
  });

  var alCambiarMotion = function () { pausar(); reanudar(); };
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", alCambiarMotion);
  else if (reduceMotion.addListener) reduceMotion.addListener(alCambiarMotion); // Safari viejo

  window.addEventListener("resize", function () {
    dimensionar();
    if (reduceMotion.matches) dibujarFrame(false);
  });

  /* ---------- init ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    etiquetaNube = document.getElementById("nube-activa");
    serviciosNube = Array.prototype.slice.call(document.querySelectorAll(".servicio-nube"));
    canvas = document.getElementById("lienzo");
    if (canvas) ctx = canvas.getContext("2d");

    fijarNube("aws");
    iniciarCiclo();
    if (ctx) { dimensionar(); iniciarLienzo(); }
  });
})();
