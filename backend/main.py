import os
import io
import time
import logging
import threading

from collections import deque
from typing import Optional, Literal

from dotenv import load_dotenv

from fastapi import (
    FastAPI,
    File,
    Form,
    UploadFile,
    HTTPException
)

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image, UnidentifiedImageError

from model import CONFIG, CLASS_NAMES
from inference import predict_skin_lesion
from gradcam import generate_gradcam_base64
from chatbot import generate_chat_response


load_dotenv()

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger("dermavision")

ASSISTANT_NAME = "AURA \U0001F916"


app = FastAPI(
    title="DermaVision AI API",
    description=(
        "Explainable and metadata-robust multimodal "
        "skin lesion classification with AURA AI Assistant."
    ),
    version="1.2.0"
)


allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

production_origins = os.getenv(
    "ALLOWED_ORIGINS",
    ""
)

allowed_origins.extend([
    origin.strip().rstrip("/")
    for origin in production_origins.split(",")
    if origin.strip()
])

allowed_origins = list(dict.fromkeys(allowed_origins))


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


MAX_IMAGE_SIZE = 10 * 1024 * 1024

MAX_IMAGE_PIXELS = 20_000_000

ALLOWED_IMAGE_FORMATS = {
    "JPEG",
    "PNG",
    "WEBP"
}

INFERENCE_LOCK = threading.Lock()

CHAT_RATE_LOCK = threading.Lock()

CHAT_REQUEST_TIMES = deque()

CHAT_REQUEST_LIMIT = max(
    1,
    int(os.getenv("CHAT_REQUEST_LIMIT", "10"))
)

CHAT_RATE_WINDOW = 60

CHAT_CONCURRENCY = threading.BoundedSemaphore(
    max(
        1,
        int(os.getenv("CHAT_CONCURRENCY", "2"))
    )
)


def check_chat_rate_limit():

    now = time.monotonic()

    with CHAT_RATE_LOCK:

        while (
            CHAT_REQUEST_TIMES
            and now - CHAT_REQUEST_TIMES[0] >= CHAT_RATE_WINDOW
        ):

            CHAT_REQUEST_TIMES.popleft()

        if len(CHAT_REQUEST_TIMES) >= CHAT_REQUEST_LIMIT:

            retry_after = max(
                1,
                int(
                    CHAT_RATE_WINDOW
                    - (now - CHAT_REQUEST_TIMES[0])
                ) + 1
            )

            raise HTTPException(
                status_code=429,
                detail=(
                    "AURA is receiving too many requests. "
                    "Please try again shortly."
                ),
                headers={
                    "Retry-After": str(retry_after)
                }
            )

        CHAT_REQUEST_TIMES.append(now)


class ChatMessage(BaseModel):

    role: Literal["user", "assistant"]

    content: str = Field(
        min_length=1,
        max_length=4000
    )


class ChatRequest(BaseModel):

    messages: list[ChatMessage] = Field(
        min_length=1,
        max_length=20
    )


@app.get("/")
def root():

    return {
        "name": "DermaVision AI",
        "status": "online",
        "version": "1.2.0",
        "model": "Adaptive Gated Residual Fusion",
        "backbone": "EfficientNetV2-S",
        "assistant": ASSISTANT_NAME,
        "research_only": True,
        "clinical_use": False
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "models_loaded": True,
        "metadata_preprocessor_loaded": True,
        "gradcam_available": True,
        "chat_endpoint_available": True,
        "chat_api_configured": bool(
            os.getenv("GEMINI_API_KEY", "").strip()
        ),
        "num_classes": len(CLASS_NAMES)
    }


@app.get("/classes")
def get_classes():

    return {
        "num_classes": len(CLASS_NAMES),
        "classes": [
            {
                "code": class_name,
                "name": CONFIG["class_full_names"][class_name]
            }
            for class_name in CLASS_NAMES
        ]
    }


