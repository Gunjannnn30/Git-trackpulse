import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { TrackPulseProvider } from "@/components/trackpulse-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TrackPulse — Long-Term GitHub Analytics & Audience Diffing",
  description:
    "Track GitHub traffic beyond 14 days, detect followers, unfollowers, and renamed accounts via numeric-ID snapshot diffing, and monitor repository health.",
  openGraph: {
    title: "TrackPulse — GitHub Analytics That Remembers",
    description:
      "Long-term traffic snapshots, rename-safe follower diffing, contribution heatmaps, and repository health scoring.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-canvas text-ink antialiased selection:bg-pulse/25 selection:text-ink">
        <ThemeProvider>
          <TrackPulseProvider>{children}</TrackPulseProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
