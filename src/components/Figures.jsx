import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const G = '#16a34a', R = '#dc2626', B = '#2563eb', P = '#7928ca', A = '#d97706';

function Fig({ children, caption, viewBox = '0 0 360 200', maxWidth }) {
  const [zoomed, setZoomed] = useState(false);

  const openZoom = () => setZoomed(true);
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openZoom();
    }
  };

  return (
    <>
      <figure
        className="figure zoomable"
        role="button"
        tabIndex={0}
        onClick={openZoom}
        onKeyDown={onKeyDown}
        title="Click to zoom"
      >
        <div className="figure-zoom-bar">
          <span className="zoom-pill">Zoom</span>
        </div>
        <svg
          viewBox={viewBox}
          role="img"
          style={maxWidth ? { maxWidth } : undefined}
        >
          {children}
        </svg>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      <ImageLightbox
        item={
          zoomed
            ? {
                title: caption || 'Diagram',
                caption,
                render: () => (
                  <svg viewBox={viewBox} role="img" className="lightbox-svg">
                    {children}
                  </svg>
                ),
              }
            : null
        }
        onClose={() => setZoomed(false)}
      />
    </>
  );
}

export function ImageLightbox({ item, onClose }) {
  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  return createPortal(
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-header">
          <h3>{item.title}</h3>
          <button type="button" className="lightbox-close" onClick={onClose}>
            Close (Esc)
          </button>
        </div>
        <div className="lightbox-body">
          <div className="lightbox-media">
            {item.render ? item.render() : <img src={item.src} alt={item.title} />}
          </div>
          {item.caption && <p className="visual-card-caption lightbox-caption">{item.caption}</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function VisualCard({ src, title, caption, onZoom }) {
  return (
    <div
      className={`visual-card ${onZoom ? 'zoomable' : ''}`}
      onClick={onZoom ? () => onZoom({ src, title, caption }) : undefined}
      role={onZoom ? 'button' : undefined}
      tabIndex={onZoom ? 0 : undefined}
      onKeyDown={onZoom ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onZoom({ src, title, caption }); } } : undefined}
    >
      <div className="visual-card-title">
        <span>{title}</span>
        {onZoom && <span className="zoom-pill">Zoom</span>}
      </div>
      <img src={src} alt={title} loading="lazy" />
      {caption && <p className="visual-card-caption">{caption}</p>}
    </div>
  );
}

/* ==========================================================================
   Project 1: Fall Detection Pipeline Diagram
   ========================================================================== */

export function FigYoloPipeline() {
  const step = (x, title, sub1, sub2, accent) => (
    <g key={title}>
      <rect x={x} y="24" width="152" height="114" rx="12" fill="#fff" stroke={accent} strokeWidth="2.2" />
      <rect x={x} y="24" width="152" height="28" rx="10" fill={accent} />
      <text x={x + 76} y="43" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">{title}</text>
      <text x={x + 76} y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">{sub1}</text>
      <text x={x + 76} y="97" textAnchor="middle" fontSize="10" fill="#475569">{sub2}</text>
      <text x={x + 76} y="118" textAnchor="middle" fontSize="9.5" fill="#64748b">
        {x < 100 ? 'Roboflow v3 (5x Aug)' : x < 300 ? '640x640 • Single Pass' : x < 500 ? 'Max F1 @ IoU 0.50' : '450 Test Images'}
      </text>
    </g>
  );
  return (
    <Fig
      viewBox="0 0 720 165"
      maxWidth="100%"
      caption="Figure 1. End-to-end Fall Detection pipeline: Dataset v3 → 7 object detectors → NMS & F1 threshold calibration → Evaluation."
    >
      <defs>
        <marker id="arr1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill="#64748b" />
        </marker>
      </defs>
      {step(10, '1. Dataset (v3)', '15,740 Train Images', '1 Class: Fall-Detected', B)}
      <line x1="164" y1="81" x2="188" y2="81" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr1)" />
      {step(192, '2. Detectors (x7)', '6 YOLO + RT-DETR-L', 'Backbone → Neck → Head', P)}
      <line x1="346" y1="81" x2="370" y2="81" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr1)" />
      {step(374, '3. NMS & Calibration', 'Conf + IoU Filtering', 'Val-tuned F1 Threshold', A)}
      <line x1="528" y1="81" x2="552" y2="81" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr1)" />
      {step(556, '4. Prediction & Eval', 'Bounding Box + Score', 'mAP@50, Prec, Rec, F1', G)}
    </Fig>
  );
}

