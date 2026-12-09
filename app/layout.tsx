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
  title: "FinHealth Branch Dashboard",
  description: "Member financial health for cooperative branches.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${inter.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="grid min-h-screen grid-cols-[250px_minmax(0,1fr)] max-[900px]:grid-cols-1 max-[900px]:grid-rows-[auto_1fr]">
          <Sidebar />
          <div className="min-w-0">
            <Header />
            <main className="max-w-[1400px] pt-[26px] pr-12 pb-[60px] pl-[60px] max-[900px]:px-5">
              {children}
              <SampleDataNote />
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
