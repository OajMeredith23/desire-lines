import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "./globals.css";
import { themeScript } from "@/lib/themeScript";

export const metadata: Metadata = {
  title: "Desire Lines",
  description: "Everywhere you've been, on one map.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below sets data-theme before React loads, hence the suppression.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