/* ==========================================================================
   Project 2: Route Planning Diagrams
   ========================================================================== */

export function FigGraphModel() {
  return (
    <Fig
      viewBox="0 0 720 185"
      maxWidth="100%"
      caption="Figure 1. CityMap weighted graph model: Locations (nodes with GPS & tags) connected by road segments (edges weighted in meters)."
    >
      <defs>
        <marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={B} />
        </marker>
      </defs>
      <rect x="14" y="18" width="250" height="148" rx="12" fill="#eff6ff" stroke={B} strokeWidth="2" />
      <text x="139" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">Node (Location)</text>
      <text x="30" y="68" fontSize="11" fontWeight="700" fill="#0f172a">• Unique ID:</text>
      <text x="115" y="68" fontSize="11" fill="#334155">6608996258</text>
      <text x="30" y="92" fontSize="11" fontWeight="700" fill="#0f172a">• GPS:</text>
      <text x="80" y="92" fontSize="11" fill="#334155">(37.42998, -122.17551)</text>
      <text x="30" y="116" fontSize="11" fontWeight="700" fill="#0f172a">• Tags:</text>
      <rect x="30" y="126" width="100" height="22" rx="6" fill="#f59e0b" />
      <text x="80" y="141" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">amenity=food</text>
      <rect x="138" y="126" width="112" height="22" rx="6" fill="#ec4899" />
      <text x="194" y="141" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">landmark=gates</text>

      <rect x="300" y="18" width="406" height="148" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <text x="503" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">Edge (Road Connection) &amp; Cost</text>
      <circle cx="368" cy="108" r="24" fill={G} />
      <text x="368" y="113" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">A</text>
      <circle cx="638" cy="108" r="24" fill={R} />
      <text x="638" y="113" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">B</text>
      <line x1="395" y1="108" x2="610" y2="108" stroke={B} strokeWidth="4" markerEnd="url(#arr2)" />
      <rect x="444" y="72" width="118" height="24" rx="6" fill="#dbeafe" />
      <text x="503" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">distance = d meters</text>
      <text x="503" y="142" textAnchor="middle" fontSize="10.5" fill="#475569">Non-negative edge cost • Bidirectional road links</text>
    </Fig>
  );
}

export function FigGridCity() {
  const dots = [];
  for (let gx = 0; gx < 5; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      dots.push(<circle key={`${gx}-${gy}`} cx={60 + gx * 65} cy={155 - gy * 38} r="4.5" fill="#94a3b8" />);
    }
  }
  return (
    <Fig
      viewBox="0 0 380 205"
      maxWidth="460px"
      caption="Figure 2. Problem 1 (Grid City): Moving North n steps before East m steps achieves the unique minimum cost n + m(m+1)/2."
    >
      <line x1="60" y1="155" x2="345" y2="155" stroke="#475569" strokeWidth="2" />
      <line x1="60" y1="155" x2="60" y2="20" stroke="#475569" strokeWidth="2" />
      {dots}
      <polyline points="60,155 60,41 255,41" fill="none" stroke={B} strokeWidth="4.5" strokeLinejoin="round" />
      <circle cx="60" cy="155" r="9" fill={G} />
      <circle cx="255" cy="41" r="9" fill={R} />
      <text x="72" y="178" fontSize="12" fontWeight="700" fill="#0f172a">(0, 0) Start</text>
      <text x="270" y="45" fontSize="12" fontWeight="700" fill="#0f172a">(m, n) Goal</text>
      <text x="72" y="98" fontSize="11.5" fontWeight="700" fill={B}>n steps North (cost 1 each)</text>
      <text x="158" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={B}>m steps East (cost 1..m)</text>
      <text x="320" y="178" fontSize="11" fill="#475569">x (East)</text>
      <text x="68" y="24" fontSize="11" fill="#475569">y (North)</text>
    </Fig>
  );
}

