"use client";

import { LogOut, Search } from "lucide-react";
import { usePathname } from "next/navigation";

import { getPageTitle } from "@/constants/navigation";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";

const Topbar = ({ isNavigating = false }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="relative flex items-center justify-between gap-6 border-b border-sand-200 bg-white/80 px-6 py-4 backdrop-blur">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-sand-400">
          Dashboard
        </p>
        <h1 className="text-2xl font-semibold text-ink-900">
          {getPageTitle(pathname)}
        </h1>
      </div>

      <div className="hidden items-center gap-3 rounded-full border border-sand-200 bg-sand-50 px-4 py-2 text-sm text-sand-600 lg:flex">
        <Search size={16} />
        <span>Search inventory or orders...</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-ink-900">{user?.name}</p>
          <p className="text-xs text-sand-500">{user?.role}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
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
