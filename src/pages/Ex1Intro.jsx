import { useState } from 'react';
import { Link } from 'react-router-dom';
import SpatialNav from '../components/SpatialNav.jsx';
import { VisualCard, ImageLightbox } from '../components/Figures.jsx';

const BASE = import.meta.env.BASE_URL;
const imgUrl = (name) => `${BASE}images/report/${name}`;

const DATASET_STATS = [
  ['Class / Label', '1 Class (Fall-Detected)'],
  ['Raw Dataset (v1)', '3,148 Train / 899 Val / 450 Test'],
  ['Augmented (v3, 5×)', '15,740 Train / 450 Test'],
  ['Input Resolution', '640 × 640 (Auto-Orient)'],
];

const AUG_CHIPS = [
  '5× per image',
  'Horizontal Flip',
  'Crop Zoom 0–20%',
  'Rotate ±12°',
  'Shear ±2°',
  'Grayscale 10%',
  'Hue / Sat / Bright / Exp ±20%',
  'Blur ≤ 0.75px',
  'Cutout 5 × 3%',
];

const BENCHMARK_RESULTS = [
  {
    id: 'yolov13n',
    name: 'YOLOv13n',
    badge: 'Best mAP',
    prec: 0.887,
    rec: 0.819,
    map50: 0.898,
    map5095: 0.604,
    params: '2.45 M',
    gflops: '6.2',
    time: '17,197 s',
    config: 'Batch 32 • 100 ep (logged 45) • lr0 0.01',
    note: 'Highest accuracy across all models (mAP@50 = 0.898, mAP@50-95 = 0.604, Precision = 0.887) with only 2.45M params.',
    plots: [
      { title: 'Learning Curves (Epoch 1–45)', src: 'yolov13n-curves.png', caption: 'Smooth convergence across box, cls, and dfl losses; validation mAP@50 approaches 0.90.' },
      { title: 'Precision–Recall Curve', src: 'yolov13n-pr.png', caption: 'Strong PR trade-off achieving 0.898 mAP@50 on the Fall-Detected class.' },
      { title: 'Confusion Matrix', src: 'yolov13n-cm.png', caption: 'High true-positive concentration on Fall-Detected.' },
      { title: 'F1–Confidence Curve', src: 'yolov13n-f1.png', caption: 'Broad plateau showing stable F1 across confidence thresholds.' },
    ],
  },
  {
    id: 'rtdetr',
    name: 'RT-DETR-L',
    badge: 'Transformer',
    prec: 0.851,
    rec: 0.853,
    map50: 0.880,
    map5095: 0.551,
    params: '31.99 M',
    gflops: '105.3',
    time: '21,869 s',
    config: 'Batch 8 • 30 ep • AdamW • lr0 0.0001 • Tesla T4',
    note: 'Balanced Precision (0.851) and Recall (0.853) using a Transformer decoder without NMS, at higher compute cost (105.3 GFLOPs).',
    plots: [
      { title: 'Learning Curves (Epoch 1–19)', src: 'rtdetr-curves-1.png', caption: 'GIoU, CLS, and L1 loss progression alongside validation mAP.' },
      { title: 'Resumed Training (Epoch 20–30)', src: 'rtdetr-curves-2.png', caption: 'Continued from last.pt on 898 validation images up to epoch 30.' },
    ],
  },
  {
    id: 'yolov12n',
    name: 'YOLOv12n',
    badge: 'Attention',
    prec: 0.826,
    rec: 0.837,
    map50: 0.868,
    map5095: 0.560,
    params: '2.57 M',
    gflops: '7.4',
    time: '14,053 s',
    config: 'Batch 32 • 100 ep (logged 60) • lr0 0.01',
    note: 'Validation mAP@50-95 peaked at 0.5873 at epoch 53; strong recall (0.837) with attention-augmented Nano backbone.',
    plots: [
      { title: 'Learning Curves (Epoch 1–60)', src: 'yolov12n-curves.png', caption: 'Validation mAP@50-95 peaks at 0.58731 (epoch 53).' },
      { title: 'Precision–Recall Curve', src: 'yolov12n-pr.png', caption: 'PR curve on validation/test evaluation.' },
      { title: 'Confusion Matrix (Raw Counts)', src: 'yolov12n-cm.png', caption: '434 true positives vs. 16 missed falls out of 450 test labels.' },
      { title: 'Confusion Matrix (Normalized)', src: 'yolov12n-cm-norm.png', caption: '0.96 normalized recall on Fall-Detected.' },
      { title: 'F1–Confidence Curve', src: 'yolov12n-f1.png', caption: 'F1 score profile across confidence thresholds.' },
    ],
  },
  {
    id: 'yolov11s',
    name: 'YOLOv11s',
    badge: 'Small',
    prec: 0.844,
    rec: 0.820,
    map50: 0.864,
    map5095: 0.572,
    params: '9.41 M',
    gflops: '21.4',
    time: '25,557 s',
    config: 'Batch 16 • 150 ep (logged 142) • lr0 0.01',
    note: 'Second-best mAP@50-95 (0.572); validation mAP@50-95 peaked at 0.5883 at epoch 72 before slight late-epoch decline.',
    plots: [
      { title: 'Learning Curves (Epoch 1–142)', src: 'yolov11s-curves.png', caption: 'mAP@50-95 peaks at 0.58831 (epoch 72) and settles at 0.56762 by epoch 142.' },
    ],
  },
  {
    id: 'yolov11n',
    name: 'YOLOv11n',
    badge: 'Nano',
    prec: 0.839,
    rec: 0.823,
    map50: 0.858,
    map5095: 0.555,
    params: '2.58 M',
    gflops: '6.4',
    time: '4,176 s',
    config: 'Batch 64 • 100 ep (logged 73–100) • Fall-Detection-4',
    note: 'Fast training profile (4,176 s); validation mAP@50-95 peaked at 0.5574 at epoch 76.',
    plots: [
      { title: 'Learning Curves (Epoch 73–100)', src: 'yolov11n-curves.png', caption: 'Resumed segment from epoch 73 to 100; peak mAP@50-95 = 0.55739 at epoch 76.' },
      { title: 'Precision–Recall Curve', src: 'yolov11n-pr.png', caption: 'Precision–Recall trade-off on evaluation.' },
      { title: 'Confusion Matrix', src: 'yolov11n-cm.png', caption: 'Fall-Detected vs. background confusion matrix.' },
      { title: 'F1–Confidence Curve', src: 'yolov11n-f1.png', caption: 'F1 score vs. confidence threshold.' },
    ],
  },
  {
    id: 'yolov8n',
    name: 'YOLOv8n',
    badge: 'Baseline',
    prec: 0.820,
    rec: 0.780,
    map50: 0.850,
    map5095: 0.525,
    params: '3.01 M',
    gflops: '8.1',
    time: '8,001 s',
    config: 'Batch 16 • 50 ep • lr0 0.01',
    note: 'Solid baseline meeting mAP@50 ≥ 0.800 (0.850); validation mAP@50-95 peaked at 0.5454 at epoch 41.',
    plots: [
      { title: 'Learning Curves (Epoch 1–50)', src: 'yolov8n-curves.png', caption: 'Val mAP@50-95 peaked at 0.54537 (epoch 41) and ended at 0.54127 (epoch 50).' },
      { title: 'Precision–Recall Curve', src: 'yolov8n-pr.png', caption: 'Baseline PR curve across confidence thresholds.' },
      { title: 'Confusion Matrix', src: 'yolov8n-cm.png', caption: 'Baseline classification breakdown.' },
      { title: 'F1–Confidence Curve', src: 'yolov8n-f1.png', caption: 'Optimal F1 operating region.' },
    ],
  },
  {
    id: 'yolov26n',
    name: 'YOLOv26n',
    badge: 'Frozen Backbone',
    prec: 0.806,
    rec: 0.855,
    map50: 0.848,
    map5095: 0.538,
    params: '2.39 M',
    gflops: '5.4',
    time: '971 s',
    config: 'Batch 32 • 100 ep (logged 96–100) • MuSGD • Freeze 11 layers',
    note: 'Lightest footprint (2.39M, 5.4 GFLOPs) and highest Recall (0.855; 0.98 normalized CM diagonal), with lower Precision (0.806).',
    plots: [
      { title: 'Learning Curves (Epoch 96–100)', src: 'yolov26n-curves.png', caption: 'Final 5 logged epochs; val mAP@50-95 reaches 0.55924 at epoch 99.' },
      { title: 'Precision–Recall Curve', src: 'yolov26n-pr.png', caption: 'Test Recall = 0.8556, Precision = 0.8069.' },
      { title: 'Confusion Matrix (Normalized)', src: 'yolov26n-cm.png', caption: '0.98 true-positive rate and 0.02 missed falls.' },
      { title: 'F1–Confidence Curve', src: 'yolov26n-f1.png', caption: 'All-classes F1 peaks at 0.83 at confidence 0.452.' },
    ],
  },
];