export function FigUCS() {
  return (
    <Fig caption="Figure 3. UCS expands uniformly in all directions in order of increasing cost from the start node.">
      {[40, 80, 120, 160].map((r) => (
        <circle key={r} cx="60" cy="100" r={r} fill={B} fillOpacity="0.06" stroke={B} strokeDasharray="4 4" />
      ))}
      <circle cx="60" cy="100" r="8" fill={G} />
      <circle cx="300" cy="100" r="8" fill={R} />
      <text x="60" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill={G}>Start</text>
      <text x="300" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill={R}>Goal</text>
    </Fig>
  );
}

export function FigAStar() {
  return (
    <Fig caption="Figure 4. A* uses a heuristic to focus expansion within a narrow region toward the goal.">
      <ellipse cx="180" cy="100" rx="140" ry="48" fill={B} fillOpacity="0.1" stroke={B} strokeDasharray="4 4" />
      <line x1="60" y1="100" x2="300" y2="100" stroke={B} strokeWidth="3" />
      <circle cx="60" cy="100" r="8" fill={G} />
      <circle cx="300" cy="100" r="8" fill={R} />
      <text x="60" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill={G}>Start</text>
      <text x="300" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill={R}>Goal</text>
    </Fig>
  );
}

export function FigWaypoints() {
  const box = (x, label) => (
    <g key={x}>
      <rect x={x} y="75" width="90" height="40" rx="8" fill="#fff" stroke={B} strokeWidth="2" />
      <text x={x + 45} y="100" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">{label}</text>
    </g>
  );
  return (
    <Fig caption="Figure 5. With waypoints, state = (location, visited tag bitmask): at most n × 2^k states instead of full path history.">
      {box(15, 'A, 00')}{box(135, 'B, 01')}{box(255, 'C, 11')}
      <line x1="105" y1="95" x2="135" y2="95" stroke={B} strokeWidth="2" markerEnd="url(#ar)" />
      <line x1="225" y1="95" x2="255" y2="95" stroke={B} strokeWidth="2" markerEnd="url(#ar)" />
      <defs>
        <marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={B} />
        </marker>
      </defs>
      <text x="180" y="148" textAnchor="middle" fontSize="11.5" fill="#475569">B satisfies waypoint tag 1 → bit 0 becomes 1</text>
    </Fig>
  );
}

/* ==========================================================================
   Project 3: CS221 Logic Diagrams
   ========================================================================== */

export function FigLogicPipeline() {
  const node = (x, title, sub, color) => (
    <g key={title}>
      <rect x={x} y="20" width="154" height="92" rx="12" fill="#fff" stroke={color} strokeWidth="2.2" />
      <rect x={x} y="20" width="154" height="26" rx="10" fill={color} />
      <text x={x + 77} y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{title}</text>
      <text x={x + 77} y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">{sub}</text>
      <text x={x + 77} y="91" textAnchor="middle" fontSize="9.8" fill="#475569">
        {x < 100 ? 'English / Rules' : x < 300 ? 'Prop / FOL / Grammar' : x < 500 ? 'kb.tell(formulas)' : 'kb.ask(query)'}
      </text>
    </g>
  );
  return (
    <Fig
      viewBox="0 0 720 135"
      maxWidth="100%"
      caption="Figure 1. CS221 Logic workflow: Natural language statements are encoded as formal logic, loaded into a Knowledge Base, and queried via automated inference."
    >
      <defs>
        <marker id="arr3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill="#64748b" />
        </marker>
      </defs>
      {node(10, '1. Natural Language', 'Sentences & Facts', B)}
      <line x1="166" y1="66" x2="188" y2="66" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr3)" />
      {node(192, '2. Logic Encoding', 'Atoms, ∀, ∃, Implies', P)}
      <line x1="348" y1="66" x2="370" y2="66" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr3)" />
      {node(374, '3. Knowledge Base', 'Constraints & Axioms', A)}
      <line x1="530" y1="66" x2="552" y2="66" stroke="#64748b" strokeWidth="2.2" markerEnd="url(#arr3)" />
      {node(556, '4. Inference Engine', 'Model Check / Answer', G)}
    </Fig>
  );
}

