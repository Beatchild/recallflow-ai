import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://beatchild.github.io/recallflow-ai/"),
  title: "RecallFlow AI — Automated Pipeline Recovery",
  description:
    "Turn unscheduled clinical, automotive, and real estate pipelines into booked revenue with deterministic safety guardrails and a 14-day zero-risk pilot.",
  openGraph: {
    title: "RecallFlow AI — Turn Dormant Pipelines Into Booked Revenue",
    description:
      "Deterministic safety guardrails, 7-day Approval Queue, and 14-day zero-risk WhatsApp recovery pilot for Medical Clinics, Auto/EV Service, and Real Estate.",
    url: "https://beatchild.github.io/recallflow-ai/",
    siteName: "RecallFlow AI",
    images: [
      {
        url: "https://beatchild.github.io/recallflow-ai/og-card.jpg",
        width: 1200,
        height: 675,
        alt: "RecallFlow AI — Dormant Pipeline Recovery",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RecallFlow AI — Automated Pipeline Recovery",
    description:
      "Deterministic guardrails · 7-day Approval Queue · 14-day zero-risk WhatsApp recovery pilot.",
    images: ["https://beatchild.github.io/recallflow-ai/og-card.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ka" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Georgian:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#09090B] text-[#FAFAFA] antialiased">
        {children}
      </body>
    </html>
  );
}
