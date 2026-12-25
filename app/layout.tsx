import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { HeaderAccount } from "@/components/layout/HeaderAccount";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "JobHunt | AI Job Search Assistant",
  description: "Find matching jobs, research companies and prepare for your next application with JobHunt.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col bg-background font-sans text-text-primary">
        <Navbar><HeaderAccount /></Navbar>
        {children}
      </body>
    </html>
  );
}
