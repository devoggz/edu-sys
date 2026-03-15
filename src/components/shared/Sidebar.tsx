"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn, getInitials } from "@/lib/utils";
import type { ElementType } from "react";
import {
  BookOpen, LayoutDashboard, Users, GraduationCap, BookMarked,
  Calendar, Bell, DollarSign, ClipboardList, LogOut, TrendingUp,
  ChevronRight, School, FileText, MessageSquare, Menu, X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: ElementType;
}

interface SidebarProps {
  role: "admin" | "teacher" | "parent";
  userName: string;
  userEmail: string;
}

const navConfig: Record<string, NavItem[]> = {
  admin: [
    { href: "/dashboard/admin",               label: "Overview",       icon: LayoutDashboard },
    { href: "/dashboard/admin/teachers",       label: "Teachers",       icon: Users },
    { href: "/dashboard/admin/students",       label: "Students",       icon: GraduationCap },
    { href: "/dashboard/admin/classes",        label: "Classes",        icon: School },
    { href: "/dashboard/admin/subjects",       label: "Subjects",       icon: BookMarked },
    { href: "/dashboard/admin/calendar",       label: "Calendar",       icon: Calendar },
    { href: "/dashboard/admin/fees",           label: "Fees",           icon: DollarSign },
    { href: "/dashboard/admin/notifications",  label: "Notifications",  icon: Bell },
  ],
  teacher: [
    { href: "/dashboard/teacher",              label: "Overview",       icon: LayoutDashboard },
    { href: "/dashboard/teacher/classes",      label: "My Classes",     icon: School },
    { href: "/dashboard/teacher/students",     label: "Students",       icon: GraduationCap },
    { href: "/dashboard/teacher/grades",       label: "CBC Grading",    icon: TrendingUp },
    { href: "/dashboard/teacher/homework",     label: "Homework",       icon: ClipboardList },
    { href: "/dashboard/teacher/calendar",     label: "Calendar",       icon: Calendar },
    { href: "/dashboard/teacher/notifications",label: "Notifications",  icon: Bell },
  ],
  parent: [
    { href: "/dashboard/parent",               label: "Overview",       icon: LayoutDashboard },
    { href: "/dashboard/parent/children",      label: "My Children",    icon: GraduationCap },
    { href: "/dashboard/parent/homework",      label: "Homework",       icon: BookOpen },
    { href: "/dashboard/parent/performance",   label: "Performance",    icon: FileText },
    { href: "/dashboard/parent/fees",          label: "Fees",           icon: DollarSign },
    { href: "/dashboard/parent/notifications", label: "Notifications",  icon: MessageSquare },
  ],
};

const roleLabel: Record<string, string> = {
  admin:   "Administrator",
  teacher: "Teacher",
  parent:  "Parent / Guardian",
};

const roleColor: Record<string, string> = {
  admin:   "bg-purple-100 text-purple-700",
  teacher: "bg-blue-100 text-blue-700",
  parent:  "bg-green-100 text-green-700",
};

/* ─────────────────────────────────────────────────────────────
   NavContent — shared between desktop sidebar and mobile drawer
──────────────────────────────────────────────────────────────── */
function NavContent({
  role,
  userName,
  userEmail,
  onNavClick,
}: SidebarProps & { onNavClick?: () => void }) {
  const pathname = usePathname();
  const navItems = navConfig[role] ?? [];

  return (
    <>
      {/* Logo */}
      <div className="px-5 py-4 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-lg leading-tight">EduTrack</p>
            <span className={cn("text-xs font-medium px-1.5 py-0.5 rounded-md inline-block mt-0.5", roleColor[role])}>
              {roleLabel[role]}
            </span>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavClick}
              className={cn("sidebar-link", isActive ? "sidebar-link-active" : "sidebar-link-inactive")}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto flex-shrink-0" />}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-3 mb-3 min-w-0">
          <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(userName)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{userName}</p>
            <p className="text-xs text-slate-500 truncate">{userEmail}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm
                     text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main Sidebar export — desktop + mobile
──────────────────────────────────────────────────────────────── */
export function Sidebar(props: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const close = useCallback(() => setMobileOpen(false), []);

  // Close on route change
  const pathname = usePathname();
  useEffect(() => { close(); }, [pathname, close]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.classList.add("sidebar-open");
    } else {
      document.body.classList.remove("sidebar-open");
    }
    return () => document.body.classList.remove("sidebar-open");
  }, [mobileOpen]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [close]);

  return (
    <>
      {/* ── Mobile hamburger trigger (rendered inside TopNav via prop, or here as fixed button) ── */}
      {/* We export openSidebar so TopNav can call it — simpler: just expose a global trigger */}
      <button
        id="sidebar-toggle"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3.5 left-4 z-50 w-9 h-9 bg-white rounded-xl
                   border border-slate-200 shadow-sm flex items-center justify-center
                   hover:bg-slate-50 transition"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-slate-700" />
      </button>

      {/* ── Desktop sidebar (always visible ≥lg) ── */}
      <aside
        className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100
                   h-screen sticky top-0 flex-shrink-0"
      >
        <NavContent {...props} />
      </aside>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ── */}
      <aside
        className={cn(
          "sidebar-drawer fixed inset-y-0 left-0 z-50 w-72 bg-white flex flex-col",
          "shadow-2xl lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ transition: mobileOpen ? undefined : "transform 0.22s cubic-bezier(0.4,0,0.2,1)" }}
      >
        {/* Close button */}
        <button
          onClick={close}
          className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-slate-100 flex items-center
                     justify-center hover:bg-slate-200 transition z-10"
          aria-label="Close menu"
        >
          <X className="w-4 h-4 text-slate-700" />
        </button>
        <NavContent {...props} onNavClick={close} />
      </aside>
    </>
  );
}
