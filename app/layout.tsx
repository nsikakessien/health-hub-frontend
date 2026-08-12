import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Health Hub | Healthalyst Suite Integrator",
  description:
    "Unified healthcare workflow demo using Next.js, Node, and Neon Postgres",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
