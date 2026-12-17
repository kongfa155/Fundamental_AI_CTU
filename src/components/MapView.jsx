import { useEffect, useMemo, useRef, useState } from 'react';

function fitView(geo, w, h) {
  const bw = geo.maxx - geo.minx || 1, bh = geo.maxy - geo.miny || 1;
  const s = Math.min(w / bw, h / bh) * 0.95;
  return { s, tx: (w - bw * s) / 2 - geo.minx * s, ty: (h - bh * s) / 2 - geo.miny * s };
}

export default function MapView({ graph, start, ends, waypoints, landmarks, path, onPick }) {
  const wrap = useRef(null), canvas = useRef(null), drag = useRef(null);
  const [size, setSize] = useState({ w: 800, h: 520 });
  const [view, setView] = useState(null);

  const geo = useMemo(() => {
    const ids = Object.keys(graph.nodes), idx = {};
    const xs = new Float64Array(ids.length), ys = new Float64Array(ids.length);
    const k = Math.cos((graph.nodes[ids[0]].lat * Math.PI) / 180);
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    ids.forEach((id, i) => {
      const n = graph.nodes[id]; idx[id] = i;
      xs[i] = n.lon * k; ys[i] = -n.lat;
      minx = Math.min(minx, xs[i]); maxx = Math.max(maxx, xs[i]);
      miny = Math.min(miny, ys[i]); maxy = Math.max(maxy, ys[i]);
    });
    return { ids, idx, xs, ys, minx, maxx, miny, maxy };
  }, [graph]);

  useEffect(() => {
    const el = wrap.current;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      setSize({ w, h });
      setView((v) => v || fitView(geo, w, h));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [geo]);

  useEffect(() => {
    const c = canvas.current;
    const onWheel = (e) => {
      e.preventDefault();
      const r = c.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      const z = Math.exp(-e.deltaY * 0.0015);
      setView((v) => v && { s: v.s * z, tx: mx - (mx - v.tx) * z, ty: my - (my - v.ty) * z });
    };
    c.addEventListener('wheel', onWheel, { passive: false });
    return () => c.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    if (!view) return;
    const c = canvas.current, dpr = window.devicePixelRatio || 1;
    c.width = size.w * dpr; c.height = size.h * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X = (id) => geo.xs[geo.idx[id]] * view.s + view.tx;
    const Y = (id) => geo.ys[geo.idx[id]] * view.s + view.ty;

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#93b4f5'; ctx.lineWidth = 0.85; ctx.beginPath();
    for (const a in graph.edges) for (const b in graph.edges[a]) { ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); }
    ctx.stroke();

    const dot = (id, color, radius = 7, stroke = '#fff', lineW = 2) => {
      ctx.beginPath(); ctx.arc(X(id), Y(id), radius, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = lineW; ctx.strokeStyle = stroke; ctx.stroke();
    };
    (landmarks || []).forEach((lm) => {
      const id = typeof lm === 'string' ? lm : lm.id;
      dot(id, '#4f46e5', 3.6, '#ffffff', 1.2);
    });

    if (path && path.length > 1) {
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 4; ctx.beginPath();
      path.forEach((id, i) => (i ? ctx.lineTo(X(id), Y(id)) : ctx.moveTo(X(id), Y(id))));
      ctx.stroke();
    }
    const pathSet = new Set(path || []);
    (waypoints || []).forEach((wp) => {
      const id = typeof wp === 'string' ? wp : wp.id;
      const color = typeof wp === 'string' ? '#f59e0b' : wp.color;
      const onPath = pathSet.has(id);
      dot(id, color, onPath ? 8.5 : 6, onPath ? '#0f172a' : '#fff');
    });
    (ends || []).forEach((id) => dot(id, '#dc2626'));
    if (start) dot(start, '#16a34a');
  }, [geo, graph, size, view, start, ends, waypoints, landmarks, path]);

  const pick = (e) => {
    const r = canvas.current.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = -1, bd = 30 * 30;
    for (let i = 0; i < geo.ids.length; i++) {
      const dx = geo.xs[i] * view.s + view.tx - mx, dy = geo.ys[i] * view.s + view.ty - my;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    if (best >= 0) onPick(geo.ids[best]);
  };

  return (
    <div className="map-wrap" ref={wrap}>
      <canvas
        ref={canvas}
        onMouseDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false, tx: view.tx, ty: view.ty }; }}
        onMouseMove={(e) => {
          const d = drag.current; if (!d) return;
          const dx = e.clientX - d.x, dy = e.clientY - d.y;
          if (Math.hypot(dx, dy) > 4) d.moved = true;
          if (d.moved) setView((v) => ({ ...v, tx: d.tx + dx, ty: d.ty + dy }));
        }}
        onMouseUp={(e) => { if (drag.current && !drag.current.moved) pick(e); drag.current = null; }}
        onMouseLeave={() => { drag.current = null; }}
      />
    </div>
  );
}
