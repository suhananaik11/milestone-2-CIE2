import type { Metadata } from "next";
import "./globals.css";
import { ComplaintsProvider } from "@/context/ComplaintsContext";

export const metadata: Metadata = {
  title: "CampusFix AI | Campus Maintenance",
  description: "Report campus issues and get AI-powered complaint triage.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><ComplaintsProvider>{children}</ComplaintsProvider></body>
    </html>
  );
}