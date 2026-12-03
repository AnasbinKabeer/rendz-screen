
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgrameContext } from "@/context/programContext";
import {
  CirclePlay,
  Layers,
  Rows3,
  Settings,
} from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const { appSettings } = useProgrameContext();

  const navItems = [
    { href: "/", label: "Program", icon: Layers },
    { href: "/results", label: "Results", icon: CirclePlay },
    { href: "/schedule", label: "Schedule", icon: Rows3 },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="flex h-12 w-full max-w-[800px] shrink-0 items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3 shadow-sm mb-4"
    >

      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-9 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-all duration-200 ${isActive
              ? "bg-violet-700 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
          >
            <Icon size={17} strokeWidth={2} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
