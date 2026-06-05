'use client';

import React from 'react';

export function NavItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3.5 px-3.5 py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
        active
          ? "bg-zinc-900 text-white font-medium shadow-md shadow-zinc-950/10"
          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 hover:translate-x-0.5"
      }`}
    >
      {icon}
      <span className="font-semibold text-sm">{label}</span>
    </button>
  );
}

export function MobileNavItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full space-y-0.5 transition-all duration-200 cursor-pointer ${
        active ? "text-zinc-950 font-semibold scale-105" : "text-zinc-400 hover:text-zinc-650"
      }`}
    >
      {icon}
      <span className="text-[9px] font-semibold leading-none">{label}</span>
    </button>
  );
}
