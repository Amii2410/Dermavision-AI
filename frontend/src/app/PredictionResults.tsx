"use client";

import {
  Activity,
  BrainCircuit,
  AlertTriangle,
  ScanLine,
  Layers3,
  ShieldCheck,
  Microscope,
} from "lucide-react";

export interface PredictionResult {
  predicted_class: string;
  predicted_disease: string;
  confidence: number;
  normalized_entropy: number;
  available_metadata_fields: number;
  inference_mode: string;
  learned_gate: number;
  effective_gate: number;
  low_confidence: boolean;
  probabilities: Record<string, number>;
  image_only_probabilities: Record<string, number>;
  gradcam?: string;
}

const classNames: Record<string, string> = {
  akiec: "Actinic Keratoses and Intraepithelial Carcinoma",
  bcc: "Basal Cell Carcinoma",
  bkl: "Benign Keratosis-like Lesions",
  df: "Dermatofibroma",
  mel: "Melanoma",
  nv: "Melanocytic Nevi",
  vasc: "Vascular Lesions",
};

interface PredictionResultsProps {
  result?: PredictionResult | null;
  imagePreview?: string | null;
}

const percentage = (value: number) =>
  `${(value * 100).toFixed(2)}%`;

export default function PredictionResults({
  result,
  imagePreview,
}: PredictionResultsProps) {
  if (!result) return null;

  const sortedProbabilities = Object.entries(
    result.probabilities
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mt-10 space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-widest text-cyan-400">
          ANALYSIS RESULTS
        </p>

        <h2 className="mt-3 text-3xl font-bold text-white">
          AI Prediction{" "}
          <span className="gradient-text">Dashboard.</span>
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          Model predictions, probability distribution,
          explainability and uncertainty analysis.
        </p>
      </div>

      <div className="glass-card rounded-2xl border border-cyan-500/20 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-cyan-500/10 p-4">
              <BrainCircuit className="h-7 w-7 text-cyan-400" />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Predicted Lesion Class
              </p>

              <h3 className="mt-1 text-2xl font-bold text-white">
                {result.predicted_disease}
              </h3>

              <p className="mt-2 text-xs uppercase tracking-widest text-cyan-400">
                {result.predicted_class}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-400">
              Calibrated Confidence
            </p>

            <p className="gradient-text mt-2 text-4xl font-bold">
              {percentage(result.confidence)}
            </p>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-700"
            style={{
              width: percentage(result.confidence),
            }}
          />
        </div>

        <div className="mt-5 flex items-center gap-2 text-sm text-cyan-400">
          <Layers3 className="h-4 w-4" />
          {result.inference_mode}
        </div>
      </div>

      {result.low_confidence && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-amber-400" />

          <div>
            <h4 className="font-semibold text-amber-400">
              Low Confidence Prediction
            </h4>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              The prediction is below the research confidence
              threshold. This result is uncertain and should
              not be used for medical decision-making.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Model Confidence",
            value: percentage(result.confidence),
            icon: Activity,
            color: "text-cyan-400",
          },
          {
            label: "Normalized Entropy",
            value: result.normalized_entropy.toFixed(4),
            icon: BrainCircuit,
            color: "text-violet-400",
          },
          {
            label: "Metadata Availability",
            value: `${result.available_metadata_fields}/3`,
            icon: Layers3,
            color: "text-cyan-400",
          },
          {
            label: "Effective Fusion Gate",
            value: percentage(result.effective_gate),
            icon: ScanLine,
            color: "text-violet-400",
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="glass-card rounded-2xl p-5"
          >
            <metric.icon
              className={`h-6 w-6 ${metric.color}`}
            />

            <p className="mt-4 text-sm text-slate-400">
              {metric.label}
            </p>

            <p
              className={`mt-2 text-2xl font-bold ${metric.color}`}
            >
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <Activity className="h-6 w-6 text-cyan-400" />

            <h3 className="text-lg font-bold text-white">
              Class Probability Distribution
            </h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Calibrated probabilities across all seven classes.
          </p>

          <div className="mt-7 space-y-5">
            {sortedProbabilities.map(([code, probability]) => (
              <div key={code}>
                <div className="mb-2 flex items-start justify-between gap-4">
                  <span className="text-sm text-slate-300">
                    {classNames[code] || code}
                  </span>

                  <span className="shrink-0 text-sm font-semibold text-cyan-400">
                    {percentage(probability)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      code === result.predicted_class
                        ? "bg-gradient-to-r from-cyan-400 to-violet-500"
                        : "bg-slate-600"
                    }`}
                    style={{
                      width: percentage(probability),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <Layers3 className="h-6 w-6 text-violet-400" />

            <h3 className="text-lg font-bold text-white">
              Adaptive Fusion Comparison
            </h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Image-only predictions compared with AGRF outputs.
          </p>

          <div className="mt-5 flex flex-wrap gap-5 text-xs">
            <span className="flex items-center gap-2 text-slate-300">
              <span className="h-3 w-3 rounded bg-cyan-400" />
              Image Only
            </span>

            <span className="flex items-center gap-2 text-slate-300">
              <span className="h-3 w-3 rounded bg-violet-500" />
              Adaptive AGRF
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {sortedProbabilities.map(([code, probability]) => {
              const imageProbability =
                result.image_only_probabilities[code] ?? 0;

              return (
                <div key={code}>
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-300">
                    {code}
                  </p>

                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{
                          width: percentage(imageProbability),
                        }}
                      />
                    </div>

                    <span className="w-16 text-right text-xs text-cyan-400">
                      {percentage(imageProbability)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{
                          width: percentage(probability),
                        }}
                      />
                    </div>

                    <span className="w-16 text-right text-xs text-violet-400">
                      {percentage(probability)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <Microscope className="h-6 w-6 text-violet-400" />

          <h3 className="text-lg font-bold text-white">
            Explainable AI — Grad-CAM
          </h3>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Visual explanation of image regions contributing
          to the predicted class.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Original Dermoscopic Image
            </p>

            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreview}
                  alt="Original dermoscopic image"
                  className="h-full w-full object-contain"
                />
              ) : (
                <p className="text-sm text-slate-500">
                  Image unavailable
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Grad-CAM Visualization
            </p>

            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              {result.gradcam ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.gradcam}
                  alt="Grad-CAM visualization"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center">
                  <ScanLine className="mx-auto h-10 w-10 text-slate-600" />

                  <p className="mt-3 text-sm text-slate-500">
                    Grad-CAM output unavailable
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          Grad-CAM highlights regions influencing the model
          output. It does not establish lesion boundaries,
          malignancy or a clinical diagnosis.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <BrainCircuit className="h-6 w-6 text-cyan-400" />

          <h3 className="text-lg font-bold text-white">
            Metadata and Fusion Intelligence
          </h3>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Learned Gate
            </p>

            <p className="mt-2 text-2xl font-bold text-cyan-400">
              {percentage(result.learned_gate)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Effective Gate
            </p>

            <p className="mt-2 text-2xl font-bold text-violet-400">
              {percentage(result.effective_gate)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Metadata Fields
            </p>

            <p className="mt-2 text-2xl font-bold text-cyan-400">
              {result.available_metadata_fields}/3
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-400">
          {result.available_metadata_fields === 0
            ? "No clinical metadata was available. The AGRF architecture uses its image-only fallback pathway."
            : "The AGRF architecture uses available clinical metadata to adapt its image-based prediction through gated residual corrections."}
        </p>

        <p className="mt-3 text-xs text-slate-500">
          Fusion gate values describe internal model behaviour,
          not metadata reliability or diagnostic certainty.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
        <ShieldCheck className="h-5 w-5 shrink-0 text-amber-400" />

        <div>
          <h4 className="font-semibold text-amber-400">
            Research Use Only
          </h4>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            DermaVision AI is an academic research prototype.
            Its predictions are not medical diagnoses.
            Confidence scores do not establish clinical safety.
            Consult a qualified healthcare professional for
            medical evaluation.
          </p>
        </div>
      </div>
    </div>
  );
}