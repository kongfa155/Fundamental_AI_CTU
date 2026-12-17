"""FastAPI server chạy local cho model YOLOv13 (best.pt)."""

import sys
from io import BytesIO
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
REPO_DIR = BASE_DIR / "repo"
MODEL_PATH = BASE_DIR / "best.pt"

if REPO_DIR.exists():
    sys.path.insert(0, str(REPO_DIR))

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from ultralytics import YOLO

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Không tìm thấy file model tại: {MODEL_PATH}")

model = YOLO(str(MODEL_PATH))

app = FastAPI(title="YOLOv13 Local Inference API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model": MODEL_PATH.name,
        "names": getattr(model, "names", {}),
    }


@app.post("/predict")
async def predict(
    file: UploadFile | None = File(default=None),
    image: UploadFile | None = File(default=None),
    conf: float = Form(0.25),
    iou: float = Form(0.45),
    max_det: int = Form(20),
):
    upload = file or image
    if upload is None:
        raise HTTPException(status_code=400, detail="Thiếu file ảnh đầu vào.")

    raw = await upload.read()
    try:
        img = Image.open(BytesIO(raw)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Ảnh không hợp lệ: {exc}") from exc

    results = model.predict(
        source=img,
        conf=conf,
        iou=iou,
        max_det=max_det,
        verbose=False,
    )
    res = results[0]

    detections = []
    if res.boxes is not None:
        names = res.names or {}
        for box in res.boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            cls_id = int(box.cls[0].item())
            detections.append(
                {
                    "x1": x1,
                    "y1": y1,
                    "x2": x2,
                    "y2": y2,
                    "confidence": float(box.conf[0].item()),
                    "label": names.get(cls_id) or names.get(str(cls_id)) or f"Lớp {cls_id}",
                }
            )

    return {
        "detections": detections,
        "imageShape": [img.height, img.width],
        "speed": getattr(res, "speed", None),
    }
