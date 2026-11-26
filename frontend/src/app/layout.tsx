import type { Metadata } from "next";
import "./globals.css";
import ChatAssistant from "./ChatAssistant";

export const metadata: Metadata = {
  title: "DermaVision AI | Intelligent Skin Lesion Analysis",
  description:
    "An explainable and metadata-robust multimodal deep learning research platform for skin lesion classification, featuring AURA, an intelligent conversational AI assistant.",
  applicationName: "DermaVision AI",
  keywords: [
    "DermaVision AI",
    "Deep Learning",
    "Skin Lesion Classification",
    "Multimodal AI",
    "Explainable AI",
    "EfficientNetV2",
    "Adaptive Gated Residual Fusion",
    "Grad-CAM",
    "AURA AI Assistant",
    "Dermatology Chatbot",
  ],
  authors: [{ name: "DermaVision AI Research" }],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}

        <ChatAssistant />
      </body>
    </html>
  );
}