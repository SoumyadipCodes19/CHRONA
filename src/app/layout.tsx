import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next"
import "./globals.css";

export const metadata: Metadata = {
  title: "CHRONA | Intuitive Wall Calendar",
  description:
    "CHRONA is a premium, high-tactile wall calendar with intelligent range selection, integrated productivity notes, and adaptive aesthetics.",
  keywords: ["chrona", "calendar", "interactive", "productivity", "tactile calendar", "nextjs"],
  openGraph: {
    title: "CHRONA | Intuitive Wall Calendar",
    description: "Premium tactile wall calendar with range selection & integrated note-taking.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
