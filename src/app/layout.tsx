import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AppProvider } from "@/components/AppContext";
import { AutoTeluguSync } from "@/components/AutoTeluguSync";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MYKEC — Kuppam Engineering College ERP",
  description: "One Campus. One Platform. Centralized digital campus portal for Kuppam Engineering College.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-slate-100">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AppProvider>
            <AutoTeluguSync />
            {children}
            <Toaster richColors position="top-right" />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
