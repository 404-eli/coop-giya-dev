import type { Metadata } from "next";
import { Inter, Lexend, Space_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import SampleDataNote from "@/components/layout/SampleDataNote";
import Sidebar from "@/components/layout/Sidebar";
import "./globals.css";

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { template: "%s | FinHealth Branch Dashboard", default: "FinHealth Branch Dashboard" },
  description: "Member financial health for cooperative branches.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${inter.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {/* First stop for keyboard users: jumps past the nine menu links. Shows only when focused. */}
        <a
          href="#main"
          className="sr-only z-[1000] rounded-control bg-card px-4 py-3 text-violet-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <div className="grid min-h-screen grid-cols-[250px_minmax(0,1fr)] max-[900px]:grid-cols-1 max-[900px]:grid-rows-[auto_1fr]">
          <Sidebar />
          <div className="min-w-0">
            <Header />
            <main
              id="main"
              tabIndex={-1}
              className="max-w-[1400px] pt-[26px] pr-12 pb-[60px] pl-[60px] focus:outline-none max-[900px]:px-5"
            >
              {children}
              <SampleDataNote />
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
