"use client";

import { useState, useRef, useEffect } from "react";
import {
  UploadCloud,
  ImagePlus,
  UserRound,
  CalendarDays,
  MapPin,
  BrainCircuit,
  ScanLine,
  Layers3,
  ShieldCheck,
  Info,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import PredictionResults, {
  type PredictionResult,
} from "./PredictionResults";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const locations = [
  "abdomen",
  "acral",
  "back",
  "chest",
  "ear",
  "face",
  "foot",
  "genital",
  "hand",
  "lower extremity",
  "neck",
  "scalp",
  "trunk",
  "upper extremity",
];

export default function AnalysisWorkspace() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [localization, setLocalization] = useState("");

  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PredictionResult | null>(null);

  const ageValid =
    age !== "" &&
    Number.isFinite(Number(age)) &&
    Number(age) >= 0 &&
    Number(age) <= 120;

  const metadataCount =
    Number(ageValid) +
    Number(sex !== "") +
    Number(localization !== "");

  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    if (result) {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [result]);

  const handleImage = (file: File | undefined) => {
    if (!file || loading) return;

    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, JPEG, PNG or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    setImage(file);
    setResult(null);
  };

  const removeImage = () => {
    setImage(null);
    setResult(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetWorkspace = () => {
    removeImage();
    setAge("");
    setSex("");
    setLocalization("");
    setDragging(false);
  };

  const runAnalysis = async () => {
    if (!image || loading) return;

    if (age !== "" && !ageValid) {
      setError("Please enter a valid age between 0 and 120.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();

    formData.append("image", image);

    if (ageValid) formData.append("age", age);
    if (sex) formData.append("sex", sex);
    if (localization) {
      formData.append("localization", localization);
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(
      () => controller.abort(),
      120000
    );

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "The inference engine could not process the image."
        );
      }

      const prediction: PredictionResult = await response.json();

      if (
        typeof prediction.confidence !== "number" ||
        typeof prediction.predicted_class !== "string" ||
        !prediction.probabilities ||
        !prediction.image_only_probabilities
      ) {
        throw new Error("Invalid response from the inference engine.");
      }

      setResult(prediction);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("Analysis timed out. Please try again.");
      } else if (err instanceof TypeError) {
        setError(
          "Unable to connect to the inference server. Make sure the FastAPI backend is running."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred."
        );
      }
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  };

  const inputStyle =
    "mt-3 w-full rounded-xl border border-white/10 bg-[#090e18] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-cyan-500/60 disabled:opacity-50";

  return (
    <section
      id="analysis"
      className="scroll-mt-24 border-y border-white/10 bg-[#0b101b] py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-12">
          <p className="text-sm font-semibold tracking-widest text-cyan-400">
            ANALYSIS WORKSPACE
          </p>

          <h2 className="mt-4 text-4xl font-bold text-white md:text-5xl">
            Intelligent skin lesion{" "}
            <span className="gradient-text">analysis.</span>
          </h2>

          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-400 md:text-base">
            Upload a dermoscopic image and optionally provide
            clinical metadata to explore our explainable
            multimodal deep learning framework.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3">
                <ImagePlus className="h-6 w-6 text-cyan-400" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">
                  Dermoscopic Image
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Upload a skin lesion image
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={loading}
              onChange={(e) => handleImage(e.target.files?.[0])}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!loading) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleImage(e.dataTransfer.files[0]);
              }}
              className={`relative mt-6 flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed bg-[#090e18] p-6 transition ${
                dragging
                  ? "border-cyan-400 bg-cyan-500/5"
                  : "border-slate-700"
              }`}
            >
              {imagePreview ? (
                <>
                  <button
                    type="button"
                    onClick={removeImage}
                    disabled={loading}
                    aria-label="Remove image"
                    className="absolute right-3 top-3 z-10 rounded-lg border border-white/10 bg-black/70 p-2 text-white transition hover:bg-red-500/80 disabled:opacity-50"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Uploaded dermoscopic image"
                    className="max-h-[300px] w-full rounded-xl object-contain"
                  />

                  {loading && (
                    <div className="absolute inset-0 overflow-hidden bg-cyan-950/20">
                      <div
                        className="absolute left-0 h-1 w-full bg-cyan-300 shadow-[0_0_25px_8px_rgba(34,211,238,0.5)]"
                        style={{
                          animation:
                            "analysisScan 2s ease-in-out infinite alternate",
                        }}
                      />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5">
                    <UploadCloud className="h-9 w-9 text-cyan-400" />
                  </div>

                  <h4 className="mt-6 font-semibold text-white">
                    Drag and drop your image
                  </h4>

                  <p className="mt-2 text-sm text-slate-400">
                    or browse files from your computer
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-6 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Browse Files
                  </button>

                  <p className="mt-5 text-xs text-slate-500">
                    JPG, JPEG, PNG, WEBP · Maximum 10 MB
                  </p>
                </>
              )}
            </div>

            {image && (
              <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-slate-950/50 p-3">
                <p className="truncate text-sm text-slate-300">
                  {image.name}
                </p>

                <span className="shrink-0 text-xs text-cyan-400">
                  {(image.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            )}

            <div className="mt-5 flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />

              <p className="text-xs leading-relaxed text-slate-500">
                Use a dermoscopic image consistent with the
                research dataset. Ordinary smartphone photographs
                have not been validated.
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-3">
                <UserRound className="h-6 w-6 text-violet-400" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">
                  Clinical Metadata
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Optional contextual information
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-6">
              <div>
                <label
                  htmlFor="patient-age"
                  className="flex items-center gap-2 text-sm font-medium text-slate-200"
                >
                  <CalendarDays className="h-4 w-4 text-cyan-400" />
                  Patient Age
                </label>

                <input
                  id="patient-age"
                  type="number"
                  min="0"
                  max="120"
                  placeholder="Enter age in years"
                  value={age}
                  disabled={loading}
                  onChange={(e) => {
                    setAge(e.target.value);
                    setResult(null);
                    setError("");
                  }}
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="patient-sex"
                  className="flex items-center gap-2 text-sm font-medium text-slate-200"
                >
                  <UserRound className="h-4 w-4 text-cyan-400" />
                  Sex
                </label>

                <select
                  id="patient-sex"
                  value={sex}
                  disabled={loading}
                  onChange={(e) => {
                    setSex(e.target.value);
                    setResult(null);
                    setError("");
                  }}
                  className={inputStyle}
                >
                  <option value="">Unknown / Not provided</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="lesion-location"
                  className="flex items-center gap-2 text-sm font-medium text-slate-200"
                >
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  Lesion Localization
                </label>

                <select
                  id="lesion-location"
                  value={localization}
                  disabled={loading}
                  onChange={(e) => {
                    setLocalization(e.target.value);
                    setResult(null);
                    setError("");
                  }}
                  className={inputStyle}
                >
                  <option value="">Unknown / Not provided</option>

                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location.charAt(0).toUpperCase() +
                        location.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-white/10 bg-[#090e18] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">
                  Metadata Availability
                </span>

                <span className="text-sm font-semibold text-cyan-400">
                  {metadataCount}/3 fields
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500"
                  style={{
                    width: `${(metadataCount / 3) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: "Age", available: ageValid },
                  { label: "Sex", available: sex !== "" },
                  {
                    label: "Location",
                    available: localization !== "",
                  },
                ].map((field) => (
                  <div
                    key={field.label}
                    className={`rounded-lg border px-2 py-2 text-center text-xs transition ${
                      field.available
                        ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-400"
                        : "border-white/5 bg-white/5 text-slate-500"
                    }`}
                  >
                    {field.label}
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              All metadata fields are optional. Missing information
              is handled by the adaptive fusion architecture.
            </p>
          </div>
        </div>

        <div className="glass-card mt-6 rounded-2xl border border-cyan-500/20 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3">
                <BrainCircuit className="h-7 w-7 text-cyan-400" />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  Adaptive Inference Engine
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  EfficientNetV2-S + AGRF
                </p>
              </div>
            </div>

            <div
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium ${
                metadataCount === 0
                  ? "border-amber-500/20 bg-amber-500/5 text-amber-400"
                  : "border-cyan-500/20 bg-cyan-500/5 text-cyan-400"
              }`}
            >
              <Layers3 className="h-4 w-4" />

              {metadataCount === 0
                ? "Image-only fallback"
                : "Multimodal AGRF"}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/5 bg-[#090e18] p-4">
            <p className="text-sm leading-relaxed text-slate-400">
              {metadataCount === 0
                ? "No clinical metadata provided. The model will use its image-only classification pathway."
                : `${metadataCount} of 3 metadata fields provided. The model will adapt its image-based prediction using the available clinical information.`}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />

              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <button
              type="button"
              onClick={runAnalysis}
              disabled={!image || loading}
              className="flex flex-1 items-center justify-center gap-3 rounded-xl bg-cyan-400 px-6 py-4 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <ScanLine className="h-5 w-5" />
                  Run AI Analysis
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetWorkspace}
              disabled={loading}
              className="rounded-xl border border-white/10 px-6 py-4 text-sm text-slate-400 transition hover:border-white/20 hover:text-white disabled:opacity-40"
            >
              Reset Workspace
            </button>
          </div>

          {loading && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-5"
            >
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />

                <p className="text-sm font-medium text-cyan-400">
                  Processing dermoscopic image
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Waiting for model inference, adaptive fusion,
                probability calibration and visual explanation.
              </p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full w-1/3 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                  style={{
                    animation:
                      "analysisProgress 1.8s ease-in-out infinite",
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div ref={resultsRef} className="scroll-mt-24">
          <PredictionResults
            result={result}
            imagePreview={imagePreview}
          />
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <ShieldCheck className="h-5 w-5 shrink-0 text-amber-400" />

          <div>
            <h4 className="text-sm font-semibold text-amber-400">
              Research Use Only
            </h4>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              DermaVision AI is an academic research prototype.
              Its predictions are not medical diagnoses and must
              not replace professional medical evaluation.
              Avoid uploading personally identifiable patient
              information.
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes analysisScan {
          from {
            top: 0%;
          }
          to {
            top: 98%;
          }
        }

        @keyframes analysisProgress {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(300%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </section>
  );
}