export default function Ex1Intro() {
  const [selectedId, setSelectedId] = useState('yolov13n');
  const [zoomItem, setZoomItem] = useState(null);

  const activeModel = BENCHMARK_RESULTS.find((m) => m.id === selectedId) || BENCHMARK_RESULTS[0];

  return (
    <div className="report-page-container">
      <SpatialNav
        currentPath="/bai-tap-1"
        leftTarget="/bai-tap-1/demo"
        leftLabel="Next: Demo 1"
        rightTarget="/"
        rightLabel="Back to Home"
      />

      <main className="page report-wide">
        <header className="page-header">
          <span className="page-topic-badge">PROJECT 1 &bull; COMPUTER VISION</span>
          <h1>Human Fall Detection: 7-Model Benchmark</h1>
          <p className="page-intro-lead">
            Visual summary of our training experiments across 6 YOLO variants and RT-DETR-L on the Roboflow Fall Detection dataset. Target thresholds: <code>mAP@50 ≥ 0.800</code>, <code>Precision ≥ 0.850</code>, <code>Recall ≥ 0.800</code>.
          </p>
        </header>

        {/* 1. Dataset & Augmentations (Visual-First) */}
        <section>
          <h2>1. Dataset &amp; Augmentation (Roboflow Fall Detection v3)</h2>
          <div className="stats">
            {DATASET_STATS.map(([k, v]) => (
              <div className="stat" key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>

          <div className="visual-grid-2">
            <VisualCard
              src={imgUrl('roboflow-dataset.png')}
              title="Roboflow Dataset Versions & Samples"
              caption="4 versions archived (v1 raw, v2 3x-fast, v3 5x-fast benchmark baseline, v4 3x-accurate). Click to inspect full resolution."
              onZoom={setZoomItem}
            />
            <div className="visual-card">
              <div className="visual-card-title">
                <span>Preprocessing &amp; 5× Augmentation</span>
                <span className="info-chip blue" style={{ margin: 0 }}>CC BY 4.0</span>
              </div>
              <p className="visual-card-caption">
                Images are auto-oriented, stretched to <code>640×640</code>, and expanded 5× per training sample for lighting, camera-angle, and occlusion robustness:
              </p>
              <div className="chip-row" style={{ margin: '0.25rem 0 0' }}>
                {AUG_CHIPS.map((c) => (
                  <span className="info-chip" key={c}>{c}</span>
                ))}
              </div>
              <div className="chip-row" style={{ marginTop: 'auto' }}>
                <span className="info-chip green">Val F1-max @ IoU 0.50</span>
                <span className="info-chip amber">Eval: 450 Test Images</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Visual Comparison & Benchmark Table */}
        <section>
          <h2>2. 7-Model Benchmark Comparison</h2>

          <div className="metric-bars-card">
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip blue">Bar 1: mAP@50</span>
              <span className="info-chip" style={{ background: '#fdf2f8', color: '#9d174d', borderColor: '#fbcfe8' }}>
                Bar 2: mAP@50-95
              </span>
            </div>
            {BENCHMARK_RESULTS.map((m) => (
              <div className="metric-bar-row" key={m.id}>
                <div className="metric-bar-label">
                  {m.name} <span className="hint">({m.params})</span>
                </div>
                <div className="metric-bar-tracks">
                  <div className="metric-bar-track" title={`mAP@50: ${m.map50.toFixed(3)}`}>
                    <div className="metric-bar-fill" style={{ width: `${m.map50 * 100}%` }} />
                  </div>
                  <div className="metric-bar-track" title={`mAP@50-95: ${m.map5095.toFixed(3)}`}>
                    <div className="metric-bar-fill secondary" style={{ width: `${m.map5095 * 100}%` }} />
                  </div>
                </div>
                <div className="metric-bar-values">
                  {m.map50.toFixed(3)} / {m.map5095.toFixed(3)}
                </div>
              </div>
            ))}
          </div>

          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Precision</th>
                  <th>Recall</th>
                  <th>mAP@50</th>
                  <th>mAP@50-95</th>
                  <th>Params</th>
                  <th>GFLOPs</th>
                  <th>Logged Time</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_RESULTS.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.name}</b></td>
                    <td>{r.prec.toFixed(3)}</td>
                    <td>{r.rec.toFixed(3)}</td>
                    <td><b>{r.map50.toFixed(3)}</b></td>
                    <td>{r.map5095.toFixed(3)}</td>
                    <td>{r.params}</td>
                    <td>{r.gflops}</td>
                    <td>{r.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Interactive Training Curves & Diagnostic Plots */}
        <section>
          <h2>3. Training Curves, PR, Confusion Matrix &amp; F1 Plots</h2>
          <p className="hint">
            Select a model below to view its recorded training plots from the experiment logs. Click any chart to zoom.
          </p>

          <div className="report-gallery-tabs" role="tablist" aria-label="Select model training plots">
            {BENCHMARK_RESULTS.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={m.id === activeModel.id}
                className={`report-tab-btn ${m.id === activeModel.id ? 'active' : ''}`}
                onClick={() => setSelectedId(m.id)}
              >
                <span>{m.name}</span>
                <span style={{ opacity: 0.85, fontSize: '0.8em' }}>({m.map50.toFixed(3)})</span>
              </button>
            ))}
          </div>

          <div className="visual-card" style={{ marginBottom: '1rem' }}>
            <div className="visual-card-title">
              <span>{activeModel.name} — {activeModel.badge}</span>
              <span className="info-chip blue" style={{ margin: 0 }}>{activeModel.config}</span>
            </div>
            <p className="visual-card-caption">{activeModel.note}</p>
            <div className="chip-row" style={{ margin: '0.25rem 0 0' }}>
              <span className="info-chip green">Precision: {activeModel.prec.toFixed(3)}</span>
              <span className="info-chip green">Recall: {activeModel.rec.toFixed(3)}</span>
              <span className="info-chip blue">mAP@50: {activeModel.map50.toFixed(3)}</span>
              <span className="info-chip blue">mAP@50-95: {activeModel.map5095.toFixed(3)}</span>
              <span className="info-chip">GFLOPs: {activeModel.gflops}</span>
            </div>
          </div>

          <div className="visual-grid-2">
            {activeModel.plots.map((p) => (
              <VisualCard
                key={p.src}
                src={imgUrl(p.src)}
                title={`${activeModel.name}: ${p.title}`}
                caption={p.caption}
                onZoom={setZoomItem}
              />
            ))}
          </div>
        </section>

        {/* 4. Concise Takeaways & Limitations */}
        <section>
          <h2>4. Key Limitations &amp; Next Improvements</h2>
          <div className="chip-row">
            <span className="info-chip amber">Single class (Fall-Detected) — no pure background test frames</span>
            <span className="info-chip amber">Mixed training lengths &amp; hardware (CPU vs. Tesla T4)</span>
            <span className="info-chip blue">Next: add sitting/bending/lying negatives &amp; measure video false-alarm rate</span>
            <span className="info-chip green">Next: benchmark all 7 best.pt checkpoints on one GPU &amp; uniform threshold</span>
          </div>
        </section>

        <div className="cta spatial-cta">
          <Link className="btn btn-primary big-btn" to="/bai-tap-1/demo">
            ← Try Live Detection Demo (Key ←)
          </Link>
          <Link className="btn btn-secondary" to="/">
            Back to Home (Key →) →
          </Link>
        </div>
      </main>

      <ImageLightbox item={zoomItem} onClose={() => setZoomItem(null)} />
    </div>
  );
}
