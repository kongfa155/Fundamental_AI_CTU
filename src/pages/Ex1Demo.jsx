import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SpatialNav from '../components/SpatialNav.jsx';
import { ImageLightbox } from '../components/Figures.jsx';
import { MODELS } from '../config/models.js';
import { detect, normalizeEndpoint } from '../lib/api.js';

function renderDetectionBoxes(dets, nat) {
  if (!nat) return null;
  return dets.map((d, i) => {
    const topPct = (d.y1 / nat.h) * 100;
    const labelInside = topPct < 8;
    return (
      <div
        className="box"
        key={i}
        style={{
          left: `${(d.x1 / nat.w) * 100}%`,
          top: `${topPct}%`,
          width: `${((d.x2 - d.x1) / nat.w) * 100}%`,
          height: `${((d.y2 - d.y1) / nat.h) * 100}%`,
        }}
      >
        <span className={labelInside ? 'label-inside' : ''}>
          {d.label} {(d.confidence * 100).toFixed(1)}%
        </span>
      </div>
    );
  });
}

function Slider({ label, value, min, max, step, onChange }) {
  return (
    <label className="slider">
      <span>
        {label}
        <b>{value}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export default function Ex1Demo() {
  const defaultModel = MODELS.find((m) => !m.disabled) || MODELS[0];
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [nat, setNat] = useState(null);
  const [modelId, setModelId] = useState(defaultModel.id);
  const [conf, setConf] = useState(0.25);
  const [iou, setIou] = useState(0.45);
  const [maxDet, setMaxDet] = useState(20);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ultralytics_api_key') || '');
  const [showKeyField, setShowKeyField] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const onApiKeyChange = (e) => {
    const val = e.target.value;
    setApiKey(val);
    localStorage.setItem('ultralytics_api_key', val);
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setUrl(URL.createObjectURL(f));
    setResult(null);
    setErr('');
    setNat(null);
  };

  const currentModel = MODELS.find((m) => m.id === modelId && !m.disabled) || defaultModel;
  const isLocalModel = currentModel?.type === 'local';
  const hasPreconfiguredKey = Boolean(currentModel?.apiKey || import.meta.env?.VITE_DETECT_PROXY_URL);
  const dets = result?.detections || [];

  const selectModel = (m) => {
    if (m.disabled) return;
    setModelId(m.id);
    setResult(null);
    setErr('');
  };

  const run = async () => {
    if (currentModel.disabled) return;
    setBusy(true);
    setErr('');
    try {
      const res = await detect({ file, model: currentModel, conf, iou, maxDet, apiKey });
      setResult(res);
    } catch (e) {
      setErr(e.message);
      if (e.message.includes('API Key')) {
        setShowKeyField(true);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="report-page-container">
      {/* Spatial navigation: Press Key -> to go back to Report 1 */}
      <SpatialNav
        currentPath="/bai-tap-1/demo"
        leftTarget={null}
        leftLabel=""
        rightTarget="/bai-tap-1"
        rightLabel="Back to Report 1"
      />

      <main className="page">
        <header className="page-header">
          <span className="page-topic-badge">LIVE DEMO &bull; PROJECT 1</span>
          <h1>Object Detection Demo (7 Cloud Run &amp; Local Models)</h1>
          <p className="page-intro-lead">
            Choose 1 of 7 models (YOLOv8n, YOLO11n, YOLO11s, YOLO12, YOLO13, YOLOv26, RT-DETR) and upload an image. The system automatically routes to the corresponding endpoint for inference and renders detections directly on the preview.
          </p>
        </header>

        <div className="demo-grid">
          <aside className="panel">
            <div className="field">
              <span>1. Select AI Model (7 models)</span>
              <div className="model-picker-list" role="radiogroup" aria-label="Select AI Model">
                {MODELS.map((m, idx) => {
                  const isActive = m.id === currentModel.id && !m.disabled;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-disabled={Boolean(m.disabled)}
                      disabled={Boolean(m.disabled)}
                      className={`model-picker-item ${isActive ? 'active' : ''} ${m.disabled ? 'is-disabled' : ''}`}
                      onClick={() => selectModel(m)}
                      title={m.disabled ? m.description : m.name}
                    >
                      <span className="model-picker-name">
                        {idx + 1}. {m.name}
                      </span>
                      {m.statusTag && (
                        <span className={`model-status-tag ${m.disabled ? 'unsupported' : 'local'}`}>
                          {m.statusTag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {currentModel?.description && (
              <p className="hint model-hint">{currentModel.description}</p>
            )}

            <label className="field">
              <span>2. Input Image</span>
              <input type="file" accept="image/*" onChange={onFile} />
            </label>

            <Slider label="Confidence" value={conf} min={0.05} max={0.95} step={0.05} onChange={setConf} />
            <Slider label="IoU (NMS)" value={iou} min={0.1} max={0.95} step={0.05} onChange={setIou} />
            <Slider label="Max Detections" value={maxDet} min={1} max={100} step={1} onChange={setMaxDet} />

            {/* Auto-linked endpoint for the selected model */}
            <div className="model-endpoint-box">
              <div className="model-endpoint-head">
                <span>Auto-linked Endpoint</span>
                <span className="endpoint-badge">{currentModel.id}</span>
              </div>
              <code className="endpoint-url">{normalizeEndpoint(currentModel.endpoint)}</code>
            </div>

            {/* Collapsible API Key section (shown only for Cloud Run models) */}
            {!isLocalModel && (
              <div className="field">
                <div className="key-toggle-row">
                  <span>
                    API Key {hasPreconfiguredKey ? '(pre-configured)' : '(optional)'}
                  </span>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setShowKeyField((v) => !v)}
                  >
                    {showKeyField ? 'Hide' : 'Configure'}
                  </button>
                </div>
                {showKeyField && (
                  <>
                    <input
                      type="password"
                      className="text-input"
                      placeholder="ul_... (enter if endpoint is not pre-configured)"
                      value={apiKey}
                      onChange={onApiKeyChange}
                    />
                    <small className="hint">
                      The key is stored locally in your browser or configured via environment variables / Proxy.
                    </small>
                  </>
                )}
              </div>
            )}

            <button className="btn btn-primary" disabled={!file || busy} onClick={run}>
              {busy ? 'Sending image & running inference…' : `Run Detection (${currentModel.name})`}
            </button>

            {err && <p className="error">{err}</p>}
          </aside>

          <section className="panel stage">
            {url ? (
              <div className="preview-wrap">
                <div
                  className="preview zoomable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setZoomOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setZoomOpen(true);
                    }
                  }}
                  title="Click to zoom"
                >
                  <img
                    src={url}
                    alt="Preview image"
                    onLoad={(e) => setNat({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                  />
                  {renderDetectionBoxes(dets, nat)}
                </div>
                <span className="hint preview-zoom-hint">Click image to zoom</span>
              </div>
            ) : (
              <p className="muted">Upload an image to start detection.</p>
            )}

            {file && !err && !busy && !result && (
              <p className="muted">
                Ready to send to <b>{currentModel.name}</b>. Click Run Detection to view results.
              </p>
            )}

            {result && !busy && (
              <div className="detect-result-card">
                <div className="detect-result-summary">
                  <span className="detect-status-ok">
                    Inference complete ({MODELS.find((m) => m.id === result.modelId)?.name || currentModel.name})
                  </span>
                  <span className="detect-meta">
                    Detected <b>{dets.length}</b> object(s) &bull; {result.elapsedMs?.toFixed(0)} ms
                  </span>
                </div>

                {dets.length > 0 ? (
                  <div className="detect-table-wrap">
                    <table className="table detect-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Label</th>
                          <th>Confidence</th>
                          <th>Coordinates (x1, y1, x2, y2)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dets.map((d, idx) => (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td><b>{d.label}</b></td>
                            <td>{(d.confidence * 100).toFixed(1)}%</td>
                            <td>
                              <code>
                                {Math.round(d.x1)}, {Math.round(d.y1)}, {Math.round(d.x2)}, {Math.round(d.y2)}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted" style={{ margin: '0.5rem 0 0' }}>
                    No objects detected above the Confidence threshold ({conf}).
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <div className="cta spatial-cta">
          <Link className="btn btn-secondary" to="/bai-tap-1">
            Back to Report 1 (Key →) →
          </Link>
          <Link className="btn ghost" to="/">
            Back to Home
          </Link>
        </div>
      </main>

      <ImageLightbox
        item={
          zoomOpen && url
            ? {
                title: file?.name ? `Detection Preview: ${file.name}` : 'Detection Preview',
                caption: result
                  ? `Model: ${MODELS.find((m) => m.id === result.modelId)?.name || currentModel.name} • ${dets.length} object(s) detected`
                  : undefined,
                render: () => (
                  <div className="preview lightbox-preview">
                    <img src={url} alt="Preview image" />
                    {renderDetectionBoxes(dets, nat)}
                  </div>
                ),
              }
            : null
        }
        onClose={() => setZoomOpen(false)}
      />
    </div>
  );
}
