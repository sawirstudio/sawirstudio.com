/* ============================================================
   Sawir Studio — hero node-graph signature.
   A tangled mess of labels that untangles into a clean pipeline.
   ============================================================ */
(function () {
  "use strict";

  var svg = document.getElementById("graph-svg");
  if (!svg) return;
  var wrap = document.getElementById("graph");
  var statusEl = document.querySelector(".graph__status-text");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SVGNS = "http://www.w3.org/2000/svg";

  // Node positions: a scattered "mess" and a tidy left→right "order" pipeline.
  var NODES = [
    { id: "email",   label: "email",      order: { x: 175, y: 150 }, mess: { x: 335, y: 110 } },
    { id: "sheet",   label: "spreadsheet",order: { x: 175, y: 300 }, mess: { x: 135, y: 255 } },
    { id: "support", label: "support",    order: { x: 175, y: 450 }, mess: { x: 480, y: 215 } },
    { id: "agent",   label: "AI agent",   order: { x: 500, y: 225 }, mess: { x: 270, y: 430 } },
    { id: "rules",   label: "rules",      order: { x: 500, y: 380 }, mess: { x: 650, y: 150 } },
    { id: "crm",     label: "CRM",        order: { x: 825, y: 150 }, mess: { x: 545, y: 480 } },
    { id: "report",  label: "report",     order: { x: 825, y: 300 }, mess: { x: 770, y: 255 } },
    { id: "slack",   label: "Slack",      order: { x: 825, y: 450 }, mess: { x: 390, y: 340 } }
  ];

  var EDGES = [
    ["email", "agent"], ["sheet", "agent"], ["support", "agent"],
    ["sheet", "rules"],
    ["agent", "crm"], ["agent", "report"], ["agent", "slack"],
    ["rules", "report"], ["rules", "slack"]
  ];

  // live (amber) subgraph once the system is "running": everything into/out of the agent
  var LIVE_NODES = ["agent"];
  var LIVE_EDGES = EDGES.filter(function (e) { return e[0] === "agent" || e[1] === "agent"; });

  var CHAR_W = 9, PAD_X = 16, NODE_H = 32;
  function nodeSize(label) {
    return { w: label.length * CHAR_W + PAD_X * 2, h: NODE_H };
  }
  function byId(id) { return NODES.filter(function (n) { return n.id === id; })[0]; }

  // ---- build DOM -----------------------------------------------------------
  var edgeGroup = document.createElementNS(SVGNS, "g");
  edgeGroup.setAttribute("class", "g-edges");
  svg.appendChild(edgeGroup);

  var nodeGroup = document.createElementNS(SVGNS, "g");
  nodeGroup.setAttribute("class", "g-nodes");
  svg.appendChild(nodeGroup);

  var edgeEls = [];
  EDGES.forEach(function (e) {
    var p = document.createElementNS(SVGNS, "path");
    p.setAttribute("class", "g-edge");
    p.setAttribute("data-a", e[0]);
    p.setAttribute("data-b", e[1]);
    edgeGroup.appendChild(p);
    edgeEls.push(p);
  });

  var nodeEls = {};
  NODES.forEach(function (n) {
    var g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "g-node");
    g.setAttribute("data-id", n.id);
    var s = nodeSize(n.label);
    var rect = document.createElementNS(SVGNS, "rect");
    rect.setAttribute("x", -s.w / 2);
    rect.setAttribute("y", -s.h / 2);
    rect.setAttribute("width", s.w);
    rect.setAttribute("height", s.h);
    rect.setAttribute("rx", 4);
    var text = document.createElementNS(SVGNS, "text");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.setAttribute("font-size", "15");
    text.textContent = n.label;
    g.appendChild(rect);
    g.appendChild(text);
    nodeGroup.appendChild(g);
    nodeEls[n.id] = g;
  });

  // ---- math ----------------------------------------------------------------
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function pos(n, t) { return { x: lerp(n.mess.x, n.order.x, t), y: lerp(n.mess.y, n.order.y, t) }; }

  function render(t) {
    var P = {};
    NODES.forEach(function (n) { P[n.id] = pos(n, t); });
    edgeEls.forEach(function (el) {
      var pa = P[el.getAttribute("data-a")], pb = P[el.getAttribute("data-b")];
      el.setAttribute("d", "M" + pa.x + "," + pa.y + " L" + pb.x + "," + pb.y);
    });
    for (var id in nodeEls) {
      var p = P[id];
      nodeEls[id].setAttribute("transform", "translate(" + p.x + "," + p.y + ")");
    }
  }

  function setStatus(txt) { if (statusEl) statusEl.textContent = txt; }
  function setLive() {
    wrap.setAttribute("data-status", "running");
    LIVE_NODES.forEach(function (id) { nodeEls[id].classList.add("is-live"); });
    edgeEls.forEach(function (el) {
      if (LIVE_EDGES.some(function (e) { return el.getAttribute("data-a") === e[0] && el.getAttribute("data-b") === e[1]; })) {
        el.classList.add("is-live");
      }
    });
  }

  // ---- play ----------------------------------------------------------------
  var played = false;
  function play() {
    if (played) return;
    played = true;
    if (reduce) { render(1); setStatus("running"); setLive(); return; }

    setStatus("untangling…");
    var dur = 2200, delay = 450, t0 = null, raf;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var e = ts - t0 - delay;
      if (e < 0) { render(0); raf = requestAnimationFrame(step); return; }
      var k = Math.min(1, e / dur);
      render(easeInOut(k));
      if (k < 1) { raf = requestAnimationFrame(step); }
      else { setStatus("running"); setLive(); }
    }
    raf = requestAnimationFrame(step);
  }

  render(0); // start in the mess

  // trigger when it scrolls into view (the hero is at top, so it plays on load)
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { play(); io.disconnect(); } });
    }, { threshold: 0.35 });
    io.observe(wrap);
  } else {
    play();
  }

  // ---- hover: highlight a node's connections --------------------------------
  function focus(id) {
    wrap.classList.add("is-focusing");
    nodeEls[id].classList.add("is-active");
    edgeEls.forEach(function (el) {
      if (el.getAttribute("data-a") === id || el.getAttribute("data-b") === id) el.classList.add("is-active");
    });
  }
  function unfocus() {
    wrap.classList.remove("is-focusing");
    Object.keys(nodeEls).forEach(function (id) { nodeEls[id].classList.remove("is-active"); });
    edgeEls.forEach(function (el) { el.classList.remove("is-active"); });
  }
  Object.keys(nodeEls).forEach(function (id) {
    nodeEls[id].addEventListener("mouseenter", function () { focus(id); });
    nodeEls[id].addEventListener("mouseleave", unfocus);
    nodeEls[id].addEventListener("focus", function () { focus(id); });
    nodeEls[id].addEventListener("blur", unfocus);
    nodeEls[id].setAttribute("tabindex", "0");
    nodeEls[id].setAttribute("role", "img");
    nodeEls[id].setAttribute("aria-label", byId(id).label);
  });

  // ---- subtle section reveals ----------------------------------------------
  var revealTargets = document.querySelectorAll(".section, .cta");
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) { ro.observe(el); });
  }
})();
