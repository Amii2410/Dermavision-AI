import json
from pathlib import Path

import torch
import torch.nn as nn
from torchvision.models import efficientnet_v2_s


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

with open(MODEL_DIR / "inference_config.json", "r") as file:
    CONFIG = json.load(file)

CLASS_NAMES = CONFIG["class_names"]


class AdaptiveGatedResidualFusion(nn.Module):

    def __init__(
        self,
        image_dim=1280,
        metadata_dim=22,
        num_classes=7,
        fusion_dim=128,
        metadata_dropout=0.15,
        full_metadata_dropout=0.10,
        use_gate=True,
        use_interaction=True
    ):
        super().__init__()

        self.metadata_dropout = metadata_dropout
        self.full_metadata_dropout = full_metadata_dropout
        self.use_gate = use_gate
        self.use_interaction = use_interaction

        self.register_buffer(
            "missing_age",
            torch.tensor(0.0, dtype=torch.float32)
        )

        self.image_classifier = nn.Linear(
            image_dim, num_classes
        )

        for param in self.image_classifier.parameters():
            param.requires_grad = False

        self.image_encoder = nn.Sequential(
            nn.Linear(image_dim, fusion_dim),
            nn.LayerNorm(fusion_dim),
            nn.GELU(),
            nn.Dropout(0.4)
        )

        self.metadata_encoder = nn.Sequential(
            nn.Linear(metadata_dim, 64),
            nn.LayerNorm(64),
            nn.GELU(),
            nn.Dropout(0.2),
            nn.Linear(64, fusion_dim),
            nn.LayerNorm(fusion_dim),
            nn.GELU()
        )

        self.interaction_encoder = nn.Sequential(
            nn.Linear(fusion_dim * 3, 128),
            nn.LayerNorm(128),
            nn.GELU(),
            nn.Dropout(0.4)
        )

        self.gate_network = nn.Sequential(
            nn.Linear(fusion_dim * 2 + 3, 64),
            nn.LayerNorm(64),
            nn.GELU(),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )

        self.correction_head = nn.Sequential(
            nn.Linear(128, 64),
            nn.GELU(),
            nn.Dropout(0.3),
            nn.Linear(64, num_classes)
        )

    def apply_metadata_dropout(self, metadata):

        metadata = metadata.clone()
        batch_size = metadata.shape[0]

        missing = (
            torch.rand(
                batch_size, 3, device=metadata.device
            ) < self.metadata_dropout
        ) | (
            torch.rand(
                batch_size, 1, device=metadata.device
            ) < self.full_metadata_dropout
        )

        age_missing = missing[:, 0]
        sex_missing = missing[:, 1]
        localization_missing = missing[:, 2]

        metadata[age_missing, 0] = self.missing_age
        metadata[age_missing, 19] = 0.0

        metadata[sex_missing, 1:4] = 0.0
        metadata[sex_missing, 3] = 1.0
        metadata[sex_missing, 20] = 0.0

        metadata[localization_missing, 4:19] = 0.0
        metadata[localization_missing, 14] = 1.0
        metadata[localization_missing, 21] = 0.0

        return metadata

    def forward(
        self,
        image_features,
        metadata_features,
        return_details=False
    ):

        if self.training:
            metadata_features = self.apply_metadata_dropout(
                metadata_features
            )

        availability = metadata_features[:, -3:]

        availability_score = availability.mean(
            dim=1, keepdim=True
        )

        image_logits = self.image_classifier(image_features)

        image_repr = self.image_encoder(image_features)

        metadata_repr = self.metadata_encoder(
            metadata_features
        )

        if self.use_interaction:
            interaction = image_repr * metadata_repr
        else:
            interaction = torch.zeros_like(image_repr)

        fused_features = self.interaction_encoder(
            torch.cat(
                [image_repr, metadata_repr, interaction],
                dim=1
            )
        )

        gate_input = torch.cat(
            [image_repr, metadata_repr, availability],
            dim=1
        )

        if self.use_gate:
            learned_gate = self.gate_network(gate_input)
        else:
            learned_gate = torch.ones_like(
                availability_score
            )

        effective_gate = learned_gate * availability_score

        correction_logits = self.correction_head(
            fused_features
        )

        final_logits = (
            image_logits + effective_gate * correction_logits
        )

        if return_details:
            return final_logits, {
                "image_logits": image_logits,
                "correction_logits": correction_logits,
                "learned_gate": learned_gate,
                "effective_gate": effective_gate,
                "availability_score": availability_score
            }

        return final_logits


def load_models():

    backbone = efficientnet_v2_s(weights=None)

    backbone.classifier = nn.Sequential(
        nn.Dropout(0.3),
        nn.Linear(
            CONFIG["image_feature_dim"],
            CONFIG["num_classes"]
        )
    )

    backbone.load_state_dict(
        torch.load(
            BASE_DIR / CONFIG["image_weights"],
            map_location="cpu",
            weights_only=True
        ),
        strict=True
    )

    backbone.classifier = nn.Identity()

    fusion_model = AdaptiveGatedResidualFusion(
        image_dim=CONFIG["image_feature_dim"],
        metadata_dim=CONFIG["metadata_dim"],
        num_classes=CONFIG["num_classes"],
        fusion_dim=CONFIG["fusion_dim"],
        metadata_dropout=CONFIG["metadata_dropout"],
        full_metadata_dropout=CONFIG["full_metadata_dropout"],
        use_gate=CONFIG["use_gate"],
        use_interaction=CONFIG["use_interaction"]
    )

    fusion_model.load_state_dict(
        torch.load(
            BASE_DIR / CONFIG["fusion_weights"],
            map_location="cpu",
            weights_only=True
        ),
        strict=True
    )

    backbone.eval()
    fusion_model.eval()

    backbone.requires_grad_(False)
    fusion_model.requires_grad_(False)

    return backbone, fusion_model


if __name__ == "__main__":

    torch.set_num_threads(2)

    backbone, fusion_model = load_models()

    print("EfficientNetV2-S loaded successfully")
    print("AGRF model loaded successfully")

    image = torch.zeros(
        1, 3, CONFIG["image_size"], CONFIG["image_size"]
    )

    metadata = torch.zeros(
        1, CONFIG["metadata_dim"]
    )

    metadata[:, 0] = fusion_model.missing_age
    metadata[:, 3] = 1.0
    metadata[:, 14] = 1.0

    with torch.no_grad():

        image_features = backbone(image)

        logits, details = fusion_model(
            image_features,
            metadata,
            return_details=True
        )

        probabilities = torch.softmax(logits, dim=1)

    fallback_verified = torch.equal(
        logits,
        details["image_logits"]
    )

    print("Image embedding shape:", image_features.shape)
    print("Metadata shape:", metadata.shape)
    print("Prediction shape:", probabilities.shape)
    print("Number of classes:", len(CLASS_NAMES))
    print("Probability sum:", probabilities.sum().item())
    print("Effective gate:", details["effective_gate"].item())
    print("Image-only fallback verified:", fallback_verified)

    assert fallback_verified
    assert probabilities.shape == (1, CONFIG["num_classes"])

    print("Model verification completed successfully")