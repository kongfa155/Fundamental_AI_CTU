// Port từ submission.py (CS221): UCS, A* (qua reduction), 2 heuristic, bài toán có waypoint.
// State = { loc, mem }. mem = bitmask các waypoint tag đã đi qua.

class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(p, v) {
    const a = this.a; a.push([p, v]);
    let i = a.length - 1;
    while (i > 0) {
      const j = (i - 1) >> 1;
      if (a[j][0] <= a[i][0]) break;
      [a[i], a[j]] = [a[j], a[i]]; i = j;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}

const key = (s) => `${s.loc}|${s.mem}`;

export function haversine(R, a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function makeProblem(g, startLoc, endSet, waypointTags = []) {
  const wt = [...waypointTags].sort();
  const full = (1 << wt.length) - 1;
  const mask = (loc, m = 0) => {
    const tags = g.nodes[loc].tags;
    wt.forEach((t, i) => { if (tags.includes(t)) m |= 1 << i; });
    return m;
  };
  return {
    start: () => ({ loc: startLoc, mem: mask(startLoc) }),
    isEnd: (s) => s.mem === full && endSet.has(s.loc),
    next: (s) => Object.entries(g.edges[s.loc] || {}).map(([n, d]) => [n, { loc: n, mem: mask(n, s.mem) }, d]),
  };
}

export function ucs(problem) {
  const start = problem.start(), sk = key(start);
  const best = new Map([[sk, 0]]), back = new Map(), done = new Set(), heap = new MinHeap();
  heap.push(0, start);
  let explored = 0;
  while (heap.size) {
    const [p, s] = heap.pop(), k = key(s);
    if (done.has(k)) continue;
    done.add(k); explored++;
    if (problem.isEnd(s)) {
      const path = [s.loc]; let c = k;
      while (c !== sk) { const b = back.get(c); c = b.pk; path.push(b.ploc); }
      return { path: path.reverse(), explored };
    }
    for (const [, ns, cost] of problem.next(s)) {
      const nk = key(ns), np = p + cost;
      if (!best.has(nk) || np < best.get(nk)) {
        best.set(nk, np); back.set(nk, { pk: k, ploc: s.loc }); heap.push(np, ns);
      }
    }
  }
  return { path: null, explored };
}

// Problem 4a: cost'(s,a) = cost + h(s') - h(s), rồi chạy UCS.
export function aStar(problem, h) {
  return ucs({
    start: problem.start,
    isEnd: problem.isEnd,
    next: (s) => {
      const hs = h(s);
      return problem.next(s).map(([a, n, c]) => [a, n, Math.max(0, c + h(n) - hs)]);
    },
  });
}

// Problem 4b: khoảng cách đường chim bay tới điểm đích gần nhất.
export function straightLine(g, endSet) {
  const ends = [...endSet].map((i) => g.nodes[i]), cache = new Map();
  return (s) => {
    let v = cache.get(s.loc);
    if (v === undefined) {
      const n = g.nodes[s.loc]; v = Infinity;
      for (const e of ends) v = Math.min(v, haversine(g.radius, n, e));
      cache.set(s.loc, v);
    }
    return v;
  };
}

// Problem 4c: UCS ngược từ tập đích (bỏ qua waypoint) cho khoảng cách thật.
export function noWaypoints(g, endSet) {
  const dist = new Map(), heap = new MinHeap(), done = new Set();
  for (const e of endSet) { dist.set(e, 0); heap.push(0, e); }
  while (heap.size) {
    const [d, u] = heap.pop();
    if (done.has(u)) continue;
    done.add(u);
    for (const [v, w] of Object.entries(g.edges[u] || {})) {
      if (!dist.has(v) || d + w < dist.get(v)) { dist.set(v, d + w); heap.push(d + w, v); }
    }
  }
  return (s) => dist.get(s.loc) ?? 0;
}

export function pathCost(g, path) {
  let c = 0;
  for (let i = 0; i + 1 < path.length; i++) c += g.edges[path[i]][path[i + 1]];
  return c;
}