export function FigLiarPuzzle() {
  const card = (x, name, quote, truth, crash) => {
    const stroke = truth ? G : crash ? R : '#cbd5e1';
    const bg = truth ? '#f0fdf4' : crash ? '#fef2f2' : '#fff';
    return (
      <g key={name}>
        <rect x={x} y="16" width="160" height="122" rx="12" fill={bg} stroke={stroke} strokeWidth="2.2" />
        <text x={x + 80} y="40" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{name}</text>
        <text x={x + 80} y="62" textAnchor="middle" fontSize="10" fill="#475569">{quote}</text>
        <rect x={x + 16} y="78" width="128" height="22" rx="6" fill={truth ? '#dcfce7' : '#fee2e2'} />
        <text x={x + 80} y="93" textAnchor="middle" fontSize="10" fontWeight="700" fill={truth ? '#166534' : '#991b1b'}>
          {truth ? 'TellTruth = True' : 'TellTruth = False'}
        </text>
        <rect x={x + 16} y="106" width="128" height="22" rx="6" fill={crash ? '#dc2626' : '#f1f5f9'} />
        <text x={x + 80} y="121" textAnchor="middle" fontSize="10" fontWeight="700" fill={crash ? '#fff' : '#475569'}>
          {crash ? 'CrashedServer = True' : 'CrashedServer = False'}
        </text>
      </g>
    );
  };
  return (
    <Fig
      viewBox="0 0 700 155"
      maxWidth="100%"
      caption="Figure 2. Problem 3 deduction graph: Exactly one truth-teller (Susan) and one culprit (Mark) satisfy all 6 FOL formulas."
    >
      {card(12, 'Mark', '"Wasn\'t me!"', false, true)}
      {card(184, 'John', '"It was Nicole!"', false, false)}
      {card(356, 'Nicole', '"Not me, Susan!"', false, false)}
      {card(528, 'Susan', '"Nicole\'s a liar."', true, false)}
    </Fig>
  );
}

export function FigIntSuccessors() {
  return (
    <Fig
      viewBox="0 0 680 140"
      maxWidth="100%"
      caption="Figure 3. Problem 4 theorem structure: Successor steps alternate parity and transitivity of Larger guarantees an even number > x."
    >
      <defs>
        <marker id="arr4" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={B} />
        </marker>
      </defs>
      <rect x="16" y="34" width="150" height="68" rx="12" fill="#eff6ff" stroke={B} strokeWidth="2" />
      <text x="91" y="62" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">x (e.g., Even)</text>
      <text x="91" y="84" textAnchor="middle" fontSize="10.5" fill="#475569">Odd(x) ↔ ¬Even(x)</text>

      <line x1="168" y1="68" x2="258" y2="68" stroke={B} strokeWidth="2.4" markerEnd="url(#arr4)" />
      <text x="213" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={B}>Successor(x, y)</text>
      <text x="213" y="84" textAnchor="middle" fontSize="9.5" fill="#475569">Larger(y, x)</text>

      <rect x="262" y="34" width="150" height="68" rx="12" fill="#fef3c7" stroke={A} strokeWidth="2" />
      <text x="337" y="62" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#92400e">y (Odd, y ≠ x)</text>
      <text x="337" y="84" textAnchor="middle" fontSize="10.5" fill="#475569">Even(x) → Odd(y)</text>

      <line x1="414" y1="68" x2="504" y2="68" stroke={B} strokeWidth="2.4" markerEnd="url(#arr4)" />
      <text x="459" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={B}>Successor(y, z)</text>
      <text x="459" y="84" textAnchor="middle" fontSize="9.5" fill="#475569">Larger(z, y)</text>

      <rect x="508" y="34" width="156" height="68" rx="12" fill="#f0fdf4" stroke={G} strokeWidth="2.2" />
      <text x="586" y="62" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#166534">z (Even, z &gt; x)</text>
      <text x="586" y="84" textAnchor="middle" fontSize="10.5" fill="#166534">Transitive: Larger(z, x)</text>
    </Fig>
  );
}

