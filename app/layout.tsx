import type { Metadata } from "next";
import "./globals.css";
import { FirebaseProvider } from '@/components/firebase-provider';
import { Inter, Outfit } from 'next/font/google';

import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: "GraceCode Network",
  description: "A collaborative platform for Christian developers to build applications for human wellbeing and environmental protection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased font-sans flex flex-col min-h-screen bg-gray-50">
        <FirebaseProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </FirebaseProvider>
      </body>
    </html>
  );
}
