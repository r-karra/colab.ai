'use client';

import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50/50">
      <Loader2 className="w-8 h-8 text-zinc-900 animate-spin mb-4" />
      <p className="text-xs text-zinc-500 font-mono tracking-wider uppercase">Loading fellowship...</p>
    </div>
  );
}