export function FigQuantifierScope() {
  return (
    <Fig
      viewBox="0 0 680 155"
      maxWidth="100%"
      caption="Figure 4. Problem 5 quantifier scoping: Rule 1 allows each person a different cat (∀x ∃y), whereas Rule 2 requires one cat liked by everyone (∃x ∀y)."
    >
      <rect x="14" y="14" width="318" height="126" rx="12" fill="#eff6ff" stroke={B} strokeWidth="2" />
      <text x="173" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3a8a">Rule 1: ∀x (Person(x) → ∃y Cat(y) ∧ Likes(x,y))</text>
      <circle cx="80" cy="70" r="14" fill={B} /><text x="80" y="74" textAnchor="middle" fontSize="10" fill="#fff">P1</text>
      <circle cx="80" cy="112" r="14" fill={B} /><text x="80" y="116" textAnchor="middle" fontSize="10" fill="#fff">P2</text>
      <rect x="230" y="56" width="54" height="26" rx="7" fill={G} /><text x="257" y="73" textAnchor="middle" fontSize="10" fill="#fff">Cat 1</text>
      <rect x="230" y="98" width="54" height="26" rx="7" fill={G} /><text x="257" y="115" textAnchor="middle" fontSize="10" fill="#fff">Cat 2</text>
      <line x1="94" y1="70" x2="228" y2="70" stroke="#334155" strokeWidth="2" />
      <line x1="94" y1="112" x2="228" y2="112" stroke="#334155" strokeWidth="2" />

      <rect x="348" y="14" width="318" height="126" rx="12" fill="#f5f3ff" stroke={P} strokeWidth="2" />
      <text x="507" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#581c87">Rule 2: ∃x (Cat(x) ∧ ∀y (Person(y) → Likes(y,x)))</text>
      <circle cx="414" cy="70" r="14" fill={P} /><text x="414" y="74" textAnchor="middle" fontSize="10" fill="#fff">P1</text>
      <circle cx="414" cy="112" r="14" fill={P} /><text x="414" y="116" textAnchor="middle" fontSize="10" fill="#fff">P2</text>
      <rect x="556" y="77" width="66" height="28" rx="7" fill={G} /><text x="589" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">Cat ★</text>
      <line x1="428" y1="70" x2="554" y2="88" stroke="#334155" strokeWidth="2" />
      <line x1="428" y1="112" x2="554" y2="94" stroke="#334155" strokeWidth="2" />
    </Fig>
  );
}

export function FigSoundComplete() {
  return (
    <Fig
      viewBox="0 0 680 165"
      maxWidth="100%"
      caption="Figure 5. Problem 7: System A (Sound, Incomplete) avoids false positives; System B (Complete, Unsound) captures all truths for an external verifier."
    >
      <rect x="14" y="14" width="316" height="136" rx="12" fill="#f0fdf4" stroke={G} strokeWidth="2" />
      <text x="172" y="36" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">System A: Sound ⊆ True (Safety-Critical)</text>
      <ellipse cx="172" cy="92" rx="120" ry="44" fill="#dcfce7" stroke={G} strokeWidth="1.8" />
      <text x="242" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#166534">True (KB ⊨ f)</text>
      <ellipse cx="132" cy="92" rx="64" ry="28" fill="#16a34a" fillOpacity="0.25" stroke={G} strokeWidth="2" />
      <text x="132" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">Provable (⊢)</text>

      <rect x="350" y="14" width="316" height="136" rx="12" fill="#eff6ff" stroke={B} strokeWidth="2" />
      <text x="508" y="36" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3a8a">System B: Complete ⊇ True (Human Verifier)</text>
      <ellipse cx="508" cy="92" rx="120" ry="44" fill="#dbeafe" stroke={B} strokeWidth="1.8" />
      <text x="585" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">Provable (⊢)</text>
      <ellipse cx="472" cy="92" rx="64" ry="28" fill="#2563eb" fillOpacity="0.25" stroke={B} strokeWidth="2" />
      <text x="472" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">True (KB ⊨ f)</text>
    </Fig>
  );
}
