import type { Metadata } from "next";
import "./globals.css";
import { FirebaseProvider } from '@/components/firebase-provider';

import { TooltipProvider } from "@/components/ui/tooltip";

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
    <html lang="en">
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
