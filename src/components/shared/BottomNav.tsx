"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, GraduationCap, ClipboardList, Bell,
  DollarSign, TrendingUp, BookOpen, FileText,
} from "lucide-react";

interface BottomNavProps {
  role: "admin" | "teacher" | "parent";
}

const bottomNav = {
  admin: [
    { href: "/dashboard/admin",            label: "Home",    icon: LayoutDashboard },
    { href: "/dashboard/admin/students",   label: "Students",icon: GraduationCap },
    { href: "/dashboard/admin/fees",       label: "Fees",    icon: DollarSign },
    { href: "/dashboard/admin/notifications", label: "Alerts", icon: Bell },
  ],
  teacher: [
    { href: "/dashboard/teacher",           label: "Home",   icon: LayoutDashboard },
    { href: "/dashboard/teacher/grades",    label: "Grades", icon: TrendingUp },
    { href: "/dashboard/teacher/homework",  label: "HW",     icon: ClipboardList },
    { href: "/dashboard/teacher/notifications", label: "Alerts", icon: Bell },
  ],
  parent: [
    { href: "/dashboard/parent",            label: "Home",   icon: LayoutDashboard },
    { href: "/dashboard/parent/homework",   label: "HW",     icon: BookOpen },
    { href: "/dashboard/parent/performance",label: "Grades", icon: FileText },
    { href: "/dashboard/parent/fees",       label: "Fees",   icon: DollarSign },
  ],
};

export function BottomNav({ role }: BottomNavProps) {
  const pathname = usePathname();
  const items = bottomNav[role];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200
                    safe-bottom shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
      <div className="flex items-stretch">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-2 px-1 gap-0.5 transition",
                isActive ? "text-blue-600" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium leading-tight">{item.label}</span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 bg-blue-600 rounded-b-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
