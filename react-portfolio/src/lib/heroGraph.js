// Interactive knowledge-graph canvas.
// The pointer acts as a "query" node: nearby entities light up (hop 1), their
// neighbours follow (hop 2) and signal packets travel along the retrieved path.
// Clicking fires a query pulse that pushes the graph outward.

const LABELS = ['RAG', 'LangGraph', 'TigerGraph', 'Agents', 'Embeddings', 'Neo4j', 'LLM', 'Grounding', 'FastAPI', 'Vectors', 'GraphRAG', 'Retrieval', 'PyTorch', 'Memory', 'Tool calls', 'Context', 'ChromaDB', 'NLP'];

export function createHeroGraph(canvas, { reduced = false, labels = true, caption = true, density = 12500, maxNodes = 120 } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, nodes = [], packets = [], ripples = [];
  let raf = 0, running = false, lastSpawn = 0, colors = readColors();
  const pointer = { x: 0, y: 0, active: false };
  const query = { x: 0, y: 0 };

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    return { fg: s.getPropertyValue('--text').trim() || '#fff', accent: s.getPropertyValue('--accent').trim() || '#ff5b24', muted: s.getPropertyValue('--muted').trim() || '#888' };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(28, Math.min(maxNodes, Math.round((w * h) / density)));
    const labelCount = !labels ? 0 : w > 720 ? LABELS.length : 7;
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 1, label: i < labelCount ? LABELS[i] : null, heat: 0,
    }));
    query.x = w * 0.62; query.y = h * 0.45;
    if (!running) draw(performance.now());
  }

  const LINK = () => Math.min(150, Math.max(105, w / 11));
  const REACH = () => Math.min(230, Math.max(150, w / 7));

  function step(t) {
    // Query position: pointer when present, otherwise a slow autopilot orbit.
    const tx = pointer.active ? pointer.x : w * (0.58 + 0.26 * Math.sin(t * 0.00023));
    const ty = pointer.active ? pointer.y : h * (0.5 + 0.28 * Math.sin(t * 0.00037 + 1.3));
    query.x += (tx - query.x) * (pointer.active ? 0.16 : 0.03);
    query.y += (ty - query.y) * (pointer.active ? 0.16 : 0.03);
    const reach = REACH();
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      const dx = query.x - n.x, dy = query.y - n.y, d = Math.hypot(dx, dy);
      if (d < reach && d > 40) { n.x += dx * 0.0016; n.y += dy * 0.0016; }
      for (const rp of ripples) {
        const rd = Math.hypot(n.x - rp.x, n.y - rp.y);
        if (Math.abs(rd - rp.r) < 26 && rd > 0) { const f = 2.6 * rp.a; n.x += ((n.x - rp.x) / rd) * f; n.y += ((n.y - rp.y) / rd) * f; n.heat = 1; }
      }
      n.heat *= 0.96;
    }
    ripples = ripples.filter(rp => { rp.r += 7; rp.a *= 0.965; return rp.a > 0.03; });
  }

  function retrieve() {
    const reach = REACH(), link = LINK();
    const hop1 = nodes.map(n => ({ n, d: Math.hypot(n.x - query.x, n.y - query.y) })).filter(o => o.d < reach).sort((a, b) => a.d - b.d).slice(0, 6).map(o => o.n);
    const set1 = new Set(hop1), hop2 = new Map();
    for (const a of hop1) {
      let added = 0;
      for (const b of nodes) {
        if (added >= 2) break;
        if (set1.has(b) || hop2.has(b)) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < link) { hop2.set(b, a); added++; }
      }
    }
    return { hop1, set1, hop2 };
  }

  function spawnPacket(hop1, hop2) {
    if (!hop1.length) return;
    const a = hop1[Math.floor(Math.random() * hop1.length)];
    const next = [...hop2].filter(([, parent]) => parent === a).map(([b]) => b);
    packets.push({ path: [null, a, next.length ? next[Math.floor(Math.random() * next.length)] : null], seg: 0, t: 0 });
  }

  function point(p) { return p === null ? query : p; }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const link = LINK();
    const { hop1, set1, hop2 } = retrieve();
    ctx.lineWidth = 1;
    // Base edges
    ctx.strokeStyle = colors.fg;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > link) continue;
        ctx.globalAlpha = (1 - d / link) * 0.13 + Math.max(a.heat, b.heat) * 0.25;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // Retrieved path
    ctx.strokeStyle = colors.accent;
    for (const a of hop1) { ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(query.x, query.y); ctx.lineTo(a.x, a.y); ctx.stroke(); }
    ctx.setLineDash([3, 5]);
    for (const [b, a] of hop2) { ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    ctx.setLineDash([]);
    // Nodes
    ctx.font = '500 10px "JetBrains Mono", monospace';
    for (const n of nodes) {
      const lit = set1.has(n), lit2 = hop2.has(n);
      ctx.globalAlpha = lit ? 1 : lit2 ? 0.85 : 0.45 + n.heat * 0.5;
      ctx.fillStyle = lit || lit2 || n.heat > 0.3 ? colors.accent : colors.fg;
      ctx.beginPath(); ctx.arc(n.x, n.y, lit ? 3.6 : lit2 ? 2.6 : n.r, 0, Math.PI * 2); ctx.fill();
      if (lit) { ctx.globalAlpha = 0.35; ctx.strokeStyle = colors.accent; ctx.beginPath(); ctx.arc(n.x, n.y, 9, 0, Math.PI * 2); ctx.stroke(); }
      if (n.label) {
        ctx.globalAlpha = lit || lit2 ? 1 : 0.42;
        ctx.fillStyle = lit || lit2 ? colors.fg : colors.muted;
        ctx.fillText((lit ? '● ' : '') + n.label.toUpperCase(), n.x + 8, n.y - 7);
      }
    }
    // Packets travelling query -> hop1 -> hop2
    ctx.fillStyle = colors.accent;
    packets = packets.filter(p => {
      const from = point(p.path[p.seg]), to = p.path[p.seg + 1];
      if (!to) return false;
      p.t += 0.035;
      if (p.t >= 1) { p.seg++; p.t = 0; return !!p.path[p.seg + 1]; }
      const x = from.x + (to.x - from.x) * p.t, y = from.y + (to.y - from.y) * p.t;
      ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      return true;
    });
    // Ripples
    ctx.strokeStyle = colors.accent;
    for (const rp of ripples) { ctx.globalAlpha = rp.a * 0.8; ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); }
    // Query node: crosshair + rotating dashed ring
    ctx.globalAlpha = 1; ctx.strokeStyle = colors.accent;
    ctx.beginPath(); ctx.arc(query.x, query.y, 4, 0, Math.PI * 2); ctx.fillStyle = colors.accent; ctx.fill();
    ctx.save(); ctx.translate(query.x, query.y); ctx.rotate(t * 0.0008);
    ctx.setLineDash([4, 6]); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.9; ctx.fillStyle = colors.fg;
    if (caption) ctx.fillText(`QUERY · ${hop1.length} HOP-1 · ${hop2.size} HOP-2`, query.x + 22, query.y + 26);
    ctx.globalAlpha = 1;
    if (running && t - lastSpawn > 210) { spawnPacket(hop1, hop2); lastSpawn = t; }
  }

  function loop(t) { step(t); draw(t); raf = requestAnimationFrame(loop); }
  function start() { if (running || reduced) return; running = true; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  const host = canvas.parentElement;
  const onMove = e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = e.pointerType === 'mouse'; };
  const onLeave = () => { pointer.active = false; };
  const onDown = e => {
    const r = canvas.getBoundingClientRect();
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0, a: 1 });
    const { hop1, hop2 } = retrieve();
    for (let i = 0; i < 6; i++) spawnPacket(hop1, hop2);
  };
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('pointerdown', onDown);
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()));
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);
  const mo = new MutationObserver(() => { colors = readColors(); if (!running) draw(performance.now()); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize();

  return () => {
    stop(); ro.disconnect(); io.disconnect(); mo.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); host.removeEventListener('pointerdown', onDown);
  };
}
