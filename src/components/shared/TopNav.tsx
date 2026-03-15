"use client";

import { Bell, Search } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface TopNavProps {
  title: string;
  subtitle?: string;
  userName: string;
  unreadCount?: number;
}

export function TopNav({ title, subtitle, userName, unreadCount = 0 }: TopNavProps) {
  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
      <div className="flex items-center gap-3 px-4 sm:px-6 py-3.5 sm:py-4">
        {/* Space for mobile hamburger button (renders in Sidebar component as fixed button) */}
        <div className="w-9 lg:hidden flex-shrink-0" aria-hidden="true" />

        {/* Title */}
        <div className="flex-1 min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-slate-900 truncate leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5 leading-tight">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Search — hidden on mobile, visible md+ */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 lg:w-56"
            />
          </div>

          {/* Bell */}
          <button className="relative p-2 rounded-xl hover:bg-slate-50 transition flex-shrink-0">
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 rounded-full flex items-center
                          justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(userName)}
          </div>
        </div>
      </div>
    </header>
  );
}
