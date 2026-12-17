import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-jp";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SNS", template: "%s · SNS" },
  description: "Specified Nihon-go Skills, a private Japanese learning system.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#17243a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
