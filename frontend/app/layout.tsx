import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "TaskFlow — Project Management for Modern Teams",
  description: "Streamline your workflow with TaskFlow. Manage projects, track tasks with Kanban boards, and collaborate effectively.",
  keywords: ["task management", "project management", "kanban", "productivity"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0a0a0f] text-slate-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
