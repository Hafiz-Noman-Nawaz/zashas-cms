"use client";

import { LogOut, Menu, Search } from "lucide-react";
import { usePathname } from "next/navigation";

import { getPageTitle } from "@/constants/navigation";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";

const Topbar = ({ isNavigating = false, onToggleSidebar }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="relative flex items-center justify-between gap-4 border-b border-sand-200 bg-white/85 px-4 sm:px-6 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Toggle */}
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-sand-700 hover:bg-sand-100 lg:hidden transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-sand-400 font-semibold">
            Admin Console
          </p>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-ink-900">
            {getPageTitle(pathname)}
          </h1>
        </div>
      </div>

      <div className="hidden items-center gap-3 rounded-full border border-sand-200 bg-sand-50 px-4 py-2 text-sm text-sand-600 lg:flex min-w-[260px]">
        <Search size={16} className="text-sand-400" />
        <span className="text-xs">Search inventory, orders...</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-ink-900 leading-tight">{user?.name || "Admin"}</p>
          <p className="text-[11px] text-amber-700 uppercase tracking-wider font-mono font-medium">{user?.role || "Staff"}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={logout} title="Sign Out">
          <LogOut size={16} />
        </Button>
      </div>

      <div
        className={`absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-amber-500 via-rose-500 to-sand-300 transition-opacity duration-200 ${
          isNavigating ? "opacity-100 animate-pulse" : "opacity-0"
        }`}
      />
    </header>
  );
};

export default Topbar;
