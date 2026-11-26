import base64
import io

import numpy as np
import torch
import torch.nn.functional as F

from PIL import Image
from matplotlib import colormaps

from model import CONFIG, CLASS_NAMES

from inference import BACKBONE, FUSION_MODEL

from preprocessing import (
    preprocess_image,
    preprocess_metadata
)


def generate_gradcam(
    image,
    age=None,
    sex=None,
    localization=None,
    target_class=None
):

    image_tensor = preprocess_image(image)

    metadata_tensor = preprocess_metadata(
        age=age,
        sex=sex,
        localization=localization
    )

    with torch.no_grad():

        feature_maps = BACKBONE.features(
            image_tensor
        )

    with torch.enable_grad():

        feature_maps = (
            feature_maps.detach()
            .requires_grad_(True)
        )

        image_features = BACKBONE.avgpool(
            feature_maps
        )

        image_features = torch.flatten(
            image_features, 1
        )

        logits = FUSION_MODEL(
            image_features,
            metadata_tensor
        )

        if target_class is None:

            target_index = int(
                logits.argmax(dim=1).item()
            )

        elif isinstance(target_class, str):

            target_index = CLASS_NAMES.index(
                target_class
            )

        else:

            target_index = int(target_class)

        if not 0 <= target_index < len(CLASS_NAMES):
            raise ValueError("Invalid target class")

        target_score = logits[0, target_index]

        gradients = torch.autograd.grad(
            outputs=target_score,
            inputs=feature_maps
        )[0]

        weights = gradients.mean(
            dim=(2, 3),
            keepdim=True
        )

        cam = torch.sum(
            weights * feature_maps,
            dim=1,
            keepdim=True
        )

        cam = F.relu(cam)

        cam = F.interpolate(
            cam,
            size=(
                CONFIG["image_size"],
                CONFIG["image_size"]
            ),
            mode="bilinear",
            align_corners=False
        )

        cam = cam.detach().squeeze().cpu().numpy()

    cam = cam - cam.min()

    maximum = cam.max()

    if maximum > 1e-8:

        cam = cam / maximum

    else:

        cam = np.zeros_like(cam)

    return cam


def create_gradcam_overlay(
    image,
    cam,
    alpha=0.45
):

    image = image.convert("RGB")

    image = image.resize((
        CONFIG["image_size"],
        CONFIG["image_size"]
    ))

    image_array = np.asarray(
        image,
        dtype=np.float32
    ) / 255.0

    heatmap = colormaps["jet"](cam)[..., :3]

    if cam.max() <= 1e-8:

        overlay = image_array

    else:

        overlay = (
            (1 - alpha) * image_array
            + alpha * heatmap
        )

    overlay = np.clip(
        overlay * 255,
        0,
        255
    ).astype(np.uint8)

    return Image.fromarray(overlay)


def generate_gradcam_base64(
    image,
    age=None,
    sex=None,
    localization=None,
    target_class=None
):

    cam = generate_gradcam(
        image=image,
        age=age,
        sex=sex,
        localization=localization,
        target_class=target_class
    )

    overlay = create_gradcam_overlay(
        image,
        cam
    )

    buffer = io.BytesIO()

    overlay.save(
        buffer,
        format="PNG"
    )

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")

    return f"data:image/png;base64,{encoded}"


if __name__ == "__main__":

    from pathlib import Path

    print("Grad-CAM engine initialized successfully")

    image = Image.new(
        "RGB",
        (450, 600),
        color="gray"
    )

    cam = generate_gradcam(
        image,
        age=45,
        sex="male",
        localization="back"
    )

    print("Heatmap shape:", cam.shape)

    print("Minimum activation:", float(cam.min()))

    print("Maximum activation:", float(cam.max()))

    assert cam.shape == (224, 224)

    assert np.isfinite(cam).all()

    assert cam.min() >= 0

    assert cam.max() <= 1.000001

    overlay = create_gradcam_overlay(
        image,
        cam
    )

    output_dir = (
        Path(__file__).resolve().parent.parent
        / "temp"
    )

    output_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    output_path = output_dir / "gradcam_test.png"

    overlay.save(output_path)

    print("Grad-CAM image saved:", output_path)

    encoded = generate_gradcam_base64(
        image,
        age=45,
        sex="male",
        localization="back"
    )

    assert encoded.startswith(
        "data:image/png;base64,"
    )

    print("Base64 image generation successful")

    fallback_cam = generate_gradcam(image)

    assert np.isfinite(fallback_cam).all()

    print("Image-only Grad-CAM verified")

    print("All Grad-CAM tests passed")