@app.get("/model-info")
def model_info():

    return {
        "name": "DermaVision AI",
        "backbone": "EfficientNetV2-S",
        "fusion_architecture": (
            "Adaptive Gated Residual Fusion"
        ),
        "image_size": CONFIG["image_size"],
        "image_feature_dim": CONFIG["image_feature_dim"],
        "metadata_dim": CONFIG["metadata_dim"],
        "fusion_dim": CONFIG["fusion_dim"],
        "num_classes": CONFIG["num_classes"],
        "class_names": CLASS_NAMES,
        "metadata_fields": [
            "age",
            "sex",
            "localization"
        ],
        "image_temperature": CONFIG["image_temperature"],
        "agrf_temperature": CONFIG["agrf_temperature"],
        "confidence_threshold": CONFIG["confidence_threshold"],
        "metadata_optional": True,
        "image_only_fallback": True,
        "gradcam_available": True,
        "assistant": ASSISTANT_NAME,
        "research_only": True,
        "clinical_use": False
    }


@app.post("/predict")
def predict(
    image: UploadFile = File(...),
    age: Optional[str] = Form(None),
    sex: Optional[str] = Form(None),
    localization: Optional[str] = Form(None)
):

    try:

        image_bytes = image.file.read(
            MAX_IMAGE_SIZE + 1
        )

    finally:

        image.file.close()

    if not image_bytes:

        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty."
        )

    if len(image_bytes) > MAX_IMAGE_SIZE:

        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB."
        )

    try:

        with Image.open(
            io.BytesIO(image_bytes)
        ) as uploaded_image:

            if uploaded_image.format not in ALLOWED_IMAGE_FORMATS:

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Unsupported image format. "
                        "Please upload JPEG, PNG or WEBP."
                    )
                )

            width, height = uploaded_image.size

            if width * height > MAX_IMAGE_PIXELS:

                raise HTTPException(
                    status_code=400,
                    detail="Image resolution is too large."
                )

            pil_image = uploaded_image.convert("RGB")

    except HTTPException:

        raise

    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
        ValueError
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image."
        ) from None

    try:

        with INFERENCE_LOCK:

            result = predict_skin_lesion(
                image=pil_image,
                age=age,
                sex=sex,
                localization=localization
            )

            gradcam = generate_gradcam_base64(
                image=pil_image,
                age=age,
                sex=sex,
                localization=localization,
                target_class=result["predicted_class"]
            )

        result["gradcam"] = gradcam

        result["research_only"] = True

        result["clinical_use"] = False

        return result

    except Exception:

        logger.exception("Prediction failed")

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to complete the analysis. "
                "Please try again."
            )
        ) from None


@app.post("/chat")
def chat(request: ChatRequest):

    messages = [
        message.model_dump()
        for message in request.messages
    ]

    if any(
        not message["content"].strip()
        for message in messages
    ):

        raise HTTPException(
            status_code=400,
            detail="Messages cannot be empty."
        )

    if messages[-1]["role"] != "user":

        raise HTTPException(
            status_code=400,
            detail="Conversation must end with a user message."
        )

    if not CHAT_CONCURRENCY.acquire(blocking=False):

        raise HTTPException(
            status_code=503,
            detail=(
                "AURA is currently busy. "
                "Please try again shortly."
            )
        )

    try:

        check_chat_rate_limit()

        result = generate_chat_response(
            messages
        )

        return {
            "reply": result["reply"],
            "model": result["model"],
            "assistant": ASSISTANT_NAME,
            "research_only": True,
            "clinical_use": False
        }

    except HTTPException:

        raise

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail="Invalid conversation."
        ) from None

    except RuntimeError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from None

    except Exception:

        logger.error("AURA request failed")

        raise HTTPException(
            status_code=500,
            detail=(
                "AURA is temporarily unavailable. "
                "Please try again."
            )
        ) from None

    finally:

        CHAT_CONCURRENCY.release()


if __name__ == "__main__":

    import uvicorn

    port = int(os.getenv("PORT", "8000"))

    host = os.getenv(
        "HOST",
        "0.0.0.0" if os.getenv("PORT") else "127.0.0.1"
    )

    uvicorn.run(
        app,
        host=host,
        port=port
    )