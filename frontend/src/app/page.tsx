import {
  BrainCircuit,
  ArrowUpRight,
  ArrowRight,
  ScanLine,
  ShieldCheck,
  Activity,
  Layers3,
  Database,
  Microscope,
  ChevronRight,
} from "lucide-react";

import CameraScanner from "./CameraScanner";
import AnalysisWorkspace from "./AnalysisWorkspace";

const statistics = [
  { value: "10,015", label: "Dataset Images" },
  { value: "07", label: "Lesion Classes" },
  { value: "1,441", label: "Independent Test Images" },
  { value: "08", label: "Metadata Scenarios" },
];

const researchMetrics = [
  { value: "79.94%", label: "Accuracy" },
  { value: "67.95%", label: "Macro F1-Score" },
  { value: "67.82%", label: "Balanced Accuracy" },
  { value: "47.95%", label: "Melanoma Recall" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#060912]">

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060912]/95 backdrop-blur-xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

          <a href="#home" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10">
              <BrainCircuit className="h-6 w-6 text-cyan-400" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              DermaVision <span className="text-cyan-400">AI</span>
            </span>
          </a>

          <div className="hidden items-center gap-9 text-sm text-slate-400 md:flex">

            <a
              href="#home"
              className="transition hover:text-cyan-400"
            >
              Home
            </a>

            <a
              href="#technology"
              className="transition hover:text-cyan-400"
            >
              Technology
            </a>

            <a
              href="#research"
              className="transition hover:text-cyan-400"
            >
              Research
            </a>

            <a
              href="#about"
              className="transition hover:text-cyan-400"
            >
              About
            </a>

          </div>

          <a
            href="#analysis"
            className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 sm:px-5"
          >
            Launch Analysis
            <ArrowUpRight size={16} />
          </a>

        </nav>
      </header>

      <section
        id="home"
        className="grid-background relative flex min-h-[85vh] items-center overflow-hidden"
      >

        <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[140px]" />

        <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[140px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2">

          <div>

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-medium tracking-widest text-cyan-400">

              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

              EXPLAINABLE MULTIMODAL AI

            </div>

            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">

              Intelligence
              <br />
              beyond the
              <br />

              <span className="gradient-text">
                surface.
              </span>

            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-slate-400">
              An advanced multimodal deep learning research platform
              combining dermoscopic imaging, clinical metadata and
              explainable artificial intelligence for skin lesion
              classification.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <a
                href="#analysis"
                className="glow-cyan flex items-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-semibold text-slate-950 transition hover:-translate-y-1 hover:bg-cyan-300"
              >
                <ScanLine size={20} />

                Explore Analysis

                <ArrowRight size={18} />
              </a>

              <a
                href="#research"
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-7 py-4 font-medium transition hover:border-cyan-400/40"
              >
                View Research

                <ChevronRight size={18} />
              </a>

            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-400">

              <span className="flex items-center gap-2">

                <ShieldCheck
                  size={17}
                  className="text-cyan-400"
                />

                Leakage-aware evaluation

              </span>

              <span className="flex items-center gap-2">

                <Activity
                  size={17}
                  className="text-violet-400"
                />

                Uncertainty aware

              </span>

            </div>

          </div>

          <div className="glass-card relative min-h-[440px] overflow-hidden p-6">

            <div className="flex items-center justify-between">

              <span className="text-xs font-medium tracking-[0.2em] text-slate-400">
                AI IMAGING SYSTEM
              </span>

              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] tracking-wider text-cyan-400">
                CONCEPT PREVIEW
              </span>

            </div>

            <div className="flex min-h-[340px] items-center justify-center">

              <CameraScanner />

            </div>

            <div className="flex justify-between border-t border-white/10 pt-5 text-xs text-slate-400">

              <span>EfficientNetV2-S</span>

              <span className="text-cyan-400">
                Adaptive AGRF
              </span>

            </div>

          </div>

        </div>

      </section>

      <section className="border-y border-white/10 bg-[#090e19]">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">

          {statistics.map((stat) => (

            <div key={stat.label} className="text-center">

              <h2 className="gradient-text text-4xl font-bold">
                {stat.value}
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                {stat.label}
              </p>

            </div>

          ))}

        </div>

      </section>

      <section
        id="technology"
        className="mx-auto max-w-7xl px-6 py-24"
      >

        <p className="text-sm font-medium tracking-widest text-cyan-400">
          CORE TECHNOLOGY
        </p>

        <h2 className="mt-4 text-4xl font-bold">
          Beyond conventional classification.
        </h2>

        <p className="mt-5 max-w-3xl leading-relaxed text-slate-400">
          A research-driven architecture combining visual intelligence,
          clinical context and explainable predictions.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          <div className="glass-card p-8">

            <Layers3
              className="mb-6 text-cyan-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Multimodal Intelligence
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Integrates dermoscopic image features with available
              clinical metadata using adaptive gated residual fusion.
            </p>

          </div>

          <div className="glass-card p-8">

            <Microscope
              className="mb-6 text-violet-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Explainable AI
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Grad-CAM visualizations highlight image regions
              contributing to model predictions.
            </p>

          </div>

          <div className="glass-card p-8">

            <Database
              className="mb-6 text-cyan-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Metadata Robustness
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Supports incomplete metadata and falls back to
              image-only classification when metadata is unavailable.
            </p>

          </div>

          <div className="glass-card p-8">

            <Activity
              className="mb-6 text-violet-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Uncertainty Awareness
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Uses temperature calibration and a validation-selected
              confidence threshold to identify uncertain research
              predictions.
            </p>

          </div>

          <div className="glass-card p-8">

            <ShieldCheck
              className="mb-6 text-cyan-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Leakage-Aware Evaluation
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Employs lesion-disjoint training, validation and test
              partitions to prevent the same lesion from appearing
              across experimental splits.
            </p>

          </div>

          <div className="glass-card p-8">

            <BrainCircuit
              className="mb-6 text-violet-400"
              size={32}
            />

            <h3 className="text-xl font-semibold">
              Adaptive Residual Fusion
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Combines image-based predictions with metadata-dependent
              residual corrections while preserving an image-only
              fallback pathway.
            </p>

          </div>

        </div>

      </section>

      <section
        id="analysis"
        className="border-y border-white/10 bg-[#090e19] px-6 py-24"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mb-12">

            <p className="text-sm font-medium tracking-widest text-cyan-400">
              ANALYSIS WORKSPACE
            </p>

            <h2 className="mt-4 text-4xl font-bold sm:text-5xl">

              Intelligent skin lesion

              <span className="gradient-text">
                {" "}analysis.
              </span>

            </h2>

            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-400">
              Upload a dermoscopic image and optionally provide clinical
              metadata to explore our explainable multimodal deep learning
              framework.
            </p>

          </div>

          <AnalysisWorkspace />

        </div>

      </section>

      <section
        id="research"
        className="mx-auto max-w-7xl px-6 py-24"
      >

        <p className="text-sm font-medium tracking-widest text-cyan-400">
          RESEARCH PERFORMANCE
        </p>

        <h2 className="mt-4 text-4xl font-bold">
          Independently evaluated.
        </h2>

        <p className="mt-5 max-w-3xl leading-relaxed text-slate-400">
          Results from the held-out HAM10000 test set for the
          selected Adaptive Gated Residual Fusion model.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">

          {researchMetrics.map((metric) => (

            <div
              key={metric.label}
              className="glass-card p-7 text-center"
            >

              <div className="gradient-text text-3xl font-bold sm:text-4xl">
                {metric.value}
              </div>

              <p className="mt-4 text-sm text-slate-400">
                {metric.label}
              </p>

            </div>

          ))}

        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">

          <div className="glass-card p-6">

            <p className="text-sm text-slate-400">
              Training Images
            </p>

            <h3 className="mt-3 text-3xl font-bold text-cyan-400">
              7,126
            </h3>

          </div>

          <div className="glass-card p-6">

            <p className="text-sm text-slate-400">
              Validation Images
            </p>

            <h3 className="mt-3 text-3xl font-bold text-violet-400">
              1,448
            </h3>

          </div>

          <div className="glass-card p-6">

            <p className="text-sm text-slate-400">
              Independent Test Images
            </p>

            <h3 className="mt-3 text-3xl font-bold text-cyan-400">
              1,441
            </h3>

          </div>

        </div>

        <div className="mt-8 rounded-xl border border-amber-400/15 bg-amber-400/5 p-5">

          <h3 className="text-sm font-semibold text-amber-300">
            Research Limitations
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            These results describe research dataset performance and
            do not establish clinical safety or diagnostic effectiveness.
            The selected multimodal model has limited melanoma recall
            and requires further external validation.
          </p>

        </div>

      </section>

      <section
        id="about"
        className="border-t border-white/10 bg-[#090e19] px-6 py-20"
      >

        <div className="mx-auto max-w-7xl">

          <p className="text-sm font-medium tracking-widest text-cyan-400">
            ABOUT THE PROJECT
          </p>

          <h2 className="mt-4 text-4xl font-bold">
            DermaVision AI
          </h2>

          <p className="mt-6 max-w-3xl leading-relaxed text-slate-400">
            An academic research project investigating explainable,
            metadata-robust multimodal deep learning for skin lesion
            classification through comparative experiments,
            ablation studies and independent evaluation.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">

            <div className="glass-card p-7">

              <h3 className="text-lg font-semibold">
                Research Objective
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                Investigate how clinical metadata can complement
                dermoscopic image classification while maintaining
                robustness when contextual information is incomplete
                or unavailable.
              </p>

            </div>

            <div className="glass-card p-7">

              <h3 className="text-lg font-semibold">
                Model Architecture
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                EfficientNetV2-S image feature extraction combined
                with Adaptive Gated Residual Fusion, metadata
                availability masks, temperature calibration and
                Grad-CAM explainability.
              </p>

            </div>

          </div>

          <div className="mt-8 flex items-start gap-4 rounded-xl border border-amber-400/15 bg-amber-400/5 p-5">

            <ShieldCheck
              size={24}
              className="shrink-0 text-amber-400"
            />

            <div>

              <h3 className="font-semibold text-amber-300">
                Research Use Only
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-amber-200/80">
                This application is not a medical diagnostic tool
                and must not replace professional medical evaluation.
                It is intended for academic research and experimental
                demonstration.
              </p>

            </div>

          </div>

        </div>

      </section>

      <footer className="border-t border-white/10 px-6 py-8">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-3">

            <BrainCircuit
              size={24}
              className="text-cyan-400"
            />

            <span className="font-semibold">

              DermaVision

              <span className="text-cyan-400">
                {" "}AI
              </span>

            </span>

          </div>

          <p className="text-sm text-slate-500">
            Explainable AI · Academic Research
          </p>

          <a
            href="#home"
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
          >
            Back to top

            <ArrowUpRight size={15} />
          </a>

        </div>

      </footer>

    </main>
  );
}