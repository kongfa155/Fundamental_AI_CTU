// Cấu hình 7 mô hình phát hiện đối tượng (YOLO & RT-DETR) đã deploy trên Ultralytics Cloud Run.
// Có thể cấu hình sẵn API Key qua biến môi trường (.env.local) để gọi trực tiếp không cần nhập tay,
// hoặc cấu hình VITE_DETECT_PROXY_URL để chuyển tiếp qua proxy backend ẩn API Key.

const env = import.meta.env || {};

const ACCOUNT_KEYS = {
  lif: env.VITE_API_KEY_LIF || env.VITE_ULTRALYTICS_API_KEY || '',
  phpha: env.VITE_API_KEY_PHPHA || env.VITE_ULTRALYTICS_API_KEY || '',
  congpha: env.VITE_API_KEY_CONGPHA || env.VITE_ULTRALYTICS_API_KEY || '',
  default: env.VITE_ULTRALYTICS_API_KEY || '',
};

export const MODELS = [
  {
    id: 'yolo8n',
    name: 'YOLOv8n (Nano)',
    endpoint: 'https://predict-6b1fa16651bd60b39ff7a28e-dproatj77a-as.a.run.app/predict',
    type: 'ultralytics',
    account: 'congpha',
    apiKey: env.VITE_API_KEY_YOLO8N || ACCOUNT_KEYS.congpha,
    description: 'Lightweight Nano YOLOv8 variant optimized for fast inference speed.',
  },
  {
    id: 'yolo11n',
    name: 'YOLO11n (Nano)',
    endpoint: 'https://predict-6b1fa1f3bcd1a644be991761-dproatj77a-df.a.run.app/predict',
    type: 'ultralytics',
    account: 'phpha',
    apiKey: env.VITE_API_KEY_YOLO11N || ACCOUNT_KEYS.phpha,
    description: 'Nano YOLO11 variant balancing lightweight footprint and accuracy.',
  },
  {
    id: 'yolo11s',
    name: 'YOLO11s (Small)',
    endpoint: 'https://predict-6afedff95b491ba55289c7fd-dproatj77a-as.a.run.app/predict',
    type: 'ultralytics',
    account: 'default',
    apiKey: env.VITE_API_KEY_YOLO11S || ACCOUNT_KEYS.default,
    description: 'Small YOLO11 variant tuned for speed and accurate fall detection.',
  },
  {
    id: 'yolo12',
    name: 'YOLO12',
    endpoint: 'https://predict-6b1fa173d03454aba598c43b-dproatj77a-as.a.run.app/predict',
    type: 'ultralytics',
    account: 'congpha',
    apiKey: env.VITE_API_KEY_YOLO12 || ACCOUNT_KEYS.congpha,
    description: 'YOLO12 architecture integrating attention mechanisms for stronger feature extraction.',
  },
  {
    id: 'yolo13',
    name: 'YOLO13',
    endpoint: env.VITE_YOLO13_ENDPOINT || 'http://localhost:8000/predict',
    type: 'local',
    account: 'local',
    statusTag: 'Local API',
    apiKey: '',
    description: 'Runs directly from best.pt via a local FastAPI server (port 8000, no API key required).',
  },
  {
    id: 'yolov26',
    name: 'YOLOv26',
    endpoint: 'https://predict-6b1fa15a51bd60b39ff7a28c-dproatj77a-de.a.run.app/predict',
    type: 'ultralytics',
    account: 'congpha',
    apiKey: env.VITE_API_KEY_YOLOV26 || ACCOUNT_KEYS.congpha,
    description: 'YOLOv26 model deployed on Cloud Run for object detection.',
  },
  {
    id: 'rt-detr',
    name: 'RT-DETR (Transformer)',
    endpoint: 'https://predict-6afedee41c5ca833bf30f6d6-dproatj77a-as.a.run.app/predict',
    type: 'ultralytics',
    account: 'default',
    apiKey: env.VITE_API_KEY_RTDETR || ACCOUNT_KEYS.default,
    description: 'Real-Time DEtection TRansformer (Vision Transformer) architecture.',
  },
];
