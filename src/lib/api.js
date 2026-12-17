// Chuẩn hóa và gọi API nhận diện đối tượng (hỗ trợ Ultralytics Platform Cloud Run & Proxy)

const PROXY_URL = (import.meta.env?.VITE_DETECT_PROXY_URL || '').trim();

export function normalizeEndpoint(rawEndpoint) {
  let endpoint = (rawEndpoint || '').trim();
  if (!endpoint) return '';
  if (!endpoint.endsWith('/predict') && !endpoint.includes('/predict?')) {
    endpoint = endpoint.replace(/\/+$/, '') + '/predict';
  }
  return endpoint;
}

export async function detect({ file, model, conf = 0.25, iou = 0.45, maxDet = 20, apiKey = '' }) {
  if (!model || !model.endpoint) {
    throw new Error('This model does not have a configured API endpoint.');
  }

  const endpoint = normalizeEndpoint(model.endpoint);
  const targetUrl = PROXY_URL || endpoint;

  const body = new FormData();
  body.append('file', file);
  body.append('image', file);
  body.append('conf', String(conf));
  body.append('iou', String(iou));
  if (maxDet) body.append('max_det', String(maxDet));
  if (PROXY_URL) {
    body.append('modelId', model.id);
    body.append('endpoint', endpoint);
  }

  const headers = {};
  const activeKey = (apiKey || model.apiKey || '').trim();
  if (!PROXY_URL && activeKey) {
    headers['Authorization'] = activeKey.startsWith('Bearer ') ? activeKey : `Bearer ${activeKey}`;
  }

  const t0 = performance.now();
  let res;
  try {
    res = await fetch(targetUrl, {
      method: 'POST',
      headers,
      body,
    });
  } catch (err) {
    if (model.type === 'local') {
      throw new Error(
        `Unable to connect to the local server for ${model.name} (${targetUrl}). Open a terminal and run "npm run yolo13" before testing.`
      );
    }
    throw new Error(`Unable to connect to the API (${err.message}). Please check your network connection.`);
  }
  const elapsedMs = performance.now() - t0;

  if (!res.ok) {
    let errMsg = `API returned HTTP status ${res.status}`;
    try {
      const errJson = await res.json();
      if (res.status === 401) {
        errMsg =
          'This Cloud Run endpoint requires the Ultralytics Platform API Key (ul_...) of the account owning the model. Check your key in .env.local or enter a valid API Key.';
      } else if (errJson.error === 'Unsupported Model') {
        errMsg = `Model is incompatible with Cloud Run (ultralytics 8.4.237) because it was trained with custom source code (e.g., YOLOv13 fork). Export to ONNX or deploy on a dedicated server. (${errJson.message})`;
      } else if (errJson.message) {
        errMsg = errJson.message;
      } else if (errJson.error) {
        errMsg = errJson.error;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(errMsg);
  }

  const data = await res.json();

  // 1. Định dạng Ultralytics Platform API Cloud Run:
  // { images: [{ shape: [h, w], speed: {...}, results: [{ name, class, confidence, box: { x1, y1, x2, y2 } }] }] }
  if (data.images && Array.isArray(data.images) && data.images.length > 0) {
    const img0 = data.images[0];
    const results = img0.results || [];
    return {
      detections: results.map((r) => ({
        x1: r.box?.x1 ?? 0,
        y1: r.box?.y1 ?? 0,
        x2: r.box?.x2 ?? 0,
        y2: r.box?.y2 ?? 0,
        confidence: r.confidence ?? 0,
        label: r.name || (r.class !== undefined ? `Class ${r.class}` : 'Object'),
      })),
      imageShape: img0.shape || null,
      speed: img0.speed || data.speed || null,
      elapsedMs,
      modelId: model.id,
      endpoint,
      raw: data,
    };
  }

  // 2. Định dạng chuẩn detections: [{ x1, y1, x2, y2, confidence, label }]
  if (data.detections && Array.isArray(data.detections)) {
    return { ...data, elapsedMs, modelId: model.id, endpoint };
  }

  // 3. Định dạng mảng trực tiếp
  if (Array.isArray(data)) {
    return {
      detections: data.map((d) => ({
        x1: d.x1 ?? d.box?.x1 ?? 0,
        y1: d.y1 ?? d.box?.y1 ?? 0,
        x2: d.x2 ?? d.box?.x2 ?? 0,
        y2: d.y2 ?? d.box?.y2 ?? 0,
        confidence: d.confidence ?? 0,
        label: d.label ?? d.name ?? 'Object',
      })),
      elapsedMs,
      modelId: model.id,
      endpoint,
      raw: data,
    };
  }

  return { detections: [], elapsedMs, modelId: model.id, endpoint, raw: data };
}
