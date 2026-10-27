import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BitByBit Coding | Learn to Code",
    template: "%s | BitByBit Coding",
  },
  description:
    "Build coding skills step by step with BitByBit Coding. Learn programming through structured lessons, practical projects, and guided learning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
