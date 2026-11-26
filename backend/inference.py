import math

import torch

from PIL import Image

from model import CONFIG, CLASS_NAMES, load_models
from preprocessing import preprocess_image, preprocess_metadata


torch.set_num_threads(2)

BACKBONE, FUSION_MODEL = load_models()

CLASS_FULL_NAMES = CONFIG["class_full_names"]

IMAGE_TEMPERATURE = CONFIG["image_temperature"]
AGRF_TEMPERATURE = CONFIG["agrf_temperature"]
CONFIDENCE_THRESHOLD = CONFIG["confidence_threshold"]


def calibrate_probabilities(logits, temperature):

    return torch.softmax(
        logits.float() / temperature,
        dim=1
    )


def calculate_entropy(probabilities):

    probabilities = probabilities.clamp_min(1e-12)

    entropy = -torch.sum(
        probabilities * torch.log(probabilities),
        dim=1
    )

    normalized_entropy = entropy / math.log(
        CONFIG["num_classes"]
    )

    return float(normalized_entropy.item())


def probabilities_to_dict(probabilities):

    values = probabilities.squeeze(0).tolist()

    return {
        class_name: float(value)
        for class_name, value in zip(
            CLASS_NAMES, values
        )
    }


def predict_skin_lesion(
    image,
    age=None,
    sex=None,
    localization=None
):

    image_tensor = preprocess_image(image)

    metadata_tensor = preprocess_metadata(
        age=age,
        sex=sex,
        localization=localization
    )

    available_fields = int(
        metadata_tensor[0, -3:].sum().item()
    )

    with torch.no_grad():

        image_features = BACKBONE(image_tensor)

        logits, details = FUSION_MODEL(
            image_features,
            metadata_tensor,
            return_details=True
        )

        availability_score = float(
            details["availability_score"].item()
        )

        temperature = (
            IMAGE_TEMPERATURE
            + availability_score
            * (AGRF_TEMPERATURE - IMAGE_TEMPERATURE)
        )

        probabilities = calibrate_probabilities(
            logits,
            temperature
        )

        image_only_probabilities = calibrate_probabilities(
            details["image_logits"],
            IMAGE_TEMPERATURE
        )

        predicted_index = int(
            probabilities.argmax(dim=1).item()
        )

        predicted_class = CLASS_NAMES[
            predicted_index
        ]

        confidence = float(
            probabilities[0, predicted_index].item()
        )

        normalized_entropy = calculate_entropy(
            probabilities
        )

        learned_gate = float(
            details["learned_gate"].item()
        )

        effective_gate = float(
            details["effective_gate"].item()
        )

    inference_mode = (
        "Image-only fallback"
        if available_fields == 0
        else "Multimodal AGRF"
    )

    return {
        "predicted_class": predicted_class,
        "predicted_disease": CLASS_FULL_NAMES[
            predicted_class
        ],
        "confidence": confidence,
        "normalized_entropy": normalized_entropy,
        "available_metadata_fields": available_fields,
        "inference_mode": inference_mode,
        "learned_gate": learned_gate,
        "effective_gate": effective_gate,
        "low_confidence": (
            confidence < CONFIDENCE_THRESHOLD
        ),
        "probabilities": probabilities_to_dict(
            probabilities
        ),
        "image_only_probabilities": probabilities_to_dict(
            image_only_probabilities
        ),
        "disclaimer": (
            "Research prototype only. "
            "Not a medical diagnosis."
        )
    }


if __name__ == "__main__":

    print("Inference engine initialized successfully")

    print("Image temperature:", IMAGE_TEMPERATURE)
    print("AGRF temperature:", AGRF_TEMPERATURE)
    print("Confidence threshold:", CONFIDENCE_THRESHOLD)

    image = Image.new(
        "RGB", (450, 600), color="gray"
    )

    scenarios = [
        ("Complete metadata", 45, "male", "back"),
        ("Missing age", None, "male", "back"),
        ("Only age available", 45, None, None),
        ("All metadata missing", None, None, None)
    ]

    for name, age, sex, localization in scenarios:

        result = predict_skin_lesion(
            image,
            age=age,
            sex=sex,
            localization=localization
        )

        print(f"\n{name}")

        print(
            "Inference mode:",
            result["inference_mode"]
        )

        print(
            "Available metadata:",
            result["available_metadata_fields"]
        )

        print(
            "Predicted class:",
            result["predicted_class"]
        )

        print(
            "Confidence:",
            round(result["confidence"] * 100, 2),
            "%"
        )

        print(
            "Normalized entropy:",
            round(result["normalized_entropy"], 6)
        )

        print(
            "Effective gate:",
            round(result["effective_gate"], 6)
        )

        print(
            "Low confidence:",
            result["low_confidence"]
        )

        probability_sum = sum(
            result["probabilities"].values()
        )

        print(
            "Probability sum:",
            round(probability_sum, 6)
        )

        assert abs(probability_sum - 1.0) < 1e-5

        assert len(result["probabilities"]) == 7

        assert 0 <= result["confidence"] <= 1

        assert 0 <= result["normalized_entropy"] <= 1.000001

        if result["available_metadata_fields"] == 0:

            assert result["effective_gate"] == 0.0

            assert (
                result["probabilities"]
                == result["image_only_probabilities"]
            )

            print("Exact calibrated fallback verified")

    print("\nAll inference tests passed")