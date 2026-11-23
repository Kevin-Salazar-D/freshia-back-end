# app/services/vision_service.py
from __future__ import annotations

from typing import TYPE_CHECKING

import clip
import cv2
import numpy as np
import torch

if TYPE_CHECKING:
    from ultralytics import YOLOWorld

# ───────────────────────── CONFIGURACIÓN ─────────────────────────
CONF_YOLO = 0.10
IOU_NMS = 0.50
MIN_LADO = 30
MODELO_CLIP = "ViT-B/32"
CLIP_MIN = 0.40
IOU_FINAL = 0.60
RUIDO = "__ruido__"

# Constantes oficiales de normalización de CLIP
CLIP_MEAN = np.array([0.48145466, 0.4578275, 0.40821073], dtype=np.float32)
CLIP_STD = np.array([0.26862954, 0.26130258, 0.27577711], dtype=np.float32)


def _con_articulo(texto: str) -> str:
    return ("an " if texto[0].lower() in "aeiou" else "a ") + texto


def _preprocesar_recorte_cv2(recorte_bgr: np.ndarray) -> torch.Tensor:
    h, w = recorte_bgr.shape[:2]
    escala = 224.0 / min(h, w)
    nh, nw = max(224, int(round(h * escala))), max(224, int(round(w * escala)))
    img = cv2.resize(recorte_bgr, (nw, nh), interpolation=cv2.INTER_CUBIC)

    y0 = (nh - 224) // 2
    x0 = (nw - 224) // 2
    img = img[y0 : y0 + 224, x0 : x0 + 224]

    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    img = (img - CLIP_MEAN) / CLIP_STD
    return torch.from_numpy(np.ascontiguousarray(img.transpose(2, 0, 1)))


class CLIPVerifier:
    """Se carga una sola vez en lifespan recibiendo las reglas por inyección."""

    def __init__(
        self,
        catalog: dict[str, str],
        distractors: list[str],
        model_name: str = MODELO_CLIP,
    ):
        self.dev = "cuda" if torch.cuda.is_available() else "cpu"
        self.prompts = list(catalog) + distractors
        self.etiquetas = [catalog.get(p, RUIDO) for p in self.prompts]

        print(f"[CLIP] Cargando {model_name} en {self.dev}...")
        self.model, _ = clip.load(model_name, device=self.dev)
        self.model.eval()

        textos = [f"a photo of {_con_articulo(p)}" for p in self.prompts]
        tokens = clip.tokenize(textos).to(self.dev)
        with torch.no_grad():
            text_features = self.model.encode_text(tokens)
            self.text_features = text_features / text_features.norm(dim=-1, keepdim=True)

    def classify(self, recortes: list[np.ndarray], lote: int = 16) -> list[tuple[str, float]]:
        salida = []
        for i in range(0, len(recortes), lote):
            imgs = [_preprocesar_recorte_cv2(r) for r in recortes[i : i + lote]]
            batch_imgs = torch.stack(imgs).to(self.dev)
            with torch.no_grad():
                img_features = self.model.encode_image(batch_imgs)
                img_features = img_features / img_features.norm(dim=-1, keepdim=True)
                logits = self.model.logit_scale.exp() * (img_features @ self.text_features.t())
                probs = logits.softmax(dim=-1).cpu().numpy()

            for fila in probs:
                acum = {}
                for p, et in zip(fila, self.etiquetas):
                    acum[et] = acum.get(et, 0.0) + float(p)
                et, p = max(acum.items(), key=lambda kv: kv[1])
                salida.append((et, p))
        return salida


class VisionIAService:
    def __init__(
        self,
        model: YOLOWorld,
        clip_verifier: CLIPVerifier,
        imgsz: int = 640,
        clip_min: float = CLIP_MIN,
    ):
        self.model = model
        self.clip_verifier = clip_verifier
        self.imgsz = imgsz
        self.clip_min = clip_min

    def imageProcess(self, contents: bytes) -> dict:
        # Convertir bytes a buffer uint8 y decodificar con OpenCV
        image_byte = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(image_byte, cv2.IMREAD_COLOR)

        if image is None:
            raise ValueError("La imagen no pudo ser leída correctamente.")

        h, w = image.shape[:2]

        print("\n" + "=" * 55)
        print("🔍 [YOLO-WORLD + CLIP] PROCESANDO DETECCIÓN DE IMAGEN")
        print("=" * 55)

        # Etapa 1: YOLO-World propone regiones candidatas
        result = self.model.predict(
            source=image,
            conf=CONF_YOLO,
            iou=IOU_NMS,
            imgsz=self.imgsz,
            agnostic_nms=True,
            max_det=100,
            verbose=False,
        )[0]

        candidatos = []
        recortes = []
        for box in result.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            x1, y1, x2, y2 = max(x1, 0), max(y1, 0), min(x2, w), min(y2, h)
            if min(x2 - x1, y2 - y1) < MIN_LADO:
                continue

            px, py = int((x2 - x1) * 0.08), int((y2 - y1) * 0.08)
            recorte = image[max(y1 - py, 0) : min(y2 + py, h), max(x1 - px, 0) : min(x2 + px, w)]
            if recorte.size == 0:
                continue

            candidatos.append({"box": [x1, y1, x2, y2]})
            recortes.append(recorte)

        if not candidatos:
            print("⚠️  No se detectaron objetos candidatos.")
            return {
                "status": "success",
                "total_items": 0,
                "inventory": {},
                "details_items": [],
            }

        # Etapa 2: CLIP verifica y clasifica cada recorte
        for cand, (etiqueta, prob) in zip(candidatos, self.clip_verifier.classify(recortes)):
            cand["name"] = etiqueta
            cand["score"] = prob

        filtrados = [
            c for c in candidatos if c["name"] != RUIDO and c["score"] >= self.clip_min
        ]

        if not filtrados:
            print(f"⚠️  No se detectaron alimentos con confianza CLIP >= {int(self.clip_min * 100)}%.")
            return {
                "status": "success",
                "total_items": 0,
                "inventory": {},
                "details_items": [],
            }

        # NMS final entre cajas traslapadas
        cajas = [
            [c["box"][0], c["box"][1], c["box"][2] - c["box"][0], c["box"][3] - c["box"][1]]
            for c in filtrados
        ]
        scores = [c["score"] for c in filtrados]
        indices = cv2.dnn.NMSBoxes(cajas, scores, 0.0, IOU_FINAL)

        if len(indices) == 0:
            return {
                "status": "success",
                "total_items": 0,
                "inventory": {},
                "details_items": [],
            }

        finales = [filtrados[int(i)] for i in np.array(indices).flatten()]

        food_detected = []
        inventory_count = {}

        for idx, item in enumerate(finales, start=1):
            name = item["name"]
            confidence_percent = round(item["score"] * 100, 2)
            coords = item["box"]

            print(f"  {idx}. [{name.upper()}] -> Confianza: {confidence_percent}% | BBox: {coords}")

            food_detected.append({
                "name": name,
                "confidence": confidence_percent,
            })
            inventory_count[name] = inventory_count.get(name, 0) + 1

        return {
            "status": "success",
            "total_items": len(food_detected),
            "inventory": inventory_count,
            "details_items": food_detected,
        }