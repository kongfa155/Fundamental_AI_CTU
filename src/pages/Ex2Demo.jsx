import { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView.jsx';
import SpatialNav from '../components/SpatialNav.jsx';
import { loadGraph, tagLabel, tagColor } from '../lib/graph.js';
import { makeProblem, ucs, aStar, straightLine, noWaypoints, pathCost } from '../lib/search.js';

const ALGOS = [
  { id: 'ucs', label: 'UCS (Dijkstra)' },
  { id: 'astar-line', label: 'A* – StraightLine Heuristic' },
  { id: 'astar-rev', label: 'A* – NoWaypoints Heuristic' },
];

export default function Ex2Demo() {
  const [graph, setGraph] = useState(null);
  const [loadErr, setLoadErr] = useState('');
  const [mode, setMode] = useState('start');
  const [start, setStart] = useState('');
  const [endNode, setEndNode] = useState('');
  const [endTag, setEndTag] = useState('');
  const [wpTags, setWpTags] = useState([]);
  const [wpOpen, setWpOpen] = useState(false);
  const [algo, setAlgo] = useState('ucs');
  const [rows, setRows] = useState([]);
  const [path, setPath] = useState(null);
  const [msg, setMsg] = useState('');
  const wpDropRef = useRef(null);

  useEffect(() => {
    loadGraph().then(setGraph).catch((e) => setLoadErr(e.message));
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (wpDropRef.current && !wpDropRef.current.contains(e.target)) {
        setWpOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const { tagIndex, taggedNodes } = useMemo(() => {
    const index = {};
    const nodes = [];
    if (graph) {
      const labelCounts = {};
      const entries = Object.entries(graph.nodes)
        .map(([id, n]) => ({
          id,
          tags: (n.tags || []).filter((t) => t.startsWith('landmark=') || t.startsWith('amenity=')),
        }))
        .filter((item) => item.tags.length > 0);

      for (const item of entries) {
        for (const t of item.tags) {
          (index[t] ||= []).push(item.id);
        }
      }

      entries.sort((a, b) => {
        const la = tagLabel(a.tags[0]);
        const lb = tagLabel(b.tags[0]);
        return la.localeCompare(lb) || Number(a.id) - Number(b.id);
      });

      for (const item of entries) {
        const primary = tagLabel(item.tags[0]);
        const totalForTag = index[item.tags[0]]?.length || 1;
        labelCounts[primary] = (labelCounts[primary] || 0) + 1;
        const label =
          totalForTag > 1
            ? `${primary} #${labelCounts[primary]} (Node #${item.id})`
            : `${primary} (Node #${item.id})`;
        nodes.push({ id: item.id, label, tags: item.tags });
      }
    }
    return { tagIndex: index, taggedNodes: nodes };
  }, [graph]);

  const tags = Object.keys(tagIndex).sort();
  const taggedIdSet = useMemo(() => new Set(taggedNodes.map((n) => n.id)), [taggedNodes]);
  const ends = endTag ? tagIndex[endTag] || [] : endNode ? [endNode] : [];

  const waypointNodes = useMemo(() => {
    const byId = new Map();
    for (const t of wpTags) {
      const color = tagColor(t);
      for (const id of tagIndex[t] || []) {
        if (!byId.has(id)) {
          byId.set(id, { id, tag: t, color });
        }
      }
    }
    return [...byId.values()];
  }, [wpTags, tagIndex]);

  const toggleWpTag = (tag) => {
    setWpTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
    setPath(null);
    setMsg('');
  };

  const onPick = (id) => {
    if (mode === 'start') {
      setStart(id);
      setMode('end');
    } else {
      setEndNode(id);
      setEndTag('');
    }
    setPath(null);
    setMsg('');
  };

  const endSelectValue = endTag ? `tag:${endTag}` : endNode ? `node:${endNode}` : '';

  const onEndSelectChange = (val) => {
    if (!val) {
      setEndTag('');
      setEndNode('');
    } else if (val.startsWith('tag:')) {
      setEndTag(val.slice(4));
      setEndNode('');
    } else if (val.startsWith('node:')) {
      setEndNode(val.slice(5));
      setEndTag('');
    }
    setPath(null);
    setMsg('');
  };

  const run = () => {
    if (!start) return setMsg('Please select a start location (from the list or by clicking the map).');
    if (!ends.length) return setMsg('Please select a destination (by tag, location, or clicking the map).');
    setMsg('');
    const endSet = new Set(ends);
    const problem = makeProblem(graph, start, endSet, wpTags);
    const t0 = performance.now();
    let res;
    if (algo === 'ucs') {
      res = ucs(problem);
    } else {
      res = aStar(problem, algo === 'astar-line' ? straightLine(graph, endSet) : noWaypoints(graph, endSet));
    }
    const ms = performance.now() - t0;
    setPath(res.path);
    setRows((r) => [
      ...r,
      {
        id: r.length + 1,
        algo: ALGOS.find((a) => a.id === algo).label,
        waypointsText: wpTags.length ? wpTags.map(tagLabel).join(', ') : 'None',
        found: !!res.path,
        cost: res.path ? pathCost(graph, res.path) : null,
        steps: res.path ? res.path.length - 1 : null,
        explored: res.explored,
        ms,
      },
    ]);
  };

  if (loadErr) {
    return (
      <div className="report-page-container">
        <SpatialNav
          currentPath="/bai-tap-2/demo"
          leftTarget="/bai-tap-2"
          leftLabel="Back to Report 2"
          rightTarget={null}
          rightLabel=""
        />
        <main className="page">
          <p className="error">{loadErr}</p>
        </main>
      </div>
    );
  }

  if (!graph) {
    return (
      <div className="report-page-container">
        <SpatialNav
          currentPath="/bai-tap-2/demo"
          leftTarget="/bai-tap-2"
          leftLabel="Back to Report 2"
          rightTarget={null}
          rightLabel=""
        />
        <main className="page">
          <p className="muted">Loading map graph…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="report-page-container">
      {/* Spatial navigation: Press Key <- to return to Report 2 */}
      <SpatialNav
        currentPath="/bai-tap-2/demo"
        leftTarget="/bai-tap-2"
        leftLabel="Back to Report 2"
        rightTarget={null}
        rightLabel=""
      />

      <main className="page">
        <header className="page-header">
          <span className="page-topic-badge">INTERACTIVE DEMO &bull; PROJECT 2</span>
          <h1>Stanford Campus Route Planning &amp; Tagway Demo (A* / UCS)</h1>
          <p className="page-intro-lead">
            Running directly on the real CS221 Stanford OSM graph (<b>{Object.keys(graph.nodes).length.toLocaleString()}</b> nodes). Supports shortest-path and <b>Tagway</b> routing through intermediate landmarks/amenities.
          </p>
        </header>

        <div className="demo-grid">
          <aside className="panel">
            {/* Field 1: Start location dropdown */}
            <label className="field">
              <span>1. Start Location</span>
              <select
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  setPath(null);
                  setMsg('');
                }}
              >
                <option value="">-- Select start location (or click map) --</option>
                {start && !taggedIdSet.has(start) && (
                  <option value={start}>Node #{start} (selected on map)</option>
                )}
                {taggedNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Field 2: Waypoint tags multi-select (optional) */}
            <div className="field" ref={wpDropRef}>
              <span>2. Required Waypoints (Tagway — optional)</span>
              <div className="multi-drop">
                <button
                  type="button"
                  className={`multi-drop-trigger ${wpOpen ? 'open' : ''}`}
                  onClick={() => setWpOpen((o) => !o)}
                  aria-expanded={wpOpen}
                >
                  <span className="multi-drop-text">
                    {wpTags.length === 0
                      ? 'No waypoints (None)'
                      : `Selected ${wpTags.length} tag(s): ${wpTags.map(tagLabel).join(', ')}`}
                  </span>
                  <span className="multi-drop-caret">{wpOpen ? '▲' : '▼'}</span>
                </button>

                {wpOpen && (
                  <div className="multi-drop-menu" role="listbox" aria-multiselectable="true">
                    <button
                      type="button"
                      className="multi-drop-clear"
                      onClick={() => {
                        setWpTags([]);
                        setPath(null);
                      }}
                    >
                      Clear all (None)
                    </button>
                    {tags.map((t) => {
                      const checked = wpTags.includes(t);
                      const color = tagColor(t);
                      return (
                        <label
                          key={t}
                          className={`multi-drop-item ${checked ? 'checked' : ''}`}
                          style={checked ? { backgroundColor: `${color}14`, color: '#0f172a' } : undefined}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleWpTag(t)}
                          />
                          <i className="tag-dot-swatch" style={{ backgroundColor: color }} />
                          <span>{tagLabel(t)}</span>
                          <small>({tagIndex[t].length} pts)</small>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {wpTags.length > 0 && (
                <div className="wp-chip-row">
                  {wpTags.map((t) => {
                    const color = tagColor(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        className="wp-chip"
                        style={{ borderColor: color, backgroundColor: `${color}18`, color: '#0f172a' }}
                        onClick={() => toggleWpTag(t)}
                        title="Click to remove this tag"
                      >
                        <i className="tag-dot-swatch" style={{ backgroundColor: color }} />
                        {tagLabel(t)} ×
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Field 3: Destination dropdown */}
            <label className="field">
              <span>3. Destination</span>
              <select
                value={endSelectValue}
                onChange={(e) => onEndSelectChange(e.target.value)}
              >
                <option value="">-- Select destination (or click map) --</option>
                {endNode && !endTag && !taggedIdSet.has(endNode) && (
                  <option value={`node:${endNode}`}>Node #{endNode} (selected on map)</option>
                )}
                <optgroup label="By Tag (nearest matching node)">
                  {tags.map((t) => (
                    <option key={`tag:${t}`} value={`tag:${t}`}>
                      Tag: {tagLabel(t)} ({tagIndex[t].length} pts)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="By Specific Location">
                  {taggedNodes.map((n) => (
                    <option key={`node:${n.id}`} value={`node:${n.id}`}>
                      {n.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            {/* Field 4: Algorithm selector */}
            <label className="field">
              <span>4. Search Algorithm</span>
              <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
                {ALGOS.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>
            </label>

            <div className="field">
              <span>Quick Map Click Mode</span>
              <div className="seg">
                <button
                  type="button"
                  className={mode === 'start' ? 'on' : ''}
                  onClick={() => setMode('start')}
                >
                  <span className="dot green" /> Start
                </button>
                <button
                  type="button"
                  className={mode === 'end' ? 'on' : ''}
                  onClick={() => setMode('end')}
                >
                  <span className="dot red" /> Goal
                </button>
              </div>
            </div>

            <button className="btn btn-primary" onClick={run}>
              Find Optimal Route
            </button>
            {msg && <p className="error">{msg}</p>}
          </aside>

          <section className="panel map-panel">
            <MapView
              graph={graph}
              start={start || null}
              ends={ends}
              waypoints={waypointNodes}
              landmarks={taggedNodes}
              path={path}
              onPick={onPick}
            />
            <div className="map-legend">
              <span><i className="dot green" /> Start</span>
              <span><i className="dot red" /> Destination</span>
              <span><i className="dot" style={{ backgroundColor: '#4f46e5' }} /> Landmark / Amenity</span>
              <span><i className="legend-line" /> Optimal Route</span>
              {wpTags.map((t) => (
                <span key={t}>
                  <i className="dot" style={{ backgroundColor: tagColor(t) }} />
                  Visit: {tagLabel(t)}
                </span>
              ))}
            </div>
            <p className="hint" style={{ margin: '0 0.5rem 0.25rem' }}>
              Drag to pan the map, scroll to zoom in/out. Click any node on the map to select it.
            </p>
          </section>
        </div>

        <h2>Comparison Results</h2>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Algorithm</th>
              <th>Waypoints</th>
              <th>Cost (m)</th>
              <th>Steps</th>
              <th>States Explored</th>
              <th>Time (ms)</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  No runs yet. Click &quot;Find Optimal Route&quot; to test.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td><b>{r.algo}</b></td>
                <td>{r.waypointsText}</td>
                <td>{r.found ? `${r.cost.toFixed(1)} m` : 'No path found'}</td>
                <td>{r.steps ?? '—'}</td>
                <td>{r.explored}</td>
                <td>{r.ms.toFixed(1)} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > 0 && (
          <button className="btn ghost" onClick={() => { setRows([]); setPath(null); }}>
            Clear Results
          </button>
        )}

        <div className="cta spatial-cta">
          <Link className="btn btn-secondary" to="/bai-tap-2">
            ← Back to Report 2 (Key ←)
          </Link>
          <Link className="btn ghost" to="/">
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
