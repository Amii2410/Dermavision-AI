<div align="center">

# 🔬 DermaVision AI

### Intelligence Beyond the Surface

Explainable Multimodal Deep Learning for Skin Lesion Classification

<br>

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)

![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-886FBF?style=for-the-badge&logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

<br>

[**🌐 Live Website**](https://dermavision-ai-soiy.vercel.app/) &nbsp; • &nbsp; [**📘 API Documentation**](https://dermavision-ai-hjbe.onrender.com/docs)

**Multimodal AI · Adaptive Fusion · Explainable AI · Conversational Intelligence**

</div>

---

> Initial requests may take longer due to backend cold starts on Render's free hosting tier.

## Overview

DermaVision AI is an end-to-end artificial intelligence platform designed to classify skin lesions using dermoscopic images and optional clinical metadata.

The platform implements Adaptive Gated Residual Fusion (AGRF), a multimodal deep learning architecture that integrates visual and clinical information while preserving image-only prediction capabilities when metadata is unavailable.

DermaVision AI combines deep learning, explainable artificial intelligence, uncertainty estimation, conversational AI and modern full-stack development into a unified web application.

## Key Features

- **Multimodal Classification** — Combines dermoscopic images with clinical metadata for seven-class skin lesion classification.
- **Adaptive Gated Residual Fusion** — Dynamically scales metadata-based classification corrections.
- **Image-Only Fallback** — Supports classification even when clinical metadata is unavailable.
- **Explainable AI** — Generates Grad-CAM heatmaps highlighting image regions contributing to predictions.
- **Confidence Calibration** — Uses temperature scaling to improve prediction calibration.
- **Uncertainty Estimation** — Provides normalized entropy and low-confidence warnings.
- **Interactive Analysis** — Supports image uploads and a camera interface.
- **AURA 🤖** — Integrated conversational AI knowledge assistant powered by Google Gemini.
- **Responsive Interface** — Modern, interactive web application with animated visualizations.
- **Cloud Deployment** — Publicly accessible frontend and backend services.

## Dataset

The project uses the HAM10000 (Human Against Machine with 10,000 Training Images) dataset, originally published in 2018.

| Attribute | Details |
|---|---|
| Dataset | HAM10000 |
| Publication Year | 2018 |
| Total Images | 10,015 |
| Number of Classes | 7 |
| Training Images | 7,126 |
| Validation Images | 1,448 |
| Testing Images | 1,441 |
| Clinical Metadata | Age, Sex, Localization |
| Splitting Strategy | Lesion-level disjoint |

**Dataset:** [HAM10000 on Kaggle](https://www.kaggle.com/datasets/kmader/skin-cancer-mnist-ham10000)

**Dataset Publication:** [Scientific Data — HAM10000](https://doi.org/10.1038/sdata.2018.161)

### Supported Skin Lesion Classes

| Code | Skin Lesion Category |
|---|---|
| AKIEC | Actinic Keratoses and Intraepithelial Carcinoma |
| BCC | Basal Cell Carcinoma |
| BKL | Benign Keratosis-like Lesions |
| DF | Dermatofibroma |
| MEL | Melanoma |
| NV | Melanocytic Nevi |
| VASC | Vascular Lesions |

## Model Architecture

DermaVision AI implements Adaptive Gated Residual Fusion (AGRF), which integrates image representations extracted using a pretrained EfficientNetV2-S backbone with encoded clinical metadata.

### Architecture Components

- EfficientNetV2-S image feature extractor
- Clinical metadata encoder
- Multimodal feature interaction module
- Learnable adaptive gate
- Metadata availability scaling
- Residual classification correction

### Adaptive Fusion Mechanism

```text
Effective Gate = Learned Gate × Metadata Availability Score

Final Logits = Image Logits + Effective Gate × Correction Logits
```

When all clinical metadata is unavailable, the effective gate becomes zero, ensuring exact fallback to the image-only classification pathway.

This allows the platform to support both multimodal and image-only inference without requiring every clinical input.

## Model Evaluation

The model was trained and evaluated using lesion-level disjoint dataset splits to prevent overlap of the same lesions across training, validation and testing sets.

- **Test Accuracy:** 79.94%
- **Independent Test Set:** 1,441 images
- **Metadata Robustness:** Evaluated across eight metadata availability scenarios
- **Adaptive Inference:** Exact image-only fallback under complete metadata absence
- **Confidence Calibration:** Temperature scaling and uncertainty-aware predictions

The model remains experimental, with further improvements needed in melanoma classification and external dataset validation.

## Explainable AI

DermaVision AI uses Gradient-weighted Class Activation Mapping (Grad-CAM) to visualize image regions contributing to the model's predicted class.

The interactive analysis dashboard displays:

- Predicted skin lesion category
- Calibrated prediction confidence
- Class-wise probability distribution
- Multimodal and image-only prediction comparison
- Metadata availability and adaptive fusion gate values
- Original dermoscopic image and Grad-CAM visualization
- Prediction uncertainty and low-confidence warnings

These features provide greater transparency into the model's prediction process without treating visual explanations as clinical evidence.

## AURA 🤖 — AI Knowledge Companion

AURA is an integrated conversational AI assistant powered by Google Gemini 3.1 Flash-Lite.

It provides interactive educational assistance related to:

- Dermatology and skin lesions
- Artificial intelligence and machine learning
- Deep learning and multimodal architectures
- Explainable AI
- DermaVision AI features and functionality

AURA supports contextual follow-up questions, formatted responses and an interactive chat interface with animated loading indicators.

Chat messages are processed through the Google Gemini API. Users should not share confidential or personal medical information.

## System Architecture

```mermaid
%%{init: {"theme":"base","flowchart":{"htmlLabels":false,"nodeSpacing":35,"rankSpacing":40,"padding":20,"curve":"linear"},"themeVariables":{"fontFamily":"Arial, sans-serif","fontSize":"15px","lineColor":"#8493a5"}}}%%
flowchart TD
    A["User"] --> B["Next.js Frontend"]
    B --> C["FastAPI Backend"]

    C --> D["Image<br/>Preprocessing"]
    C --> E["Clinical Metadata<br/>Processing"]
    C --> F["AURA AI<br/>Assistant"]

    D --> G["EfficientNetV2-S"]
    G --> H["Adaptive Gated<br/>Residual Fusion"]
    E --> H

    H --> I["Confidence<br/>Calibration"]
    I --> J["Classification<br/>Results"]
    H --> K["Grad-CAM<br/>Visualization"]

    F --> L["Google Gemini<br/>API"]

    J --> B
    K --> B
    L --> F
    F --> B

    classDef default fill:#eaf5f8,stroke:#5593a6,color:#142b39,stroke-width:1px;
    classDef fusion fill:#d5f0f4,stroke:#0891b2,color:#142b39,stroke-width:1.5px;
    classDef assistant fill:#eee8fa,stroke:#8b75bd,color:#30234d,stroke-width:1px;
    class H fusion;
    class F,L assistant;
```

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Data Visualization | Recharts |
| Backend | Python, FastAPI, Uvicorn |
| Deep Learning | PyTorch, Torchvision |
| Machine Learning | Scikit-learn |
| Data Processing | NumPy, Pandas |
| Explainable AI | Grad-CAM, Matplotlib |
| Conversational AI | Google Gemini API |
| Model Development | Google Colab |
| Development Environment | VS Code |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Project Structure

```text
Dermavision-AI/
│
├── backend/
│   ├── main.py
│   ├── model.py
│   ├── preprocessing.py
│   ├── inference.py
│   ├── gradcam.py
│   ├── chatbot.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── page.tsx
│   │       ├── layout.tsx
│   │       ├── globals.css
│   │       ├── CameraScanner.tsx
│   │       ├── AnalysisWorkspace.tsx
│   │       ├── PredictionResults.tsx
│   │       └── ChatAssistant.tsx
│   ├── public/
│   └── package.json
│
├── models/
│   ├── agrf_weights.pth
│   ├── efficientnet_v2_s_weights.pth
│   ├── inference_config.json
│   └── metadata_preprocessor.joblib
│
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API information |
| GET | `/health` | Backend health status |
| GET | `/classes` | Supported skin lesion categories |
| GET | `/model-info` | Model configuration and information |
| POST | `/predict` | Skin lesion classification and Grad-CAM |
| POST | `/chat` | AURA conversational AI assistant |

Interactive API documentation is available through [Swagger UI](https://dermavision-ai-hjbe.onrender.com/docs).

## Local Installation

### Prerequisites

- Python 3.11
- Node.js 22 or later
- npm
- Git
- Google Gemini API key for AURA

### 1. Clone the Repository

```bash
git clone https://github.com/Amii2410/Dermavision-AI.git
cd Dermavision-AI
```

### 2. Backend Setup

Navigate to the backend directory and create a virtual environment.

```powershell
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

For Linux or macOS:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
GEMINI_API_KEY=your_api_key_here
```

Keep the API key private and never commit the `.env` file to GitHub.

Start the backend:

```bash
python main.py
```

Backend URL: http://127.0.0.1:8000

### 3. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Deployment

| Service | Platform | Link |
|---|---|---|
| Frontend | Vercel | [Live Website](https://dermavision-ai-soiy.vercel.app/) |
| Backend | Render | [Backend API](https://dermavision-ai-hjbe.onrender.com/) |
| API Documentation | Swagger UI | [Explore API](https://dermavision-ai-hjbe.onrender.com/docs) |
| Source Code | GitHub | [Repository](https://github.com/Amii2410/Dermavision-AI) |

The frontend communicates with the independently hosted FastAPI backend through REST API endpoints.

## Future Improvements

- Improved melanoma classification performance
- External dataset validation
- Robustness against noisy clinical metadata
- Inference speed and memory optimization
- Expanded skin lesion classification capabilities
- Enhanced conversational AI functionality

## Technical References

- [HAM10000 Dataset](https://doi.org/10.1038/sdata.2018.161)
- [EfficientNetV2](https://arxiv.org/abs/2104.00298)
- [Grad-CAM](https://arxiv.org/abs/1610.02391)
- [PyTorch Documentation](https://pytorch.org/docs/stable/index.html)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Google Gemini API Documentation](https://ai.google.dev/gemini-api/docs)

## Disclaimer

DermaVision AI is an experimental artificial intelligence project intended for educational and research purposes.

It is not a clinically validated medical diagnostic system. Predictions, confidence scores, Grad-CAM visualizations and AI-generated responses must not replace professional medical advice, diagnosis or treatment.

---

<div align="center">

### DermaVision AI

**Intelligence Beyond the Surface**

Built with Deep Learning, Explainable AI and Modern Web Technologies.

[Explore Live Demo](https://dermavision-ai-soiy.vercel.app/) · [API Documentation](https://dermavision-ai-hjbe.onrender.com/docs)

</div>
