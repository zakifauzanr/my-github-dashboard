import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import Navigation from "@/components/Navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GitHub Dashboard - Activity Monitor",
  description: "Monitor your GitHub development activity, commits, and productivity with beautiful visualizations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a]">
        <Suspense fallback={<nav className="sticky top-0 z-40 h-14 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-zinc-800/50" />}>
          <Navigation />
        </Suspense>
        <main className="flex-1">
          <Suspense>
            {children}
          </Suspense>
        </main>
      </body>
    </html>
  );
}
