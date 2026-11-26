import joblib
import numpy as np
import pandas as pd
import torch

from PIL import Image
from torchvision import transforms

from model import BASE_DIR, CONFIG


PREPROCESSOR = joblib.load(
    BASE_DIR / CONFIG["metadata_preprocessor"]
)

AGE_IMPUTER = PREPROCESSOR["age_imputer"]
AGE_SCALER = PREPROCESSOR["age_scaler"]
CATEGORY_ENCODER = PREPROCESSOR["category_encoder"]

MISSING_TOKENS = set(
    PREPROCESSOR["missing_tokens"]
)

IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((
        CONFIG["image_size"],
        CONFIG["image_size"]
    )),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=CONFIG["normalization_mean"],
        std=CONFIG["normalization_std"]
    )
])


def preprocess_image(image):

    image = image.convert("RGB")

    image_tensor = IMAGE_TRANSFORM(image)

    return image_tensor.unsqueeze(0)


def clean_category(value):

    if value is None or pd.isna(value):
        return "missing"

    value = str(value).strip().lower()

    if value in MISSING_TOKENS:
        return "missing"

    return value


def preprocess_metadata(
    age=None,
    sex=None,
    localization=None
):

    age_value = pd.to_numeric(
        pd.Series([age]),
        errors="coerce"
    ).iloc[0]

    age_available = bool(
        pd.notna(age_value)
        and np.isfinite(age_value)
        and 0 <= age_value <= 120
    )

    if not age_available:
        age_value = np.nan

    sex_value = clean_category(sex)

    localization_value = clean_category(
        localization
    )

    sex_available = bool(
        sex_value != "missing"
        and sex_value in CATEGORY_ENCODER.categories_[0]
    )

    localization_available = bool(
        localization_value != "missing"
        and localization_value
        in CATEGORY_ENCODER.categories_[1]
    )

    age_array = pd.DataFrame(
        {"age": [age_value]},
        dtype=np.float64
    )

    imputed_age = AGE_IMPUTER.transform(
        age_array
    )

    scaled_age = AGE_SCALER.transform(
        imputed_age
    )

    categorical_data = pd.DataFrame(
        [[sex_value, localization_value]],
        columns=["sex", "localization"]
    )

    categorical_features = CATEGORY_ENCODER.transform(
        categorical_data
    )

    availability = np.array(
        [[
            float(age_available),
            float(sex_available),
            float(localization_available)
        ]],
        dtype=np.float32
    )

    metadata_features = np.concatenate(
        [
            scaled_age,
            categorical_features,
            availability
        ],
        axis=1
    ).astype(np.float32)

    if metadata_features.shape != (
        1, CONFIG["metadata_dim"]
    ):
        raise ValueError(
            "Unexpected metadata feature dimensions"
        )

    if not np.isfinite(metadata_features).all():
        raise ValueError(
            "Invalid metadata feature values"
        )

    metadata_tensor = torch.from_numpy(
        metadata_features
    )

    return metadata_tensor


if __name__ == "__main__":

    print("Metadata preprocessor loaded successfully")

    assert list(PREPROCESSOR["feature_names"]) == CONFIG[
        "metadata_feature_names"
    ]

    print("Metadata feature order verified")

    image = Image.new(
        "RGB", (450, 600), color="gray"
    )

    image_tensor = preprocess_image(image)

    print("\nImage preprocessing")
    print("Image shape:", image_tensor.shape)

    scenarios = [
        (
            "Complete metadata",
            45, "male", "back",
            [1, 1, 1]
        ),
        (
            "Missing age",
            None, "male", "back",
            [0, 1, 1]
        ),
        (
            "Only age available",
            45, None, None,
            [1, 0, 0]
        ),
        (
            "All metadata missing",
            None, None, None,
            [0, 0, 0]
        ),
        (
            "Invalid metadata",
            -10, "unknown", "invalid",
            [0, 0, 0]
        )
    ]

    for name, age, sex, localization, expected in scenarios:

        metadata = preprocess_metadata(
            age, sex, localization
        )

        masks = metadata[0, -3:].tolist()

        print(f"\n{name}")
        print("Metadata shape:", metadata.shape)
        print("Availability masks:", masks)
        print("Available fields:", int(sum(masks)))

        assert masks == expected

    missing_metadata = preprocess_metadata()

    assert missing_metadata[0, 3].item() == 1.0
    assert missing_metadata[0, 14].item() == 1.0

    assert image_tensor.shape == (
        1, 3,
        CONFIG["image_size"],
        CONFIG["image_size"]
    )

    print("\nAll preprocessing tests passed")