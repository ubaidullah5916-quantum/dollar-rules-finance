import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Dollar Rules Finance — Investing, Financial Solutions & Calculators for Americans",
  description:
    "Dollar Rules Finance: plain-English investing education, financial solutions checklists, and free calculators for Americans. Join the waitlist for share trading through a licensed U.S. partner.",
  applicationName: "Dollar Rules Finance",
  icons: {
    icon: "/icon.webp",
    apple: "/icon.webp",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
