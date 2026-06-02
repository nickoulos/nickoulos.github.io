import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nikos Koulos — AI Developer",
  description:
    "Nikos Koulos — AI Developer & Data Scientist. A portfolio you explore like a Windows-95 desktop inside an old CRT monitor.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
