import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SmartID School — Student ID cards & admit cards for schools",
    template: "%s · SmartID School",
  },
  description:
    "SmartID School helps schools create, customise and print professional student identity cards and examination admit cards in bulk, with print-ready PDF export.",
  applicationName: "SmartID School",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
