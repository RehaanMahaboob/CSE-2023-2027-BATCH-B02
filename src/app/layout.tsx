import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Telugu } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], variable: "--font-telugu" });

export const metadata: Metadata = { title: "AgriConnect | Farm to Market", description: "Market prices, weather, and connections for Andhra Pradesh farmers.", manifest: "/manifest.webmanifest" };

export const viewport: Viewport = { themeColor: "#1B5E20" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={`${inter.variable} ${telugu.variable} h-full antialiased`}><body className="min-h-full"><AppShell>{children}</AppShell></body></html>;
}
