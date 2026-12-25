import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Effects } from "./effects";
import "./globals.css";

const title = localFont({ src: "./fonts/bricolage-grotesque.woff2", variable: "--font-title", weight: "200 800" });
const label = localFont({ src: "./fonts/jetbrains-mono.woff2", variable: "--font-label", weight: "100 800", preload: false });

export const metadata: Metadata = { title: "Refracta: every piece, working", description: "Glass, motion and WebGPU effects for the web, with a fallback for each." };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${title.variable} ${label.variable}`}>
      <body className="rf-page">
        <Effects />
        {children}
      </body>
    </html>
  );
}
