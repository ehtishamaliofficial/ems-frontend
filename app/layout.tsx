import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ApiInterceptor } from "@/components/api-interceptor";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AURA EMS | Enterprise Management System",
  description: "Enterprise Management System with Cryptographic Security & Dynamic Operations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="aura-ems-theme" disableTransitionOnChange>
          <ApiInterceptor />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
