import { MobilePreviewGate } from "@/components/website/mobile-preview-gate";
import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { DemoProvider } from "@/stores/demo-provider";

const editorial = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const functional = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Nandanam Stay | Development foundation",
  description: "Frontend demonstration foundation. No live reservations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${editorial.variable} ${functional.variable}`}
    >
      <body>
        <MobilePreviewGate />

        <a href="#main" className="skip-link">
          Skip to content
        </a>

        <DemoProvider>
          {children}
        </DemoProvider>
      </body>
    </html>
  );
}